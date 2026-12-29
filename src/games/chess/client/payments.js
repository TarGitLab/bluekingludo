import {
  createPublicClient,
  createWalletClient,
  custom,
  getAddress,
} from "viem";
import { base, baseSepolia } from "viem/chains";
import { PUBLIC_CONFIG } from "../../../config/public.js";
import {
  paidMode,
  paymentNetwork,
  sameWallet,
  PAYMENT_ABI,
  TOKEN_ABI,
  units,
  walletProof,
} from "../../../domain/payments/index.js";
import { builderCodeSuffix } from "../../../domain/payments/builder-code.js";
import { ensureWalletNetwork } from "../../../features/wallet/network.js";
import { verifyEscrowWallet } from "../../../features/payments/verify-escrow-wallet.js";
import {
  bindMainnetApprovalProof,
  hasVerifiedMainnetHash,
} from "../../../features/payments/mainnet-approval-verification.js";
import { sessionState } from "../../../platform/session/state.js";

async function locked(task) {
  if (
    sessionState.paymentBusy ||
    sessionState.swapBusy ||
    sessionState.networkSwitchBusy
  )
    throw Error("Finish the other wallet operation first.");
  sessionState.paymentBusy = true;
  try {
    return await task();
  } finally {
    sessionState.paymentBusy = false;
  }
}
async function wallet(mode, expected) {
  const provider = sessionState.provider;
  if (!provider || !sessionState.wallet)
    throw Error("Connect your wallet first.");
  await ensureWalletNetwork(provider, mode);
  const account = getAddress(
    (await provider.request({ method: "eth_accounts" }))[0]
  );
  if (
    sessionState.provider !== provider ||
    !sameWallet(sessionState.wallet, account) ||
    (expected && !sameWallet(expected, account))
  )
    throw Error("Connect the wallet that reserved this seat.");
  const chain = mode === "mainnet" ? base : baseSepolia;
  return {
    account,
    provider,
    reader: createPublicClient({ chain, transport: custom(provider) }),
    writer: createWalletClient({ account, chain, transport: custom(provider) }),
  };
}
export async function reserveChess(request, key, mode, options) {
  return locked(async () => {
    builderCodeSuffix(PUBLIC_CONFIG.builderCode, { required: true });
    const config = await request("paid/" + mode + "/config");
    if (!config.enabled)
      throw Error(
        config.reason || "Paid Chess is awaiting escrow configuration."
      );
    const { account, writer, provider } = await wallet(mode);
    const expires = Math.floor(Date.now() / 1000) + 300;
    const signature = await writer.signMessage({
      account,
      message: walletProof(key, account, expires, mode),
    });
    if (
      sessionState.provider !== provider ||
      !sameWallet(sessionState.wallet, account)
    )
      throw Error("Wallet changed.");
    return request("paid/" + mode + "/match", {
      ...options,
      mode,
      size: 2,
      wallet: account,
      expires,
      signature,
    });
  });
}
export async function chessPayment(
  action,
  room,
  request,
  accept,
  active,
  notify
) {
  return locked(async () => {
    const original = room.payment,
      mode = paidMode(original),
      net = paymentNetwork(mode);
    const dataSuffix = builderCodeSuffix(PUBLIC_CONFIG.builderCode, {
      required: true,
    });
    const { account, reader, writer, provider } = await wallet(
      mode,
      original.wallet
    );
    const path = "paid/room/" + room.id;
    const identity = (fresh) => {
      if (
        !active() ||
        fresh.id !== room.id ||
        fresh.payment?.matchId !== original.matchId ||
        paidMode(fresh.payment) !== mode ||
        fresh.payment.chainId !== net.chainId ||
        fresh.payment.entry !== original.entry ||
        !sameWallet(fresh.payment.escrow, original.escrow) ||
        !sameWallet(fresh.payment.wallet, account)
      )
        throw Error("Room, wallet or escrow changed. Payment blocked.");
      accept(fresh);
      return fresh.payment;
    };
    const proof = async (p, deposit) => {
      if (mode === "mainnet")
        p = bindMainnetApprovalProof(
          p,
          hasVerifiedMainnetHash(p)
            ? null
            : await request("paid/mainnet/config"),
          { forDeposit: deposit }
        );
      await verifyEscrowWallet(reader, p);
      return p;
    };
    const first = await request(path, {
      action: "payment_sync",
      version: room.version,
    });
    let p = identity(first);
    if (
      action === "settle" &&
      p.status === "settled" &&
      first.game.phase === "finished"
    ) {
      notify("Settlement already confirmed. Returning to lobby…");
      return first;
    }
    if (action === "refund" && p.refundClaimed) {
      notify("Refund already confirmed.");
      return first;
    }
    p = await proof(p, action === "deposit");
    const send = async (address, abi, functionName, args) => {
      const { request: tx } = await reader.simulateContract({
        account,
        address,
        abi,
        functionName,
        args,
        dataSuffix,
      });
      if (
        !active() ||
        sessionState.provider !== provider ||
        !sameWallet(sessionState.wallet, account) ||
        Number(await provider.request({ method: "eth_chainId" })) !==
          net.chainId ||
        !(await provider.request({ method: "eth_accounts" })).some((w) =>
          sameWallet(w, account)
        )
      )
        throw Error("Wallet, room or network changed. No transaction sent.");
      notify(
        functionName === "approve"
          ? "Confirm exact token approval in your wallet…"
          : functionName === "joinMatch"
          ? "Confirm match deposit in your wallet…"
          : "Confirm transaction in your wallet…"
      );
      const hash = await writer.writeContract({ ...tx, dataSuffix });
      notify("Waiting for confirmed transaction…");
      const receipt = await reader.waitForTransactionReceipt({
        hash,
        confirmations: PUBLIC_CONFIG.confirmations,
        timeout: 120000,
      });
      if (receipt.status !== "success") throw Error("Transaction reverted.");
    };
    if (action === "deposit") {
      if (
        !p.canDeposit ||
        p.status !== "funding" ||
        p.joinDeadline <= Date.now() / 1000
      )
        throw Error("This seat is no longer accepting deposits.");
      const amount = units(p.entry);
      const [balance, allowance] = await Promise.all(
        ["balanceOf", "allowance"].map((functionName) =>
          reader.readContract({
            address: net.token,
            abi: TOKEN_ABI,
            functionName,
            args:
              functionName === "balanceOf" ? [account] : [account, p.escrow],
          })
        )
      );
      if (balance < amount)
        throw Error("Insufficient " + net.currency + " balance.");
      if (allowance !== amount)
        await send(net.token, TOKEN_ABI, "approve", [p.escrow, amount]);
      const authorized = await request(path, { action: "authorize_deposit" });
      const next = identity(authorized);
      if (
        !next.canDeposit ||
        !next.joinSignature ||
        authorized.game.phase !== "waiting"
      )
        throw Error("Seat is no longer available. No entry deposited.");
      const previous = p;
      p = await proof(next, true);
      if (
        mode === "mainnet" &&
        p.codeHash.toLowerCase() !== previous.codeHash.toLowerCase()
      )
        throw Error("Escrow bytecode changed. Deposit blocked.");
      await send(p.escrow, PAYMENT_ABI, "joinMatch", [
        p.matchId,
        2,
        amount,
        BigInt(p.joinDeadline),
        p.joinSignature,
      ]);
    } else if (action === "settle") {
      if (
        !p.canSettle ||
        !p.resultSignature ||
        p.status !== "awaiting_settlement"
      )
        throw Error("Settlement is not available.");
      await send(p.escrow, PAYMENT_ABI, "settleMatch", [
        p.matchId,
        p.winner,
        p.resultSignature,
      ]);
    } else if (action === "refund") {
      if (
        p.status !== "refundable" ||
        p.refundClaimed ||
        !p.funded?.some((w) => sameWallet(w, account))
      )
        throw Error("Refund is not available yet.");
      await send(p.escrow, PAYMENT_ABI, "refund", [p.matchId]);
    } else throw Error("Unsupported payment action.");
    const fresh = await request(path, { action: "payment_sync" });
    identity(fresh);
    notify(
      action === "deposit"
        ? fresh.payment.funded?.some((w) => sameWallet(w, account))
          ? "Deposit confirmed."
          : "Deposit submitted. Waiting for escrow verification."
        : action === "settle"
        ? fresh.game.phase === "finished" && fresh.payment.status === "settled"
          ? "Settlement confirmed. Returning to lobby…"
          : "Settlement submitted. Waiting for escrow confirmation."
        : fresh.payment.refundClaimed
        ? "Refund confirmed."
        : "Refund submitted. Waiting for escrow confirmation."
    );
    return fresh;
  });
}
