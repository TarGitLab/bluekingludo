import { createPublicClient,http } from "viem";
import { base } from "viem/chains";
import { PUBLIC_CONFIG } from "../../config/public.js";
import { paymentNetwork,paidMode,sameWallet,PAYMENT_ABI,PLATFORM_FEE_WALLET,MATCH_FEE_BPS } from "../../domain/payments/index.js";
import { verifyMainnetApprovalBytecode } from "./mainnet-approval-verification.js";
export async function verifyEscrowWallet(reader, p) {
  const net = paymentNetwork(paidMode(p));
  if (
    (await reader.getChainId()) !== net.chainId ||
    p.chainId !== net.chainId ||
    !sameWallet(p.token, net.token) ||
    (net.escrow && !sameWallet(p.escrow, net.escrow))
  )
    throw Error("Wrong network or escrow.");
  const read = (functionName) =>
    reader.readContract({ address: p.escrow, abi: PAYMENT_ABI, functionName });
  const [token, oracle, fee, bps] = await Promise.all([
    read("TOKEN"),
    read("ORACLE"),
    read("FEE_RECIPIENT"),
    read("FEE_BPS"),
  ]);
  if (
    !sameWallet(token, net.token) ||
    !sameWallet(oracle, p.oracle) ||
    !sameWallet(fee, PLATFORM_FEE_WALLET) ||
    bps !== BigInt(MATCH_FEE_BPS)
  )
    throw Error("Escrow verification failed. No payment will be sent.");
  if (net.mode === "mainnet") {
    await verifyMainnetApprovalBytecode({
      walletReader: reader,
      fallbackReader: createPublicClient({
        chain: base,
        transport: http(PUBLIC_CONFIG.mainnet.rpcUrl, { timeout: 8000, retryCount: 0 }),
      }),
      payment: p,
      chainId: net.chainId,
    });
  }
}
