"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import PageBanner from "../../platform/ui/PageBanner";
import PanelHeading from "../../platform/ui/PanelHeading";
import { getGame } from "../registry";
import { replay, chessResult, chooseBotMove } from "./domain/engine.js";
import { reserveChess, chessPayment } from "./client/payments.js";
import {
  chessConfirmation,
  confirmationIsCurrent,
} from "./client/confirmation.js";
import ChessBoard, { ChessSeat } from "./ui/ChessBoard.jsx";
import { replayPiecePositions } from "./client/board-motion.js";
import { drawRefundState } from "./client/draw-refund.js";
import { chessFundingReady, fundingLockState } from "./client/funding-lock.js";
import ChessFundingGate from "./ui/ChessFundingGate.jsx";
import ChessResultDialog from "./ui/ChessResultDialog.jsx";
import {
  chessTurnPresentation,
  chessMatchResult,
} from "./client/match-presentation.js";
import {
  createSettlementReturn,
  isSettledMatch,
} from "../../features/payments/settlement-return.js";
import {
  matchPointAllocation,
  sameWallet,
} from "../../domain/payments/index.js";
import { PUBLIC_CONFIG } from "../../config/public.js";
import { sessionState } from "../../platform/session/state.js";

const names = {
  p: "pawn",
  n: "knight",
  b: "bishop",
  r: "rook",
  q: "queen",
  k: "king",
};
const side = (c) => (c === "w" ? "White" : "Black");
const clock = (n) => {
  const s = Math.ceil(Math.max(0, n) / 1000);
  return (
    String(Math.floor(s / 60)).padStart(2, "0") +
    ":" +
    String(s % 60).padStart(2, "0")
  );
};
function playerKey(paid = false) {
  const storage = paid ? localStorage : sessionStorage,
    tag = paid ? "blueking-chess-paid-player" : "blueking-chess-player";
  let key = storage.getItem(tag);
  if (!key) {
    key = crypto.randomUUID();
    storage.setItem(tag, key);
  }
  return key;
}
async function request(path, body) {
  const response = await fetch("/api/chess/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "X-Player-Key": playerKey(path.startsWith("paid/")),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
  const data = await response.json();
  if (!response.ok) {
    const error = Error(data.error || "Match server unavailable.");
    error.status = response.status;
    throw error;
  }
  return data;
}
export default function ChessView() {
  const [kind, setKind] = useState("idle"),
    [localMoves, setLocalMoves] = useState([]),
    [localResult, setLocalResult] = useState(null);
  const [room, setRoom] = useState(null),
    [name, setName] = useState(""),
    [code, setCode] = useState(""),
    [selected, setSelected] = useState(null);
  const [promotion, setPromotion] = useState(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [flipped, setFlipped] = useState(false);
  const [now, setNow] = useState(0),
    [wallet, setWallet] = useState(null),
    [mode, setMode] = useState("free"),
    [entry, setEntry] = useState(1),
    [config, setConfig] = useState(null),
    [restoreBlocked, setRestoreBlocked] = useState(false);
  const [confirmation, setConfirmation] = useState(null),
    [confirmationError, setConfirmationError] = useState("");
  const confirmationDialog = useRef(null),
    confirmationPending = useRef(false);
  const live = useRef(null),
    operation = useRef(false),
    polling = useRef(false),
    lobbyReturn = useRef(null);
  const [pageActive, setPageActive] = useState(false),
    [dismissedResult, setDismissedResult] = useState(null),
    [configRefresh, setConfigRefresh] = useState(0);
  const moves = room?.game.moves || localMoves;
  const chess = useMemo(() => replay(moves), [moves]);
  const result = room?.game.result || localResult || chessResult(chess);
  const localStarted = kind === "practice" || kind === "local";
  const phase =
    room?.game.phase ||
    (localStarted ? (result ? "finished" : "playing") : "idle");
  const payment = room?.payment,
    paid = !!payment;
  const resolved =
    paid &&
    (payment.status === "settled" ||
      payment.refundClaimed ||
      (payment.status === "refundable" &&
        !payment.funded?.some((w) => sameWallet(w, payment.wallet))));
  const lockedRoom = !!room && (paid || ["waiting", "playing"].includes(phase));
  const paymentPath = (r) => (r.payment ? "paid/room/" : "room/") + r.id;
  // The global header selects matchmaking mode; an existing room keeps its original network.
  const selectedMode = payment?.mode || (lockedRoom ? "free" : mode);
  const selectedEntry = payment?.entry || entry;
  const allocation = matchPointAllocation(selectedEntry, 2);
  const ready =
    selectedMode === "free" ||
    (config?.mode === selectedMode &&
      config.enabled &&
      !!PUBLIC_CONFIG.builderCode);
  const fundingLock = fundingLockState(
    room,
    now || room?.receivedAt || 0,
    wallet,
    restoreBlocked
  );
  const boardLocked = !!fundingLock;
  const turnView = chessTurnPresentation({
    phase,
    turn: chess.turn(),
    me: room?.me,
    kind,
    online: !!room,
    locked: boardLocked,
    result,
    check: chess.isCheck(),
    busy,
  });
  const allowed =
    turnView.canMove &&
    !confirmation &&
    !boardLocked &&
    phase === "playing" &&
    (!paid || chessFundingReady(room));
  const blackBottom = flipped;
  const legal =
    selected && allowed ? chess.moves({ square: selected, verbose: true }) : [];
  const history = useMemo(() => chess.history({ verbose: true }), [chess]);
  const captures = useMemo(
    () => replayPiecePositions(history).captured,
    [history]
  );
  const drawRefund = drawRefundState(
    result,
    phase,
    payment,
    now || room?.receivedAt || 0
  );
  const resultView = chessMatchResult(
    room,
    now || room?.receivedAt || 0,
    wallet
  );
  const myColor = room?.me || (!room && kind === "practice" ? "w" : null);
  const seatIdentity = (color) =>
    myColor
      ? myColor === color
        ? "You"
        : room
        ? "Opponent"
        : "Computer"
      : null;
  const resultVisible =
    !!resultView &&
    pageActive &&
    !confirmation &&
    dismissedResult !== resultView.key;

  function actionContext() {
    return {
      roomId: room?.id || null,
      phase,
      paymentStatus: payment?.status || null,
      mode: selectedMode,
      entry: selectedEntry,
      feeBps: PUBLIC_CONFIG.feeBps,
      wallet: wallet?.toLowerCase() || null,
      outcome: result ? result.winner || "draw" : null,
      kind,
      paidRoom: paid,
    };
  }
  function ask(kind, options = {}) {
    if (busy || confirmationPending.current) return;
    confirmationPending.current = true;
    setConfirmationError("");
    setConfirmation(chessConfirmation(kind, actionContext(), options));
  }
  function dismissConfirmation() {
    confirmationPending.current = false;
    if (confirmationDialog.current?.open) confirmationDialog.current.close();
    setConfirmation(null);
    setConfirmationError("");
  }
  useEffect(() => {
    const dialog = confirmationDialog.current;
    if (confirmation && pageActive && dialog && !dialog.open)
      dialog.showModal();
    else if ((!confirmation || !pageActive) && dialog?.open) dialog.close();
  }, [confirmation, pageActive]);
  function confirmAction() {
    if (!confirmation || !confirmationPending.current) return;
    if (operation.current) {
      setConfirmationError(
        "Refreshing match status. Please confirm again in a moment."
      );
      return;
    }
    if (!confirmationIsCurrent(confirmation, actionContext())) {
      dismissConfirmation();
      setMessage(
        "Match details changed. Review the latest information and try again."
      );
      return;
    }
    const { kind, options } = confirmation;
    dismissConfirmation();
    if (kind === "enter") enter(options.privateRoom, options.joinCode);
    else if (kind === "leave") leave();
    else if (kind === "reset") reset(options.mode);
    else pay(kind);
  }
  function requestReset(nextKind) {
    if (!room && localMoves.length && !result) ask("reset", { mode: nextKind });
    else reset(nextKind);
  }

  function accept(data) {
    if (data.left) {
      clearRoom();
      return;
    }
    if (
      live.current &&
      live.current.id === data.id &&
      live.current.version > data.version
    )
      return;
    data = { ...data, receivedAt: Date.now() };
    live.current = data;
    setRoom(data);
    setNow(data.receivedAt);
    if (data.game.phase === "cancelled" && !data.payment) {
      clearRoom();
      return;
    }
    if (data.payment) {
      localStorage.setItem("blueking-chess-paid-room", data.id);
      setEntry(data.payment.entry);
    } else sessionStorage.setItem("blueking-chess-room", data.id);
  }
  function clearRoom() {
    if (
      live.current?.payment &&
      localStorage.getItem("blueking-chess-paid-room") === live.current.id
    )
      localStorage.removeItem("blueking-chess-paid-room");
    live.current = null;
    setRoom(null);
    sessionStorage.removeItem("blueking-chess-room");
    setRestoreBlocked(false);
    setSelected(null);
    setPromotion(null);
    setDismissedResult(null);
    dismissConfirmation();
    setKind("idle");
    setLocalMoves([]);
    setLocalResult(null);
    setFlipped(false);
  }
  async function restore() {
    const paidId = localStorage.getItem("blueking-chess-paid-room"),
      saved = paidId || sessionStorage.getItem("blueking-chess-room");
    if (!saved || operation.current) return;
    operation.current = true;
    setBusy(true);
    try {
      const data = await request((paidId ? "paid/room/" : "room/") + saved);
      setKind("online");
      setFlipped(data.me === "b");
      accept(data);
      setRestoreBlocked(false);
    } catch (e) {
      if (paidId) {
        setRestoreBlocked(true);
      } else if ([403, 404].includes(e.status))
        sessionStorage.removeItem("blueking-chess-room");
      setMessage(e.message);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    const walletChange = () => setWallet(sessionState.wallet);
    walletChange();
    const modeChange = (e) => setMode(e.detail);
    const pageChange = () =>
      setPageActive(!document.getElementById("chessView")?.hidden);
    pageChange();
    document.addEventListener("blueking:navigation", pageChange);
    setMode(sessionState.mode);
    document.addEventListener("blueking:wallet-change", walletChange);
    document.addEventListener("blueking:mode-change", modeChange);
    restore();
    return () => {
      document.removeEventListener("blueking:wallet-change", walletChange);
      document.removeEventListener("blueking:mode-change", modeChange);
      document.removeEventListener("blueking:navigation", pageChange);
    };
  }, []);
  useEffect(() => {
    let cancelled = false;
    setConfig(null);
    if (selectedMode !== "free")
      request("paid/" + selectedMode + "/config")
        .then((c) => {
          if (!cancelled) setConfig(c);
        })
        .catch((e) => {
          if (!cancelled)
            setConfig({
              mode: selectedMode,
              enabled: false,
              reason: e.message,
            });
        });
    return () => {
      cancelled = true;
    };
  }, [selectedMode, configRefresh]);
  useEffect(() => {
    if (!room) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    const poll = setInterval(async () => {
      if (
        operation.current ||
        polling.current ||
        !live.current ||
        live.current.id !== room.id ||
        (!live.current.payment && live.current.game.phase === "finished") ||
        live.current.payment?.status === "settled" ||
        live.current.payment?.refundClaimed
      )
        return;
      polling.current = true;
      try {
        const data = await request(paymentPath(live.current));
        if (!operation.current && live.current?.id === room.id) accept(data);
      } catch (e) {
        if (!operation.current && live.current?.id === room.id) {
          setMessage(e.message);
          if (!live.current.payment && [403, 404].includes(e.status))
            clearRoom();
        }
      } finally {
        polling.current = false;
      }
    }, 1500);
    return () => {
      clearInterval(timer);
      clearInterval(poll);
    };
  }, [room?.id]);
  useEffect(() => {
    if (
      room ||
      kind !== "practice" ||
      phase !== "playing" ||
      result ||
      chess.turn() !== "b"
    )
      return;
    const timer = setTimeout(() => {
      const c = replay(localMoves);
      const move = chooseBotMove(c);
      if (move)
        setLocalMoves((old) => (old === localMoves ? [...old, move.san] : old));
    }, 380);
    return () => clearTimeout(timer);
  }, [room, kind, phase, result, chess, localMoves]);

  async function run(task) {
    if (operation.current) {
      setMessage("Please wait for the current action to finish.");
      return;
    }
    operation.current = true;
    setBusy(true);
    setMessage("");
    try {
      await task();
    } catch (e) {
      setMessage(e.message);
    } finally {
      operation.current = false;
      setBusy(false);
    }
  }
  function reset(mode) {
    if (operation.current) return;
    if (lockedRoom || restoreBlocked) {
      setMessage("Leave or resign from your current match first.");
      return;
    }
    clearRoom();
    setKind(mode);
    setLocalMoves([]);
    setLocalResult(null);
    setMessage("");
    setFlipped(false);
  }
  async function enter(privateRoom = false, joinCode = null) {
    if (lockedRoom || restoreBlocked) {
      setMessage("Finish or leave your current match first.");
      return;
    }
    if (mode !== "free" && !ready) {
      setMessage("Paid matches require verified escrow configuration.");
      return;
    }
    if (mode !== "free" && !wallet) {
      document.getElementById("walletBtn")?.click();
      return;
    }
    await run(async () => {
      const options = {
        name,
        private: privateRoom,
        entry,
        ...(joinCode ? { code: joinCode } : {}),
      };
      const data =
        mode === "free"
          ? await request("match", { ...options, mode: "free" })
          : await reserveChess(request, playerKey(true), mode, options);
      setKind("online");
      setLocalMoves([]);
      setLocalResult(null);
      setSelected(null);
      setPromotion(null);
      setFlipped(data.me === "b");
      accept(data);
    });
  }
  async function move(input) {
    if (!allowed) return;
    setSelected(null);
    setPromotion(null);
    if (room) {
      await run(async () => {
        const current = live.current;
        if (current?.id !== room.id || current.version !== room.version) {
          throw Error(
            "Match changed. Review the latest position and try again."
          );
        }
        accept(
          await request(paymentPath(current), {
            action: "move",
            version: current.version,
            ...input,
          })
        );
      });
    } else {
      try {
        const c = replay(localMoves);
        const played = c.move(input);
        setLocalMoves([...localMoves, played.san]);
        setMessage("");
      } catch {
        setMessage("Illegal move.");
      }
    }
  }
  function squareClick(square) {
    if (!allowed || promotion) return;
    const piece = chess.get(square);
    if (selected === square) {
      setSelected(null);
      return;
    }
    const target = legal.filter((m) => m.to === square);
    if (target.length) {
      if (target.some((m) => m.promotion))
        setPromotion({ from: selected, to: square });
      else move({ from: selected, to: square });
      return;
    }
    setSelected(piece?.color === chess.turn() ? square : null);
  }
  async function leave() {
    if (boardLocked && (!fundingLock?.canLeave || phase !== "waiting")) return;
    if (!room) {
      if (localStarted && phase === "playing" && !result)
        setLocalResult({
          winner: kind === "practice" ? "b" : chess.turn() === "w" ? "b" : "w",
          reason: "Resignation",
        });
      return;
    }
    if (phase === "finished") {
      reset("idle");
      return;
    }
    await run(async () =>
      accept(
        await request(paymentPath(room), {
          action:
            phase === "waiting"
              ? paid
                ? "leave_unfunded"
                : "leave"
              : "resign",
          version: room.version,
        })
      )
    );
  }
  async function pay(action) {
    if (!wallet) {
      if (resultView) setDismissedResult(resultView.key);
      document.getElementById("walletBtn")?.click();
      return;
    }
    await run(async () => {
      await chessPayment(
        action,
        room,
        request,
        accept,
        () => live.current?.id === room.id,
        setMessage
      );
    });
  }
  function refreshPayment() {
    if (room?.payment)
      run(async () =>
        accept(await request(paymentPath(room), { action: "payment_sync" }))
      );
  }
  function gateAction(action) {
    if (busy || !fundingLock?.canAct || fundingLock.action !== action) return;
    if (action === "deposit") ask("deposit");
    else if (action === "refund") ask("refund");
    else if (action === "lobby") returnLobby();
    else if (action === "restore") restore();
    else if (action === "refresh") refreshPayment();
    else if (action === "connect")
      document.getElementById("walletBtn")?.click();
  }
  useEffect(() => {
    if (boardLocked) {
      setSelected(null);
      setPromotion(null);
    }
  }, [boardLocked]);
  function returnLobby(expectedId = live.current?.id) {
    const current = live.current,
      p = current?.payment;
    if (current?.id !== expectedId || !p || operation.current) return;
    const settled = isSettledMatch(current, current.game);
    const refunded =
      !!p.refundClaimed ||
      (p.status === "refundable" &&
        !p.funded?.some((w) => sameWallet(w, p.wallet)));
    if (!settled && !refunded) return;
    const points = matchPointAllocation(p.entry, 2);
    const earned = settled
      ? current.game.result?.winner === current.me
        ? points.winner
        : points.low
      : 0;
    lobbyReturn.current?.cancel();
    clearRoom();
    setKind("idle");
    setLocalMoves([]);
    setLocalResult(null);
    setFlipped(false);
    setCode("");
    // Refresh the game state and paid-mode configuration without disconnecting
    // the wallet or reloading other persistent game views.
    setConfigRefresh((n) => n + 1);
    setMessage(
      settled
        ? "Match settled. " +
            earned +
            " points earned. You’re back in the lobby."
        : "Room closed. No points awarded."
    );
    if (!document.getElementById("chessView")?.hidden)
      window.scrollTo({ top: 0, behavior: "instant" });
  }
  useEffect(() => {
    const controller = createSettlementReturn({
      read: () => ({
        id: live.current?.id,
        settled: isSettledMatch(live.current, live.current?.game),
        busy: operation.current,
        motionRemaining: 0,
      }),
      onNotice: () =>
        setMessage("Settlement confirmed. Returning to the lobby…"),
      onReturn: (id) => returnLobby(id),
      delay: 2200,
    });
    lobbyReturn.current = controller;
    return () => {
      controller.cancel();
      lobbyReturn.current = null;
    };
  }, []);
  useEffect(() => {
    lobbyReturn.current?.update();
    if (
      confirmation &&
      confirmation.kind === "settle" &&
      isSettledMatch(room, room?.game)
    )
      dismissConfirmation();
  }, [room?.id, payment?.status, phase, busy, confirmation]);
  function resultAction(action) {
    if (
      !resultView ||
      !resultView.canAct ||
      busy ||
      action !== resultView.action
    )
      return;
    if (action === "settle") ask("settle");
    else if (action === "refund") ask("refund");
    else if (action === "lobby") returnLobby();
    else if (action === "refresh") refreshPayment();
    else if (action === "connect") {
      setDismissedResult(resultView.key);
      document.getElementById("walletBtn")?.click();
    }
  }
  const clocks = room ? { ...room.game.clocks } : null;
  if (clocks && phase === "playing" && !boardLocked)
    clocks[chess.turn()] = Math.max(
      0,
      clocks[chess.turn()] - Math.max(0, now - room.receivedAt)
    );
  const white = room?.game.players.find((p) => p.color === "w"),
    black = room?.game.players.find((p) => p.color === "b");
  const status = boardLocked ? fundingLock.title : turnView.title;
  return (
    <div id="chessView" hidden>
      <PageBanner
        title="Let’s play Chess"
        eyebrow="GAMES / CHESS"
        icon="chess"
        description="A classic battle of strategy. Challenge a friend, find a player or train against the computer."
        artwork={getGame("chess").artwork}
        className="chess-page-banner"
      >
        <div className="free-pill">
          <span className="dot" />{" "}
          {selectedMode === "mainnet"
            ? "Base Mainnet"
            : selectedMode === "testnet"
            ? "Base Sepolia"
            : "Free Play"}
        </div>
      </PageBanner>
      <section className="chess-layout">
        <aside className="card chess-panel">
          <PanelHeading icon="chess" title="Matchmaking" subtitle="2 PLAYERS" />
          <label className="chess-label" htmlFor="chessName">
            Player name
          </label>
          <input
            id="chessName"
            className="input"
            maxLength={22}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Guest"
          />
          {selectedMode !== "free" && (
            <>
              <label className="chess-label" htmlFor="chessEntry">
                Entry per player
              </label>
              <select
                className="input"
                id="chessEntry"
                disabled={busy || lockedRoom || restoreBlocked}
                value={selectedEntry}
                onChange={(e) => setEntry(Number(e.target.value))}
              >
                {PUBLIC_CONFIG.entryAmounts.map((v) => (
                  <option key={v} value={v}>
                    {v} {selectedMode === "testnet" ? "test USDC" : "USDC"}
                  </option>
                ))}
              </select>
              <div className="chess-status-line">
                <span>Winner prize</span>
                <b>
                  {(
                    selectedEntry *
                    2 *
                    (1 - PUBLIC_CONFIG.feeBps / 10000)
                  ).toFixed(2)}{" "}
                  USDC
                </b>
              </div>
              {!ready && !room && (
                <p className="chess-note">
                  {config?.reason ||
                    "Paid entry unavailable until escrow and Builder Code are configured and verified."}
                </p>
              )}
            </>
          )}
          {restoreBlocked && (
            <button className="btn outline" disabled={busy} onClick={restore}>
              Restore paid match
            </button>
          )}
          <button
            className="btn primary"
            disabled={busy || lockedRoom || restoreBlocked || !ready}
            onClick={() => ask("enter")}
          >
            {selectedMode === "free"
              ? "Find online match"
              : wallet
              ? "Find paid match"
              : "Connect wallet"}
          </button>
          <button
            className="btn outline"
            disabled={busy || lockedRoom || restoreBlocked || !ready}
            onClick={() => ask("enter", { privateRoom: true })}
          >
            Create private room
          </button>
          <label className="chess-label" htmlFor="chessCode">
            Join room
          </label>
          <div className="chess-join">
            <input
              id="chessCode"
              className="input"
              placeholder="ROOM CODE"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <button
              className="btn outline"
              disabled={
                busy ||
                lockedRoom ||
                restoreBlocked ||
                !ready ||
                code.length !== 10
              }
              onClick={() => ask("enter", { joinCode: code })}
            >
              Join
            </button>
          </div>
          <div className="divider" />
          <button
            className={
              "btn " + (kind === "practice" && !room ? "primary" : "outline")
            }
            disabled={busy || lockedRoom || restoreBlocked}
            onClick={() => requestReset("practice")}
          >
            Practice vs computer
          </button>
          <button
            className={
              "btn " + (kind === "local" && !room ? "primary" : "outline")
            }
            disabled={busy || lockedRoom || restoreBlocked}
            onClick={() => requestReset("local")}
          >
            Play on this device
          </button>
          <p className="chess-note">
            Two-player matches use 10-minute clocks. Paid matches start only
            after both deposits confirm.
          </p>
          {room && (
            <div className="chess-room">
              <small>Room code</small>
              <strong>{room.id}</strong>
              <button
                className="btn outline"
                onClick={() =>
                  navigator.clipboard
                    .writeText(room.id)
                    .then(() => setMessage("Room code copied."))
                    .catch(() => setMessage("Copy the room code manually."))
                }
              >
                Copy code
              </button>
              <small>You are {side(room.me)}</small>
            </div>
          )}
        </aside>
        <section className="card chess-main">
          <div className="chess-board-heading">
            <div>
              <h2>Chess board</h2>
              <small>
                {!room && phase === "idle"
                  ? "Match lobby"
                  : kind === "practice" && !room
                  ? "Computer practice"
                  : kind === "local" && !room
                  ? "Local game"
                  : paid
                  ? "Paid online match"
                  : "Online match"}
              </small>
            </div>
            <button
              className="btn outline"
              onClick={() => setFlipped((v) => !v)}
            >
              Flip board
            </button>
          </div>
          <div
            className={"chess-turn-banner " + turnView.state}
            role="status"
            aria-live="polite"
          >
            <span className="chess-turn-indicator" aria-hidden="true" />
            <div>
              <strong>{status}</strong>
              <small>
                {fundingLock ? fundingLock.description : turnView.detail}
              </small>
            </div>
            {myColor && (
              <b className="chess-your-color">You: {side(myColor)}</b>
            )}
          </div>
          <ChessSeat
            identity={seatIdentity(blackBottom ? "w" : "b")}
            color={blackBottom ? "w" : "b"}
            name={
              blackBottom
                ? white?.name || "White"
                : black?.name || (kind === "practice" ? "Computer" : "Black")
            }
            clock={clocks ? clock(clocks[blackBottom ? "w" : "b"]) : null}
            active={
              !boardLocked &&
              phase === "playing" &&
              chess.turn() === (blackBottom ? "w" : "b")
            }
            captured={captures.filter(
              (p) => p.color === (blackBottom ? "b" : "w")
            )}
          />
          <ChessBoard
            chess={chess}
            history={history}
            selected={selected}
            legal={legal}
            flipped={blackBottom}
            onSquare={squareClick}
            locked={boardLocked}
            inactive={phase === "idle"}
            gate={
              <ChessFundingGate
                state={fundingLock}
                busy={busy || !!confirmation}
                onAction={gateAction}
                onLeave={() => ask("leave")}
                onRefresh={refreshPayment}
              />
            }
          />
          <ChessSeat
            identity={seatIdentity(blackBottom ? "b" : "w")}
            color={blackBottom ? "b" : "w"}
            name={
              blackBottom
                ? black?.name || "Black"
                : white?.name || (kind === "practice" ? "You" : "White")
            }
            clock={clocks ? clock(clocks[blackBottom ? "b" : "w"]) : null}
            active={
              !boardLocked &&
              phase === "playing" &&
              chess.turn() === (blackBottom ? "b" : "w")
            }
            captured={captures.filter(
              (p) => p.color === (blackBottom ? "w" : "b")
            )}
          />
          {promotion && !boardLocked && (
            <div className="chess-promotion">
              <strong>Promote pawn</strong>
              {["q", "r", "b", "n"].map((p) => (
                <button
                  key={p}
                  className="btn outline"
                  onClick={() => move({ ...promotion, promotion: p })}
                >
                  {names[p]}
                </button>
              ))}
              <button className="btn subtle" onClick={() => setPromotion(null)}>
                Cancel
              </button>
            </div>
          )}
          {message && (
            <p className="chess-message" role="status">
              {message}
            </p>
          )}
          {drawRefund && (
            <div className="chess-draw-refund" role="status">
              <strong>
                {drawRefund.claimed
                  ? "Refund confirmed"
                  : "Draw — full entry refund"}
              </strong>
              <span>
                {drawRefund.claimed
                  ? "Your entry was refunded. No platform fee or points."
                  : payment.status === "refundable"
                  ? drawRefund.funded
                    ? "Claim your full entry from escrow. No platform fee or points."
                    : "No refundable entry was detected for this seat."
                  : payment.refundAvailableAt
                  ? "The contract unlocks refunds on " +
                    new Date(
                      payment.refundAvailableAt * 1000
                    ).toLocaleString() +
                    ". No platform fee or points."
                  : "Waiting for escrow to verify the refund deadline."}
              </span>
            </div>
          )}
          <div className="chess-actions">
            {drawRefund && !drawRefund.claimed && !resolved && (
              <button
                className="btn primary"
                disabled={busy || !drawRefund.canClaim}
                onClick={() => ask("refund")}
              >
                {drawRefund.label}
              </button>
            )}
            {!drawRefund && !room && localStarted && (
              <button
                className="btn outline"
                disabled={busy || restoreBlocked}
                onClick={() => requestReset(kind)}
              >
                New game
              </button>
            )}
            {!paid && phase === "finished" && (
              <button
                className="btn outline"
                disabled={busy || restoreBlocked}
                onClick={() => reset("idle")}
              >
                Return to lobby
              </button>
            )}
            {!boardLocked &&
              ((room && phase === "waiting" && (!paid || payment.canLeave)) ||
                phase === "playing") && (
                <button
                  className="btn outline"
                  disabled={busy || restoreBlocked}
                  onClick={() => ask("leave")}
                >
                  {phase === "waiting" ? "Leave room" : "Resign"}
                </button>
              )}
            {resultView && (
              <button
                className="btn outline"
                disabled={busy}
                onClick={() => setDismissedResult(null)}
              >
                View match result
              </button>
            )}
            {resolved && !boardLocked && (
              <button
                className="btn primary"
                disabled={busy}
                onClick={() => returnLobby()}
              >
                Return to lobby
              </button>
            )}
          </div>
        </section>
        <aside className="chess-right">
          {selectedMode !== "free" && (
            <section className="card chess-panel">
              <PanelHeading
                icon="wallet"
                title={
                  drawRefund
                    ? "Draw refund"
                    : payment
                    ? "Match Settlement"
                    : "Paid match"
                }
                subtitle="BASE"
              />
              <div className="chess-status-line">
                <span>Entry per player</span>
                <b>{selectedEntry} USDC</b>
              </div>
              {drawRefund ? (
                <>
                  <div className="chess-status-line">
                    <span>Refund per player</span>
                    <b>{drawRefund.amount}</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Platform fee</span>
                    <b>0 USDC</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Points awarded</span>
                    <b>0</b>
                  </div>
                </>
              ) : (
                <>
                  <div className="chess-status-line">
                    <span>Prize pool</span>
                    <b>{selectedEntry * 2} USDC</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Platform fee (5%)</span>
                    <b>{(selectedEntry * 2 * 0.05).toFixed(2)} USDC</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Winner receives</span>
                    <b>{(selectedEntry * 2 * 0.95).toFixed(2)} USDC</b>
                  </div>
                  <div className="divider" />
                  <div className="chess-status-line">
                    <span>Total points</span>
                    <b>{allocation.pool}</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Winner · 80%</span>
                    <b>{allocation.winner}</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Loser · 20%</span>
                    <b>{allocation.low}</b>
                  </div>
                </>
              )}
              {payment && (
                <>
                  <div className="divider" />
                  <div className="chess-status-line">
                    <span>Confirmed deposits</span>
                    <b>{payment.funded?.length || 0}/2</b>
                  </div>
                  <div className="chess-status-line">
                    <span>Your deposit</span>
                    <b>
                      {payment.funded?.some((w) =>
                        sameWallet(w, payment.wallet)
                      )
                        ? "Confirmed"
                        : "Not confirmed"}
                    </b>
                  </div>
                  {!boardLocked && payment.canDeposit && (
                    <button
                      className="btn primary"
                      disabled={busy}
                      onClick={() => ask("deposit")}
                    >
                      Deposit {selectedEntry} USDC
                    </button>
                  )}
                  {payment.status === "funding" && (
                    <p className="chess-note">
                      Both deposits must confirm before the board unlocks.
                    </p>
                  )}
                  {payment.status === "awaiting_settlement" && (
                    <>
                      <p className="chess-note">
                        {result?.winner === room.me ? "You won!" : "You lost."}{" "}
                        Submit match settlement to distribute the prize, fee and
                        points.
                      </p>
                      <button
                        className="btn primary"
                        disabled={busy || !payment.canSettle}
                        onClick={() => ask("settle")}
                      >
                        Match Settlement
                      </button>
                    </>
                  )}
                  {payment.status === "settled" && (
                    <p className="chess-note">
                      Settlement confirmed. You earned{" "}
                      {result?.winner === room.me
                        ? allocation.winner
                        : allocation.low}{" "}
                      points. Returning to lobby…
                    </p>
                  )}
                  {drawRefund && !drawRefund.claimed && (
                    <p className="chess-note">
                      Use the refund action below the chessboard. It unlocks
                      only when escrow confirms eligibility.
                    </p>
                  )}
                  {payment.status === "closed" && (
                    <p className="chess-note">
                      Room closed. If funded, refund becomes available at the
                      contract deadline.
                    </p>
                  )}
                  {!boardLocked &&
                    !drawRefund &&
                    payment.status === "refundable" &&
                    !payment.refundClaimed &&
                    payment.funded?.some((w) =>
                      sameWallet(w, payment.wallet)
                    ) && (
                      <button
                        className="btn primary"
                        disabled={busy}
                        onClick={() => ask("refund")}
                      >
                        Claim entry refund
                      </button>
                    )}
                  {payment.refundClaimed && (
                    <p className="chess-note">
                      Refund confirmed. No points awarded.
                    </p>
                  )}
                  {!boardLocked && !resolved && (
                    <button
                      className="btn outline"
                      disabled={busy}
                      onClick={refreshPayment}
                    >
                      Refresh payment status
                    </button>
                  )}
                </>
              )}
              <p className="chess-note">
                All payment transactions include the configured Base Builder
                Code. Points are credited after settlement.
              </p>
            </section>
          )}
          <section className="card chess-panel">
            <PanelHeading icon="chess" title="Match status" />
            <div className="chess-status-line">
              <span>Game mode</span>
              <b>
                {room
                  ? paid
                    ? "Paid online"
                    : "Free online"
                  : kind === "practice"
                  ? "Practice"
                  : kind === "local"
                  ? "Local"
                  : "Lobby"}
              </b>
            </div>
            <div className="chess-status-line">
              <span>Turn</span>
              <b>
                {boardLocked
                  ? "Locked"
                  : phase === "idle"
                  ? "Not started"
                  : result
                  ? "Finished"
                  : turnView.title}
              </b>
            </div>
            <div className="chess-status-line">
              <span>Moves</span>
              <b>{Math.ceil(moves.length / 2)}</b>
            </div>
            <h3 className="chess-label">Move history</h3>
            <div className="chess-history">
              {!moves.length ? (
                <p className="chess-note">No moves yet.</p>
              ) : (
                Array.from({ length: Math.ceil(moves.length / 2) }, (_, i) => (
                  <div key={i}>
                    <small>{i + 1}.</small>
                    <b>{moves[i * 2]}</b>
                    <b>{moves[i * 2 + 1] || "—"}</b>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </section>
      <ChessResultDialog
        view={resultView}
        visible={resultVisible}
        busy={busy}
        message={message}
        onAction={resultAction}
        onDismiss={() => setDismissedResult(resultView?.key)}
        onRefresh={refreshPayment}
      />
      <dialog
        id="chessConfirmationDialog"
        className="chess-confirmation-dialog"
        ref={confirmationDialog}
        aria-labelledby="chessConfirmationTitle"
        aria-describedby="chessConfirmationDescription"
        onCancel={(e) => {
          e.preventDefault();
          dismissConfirmation();
        }}
      >
        {confirmation && (
          <div className="modal-inner">
            <h2
              id="chessConfirmationTitle"
              className="chess-confirmation-title"
            >
              {confirmation.title}
            </h2>
            <p id="chessConfirmationDescription">{confirmation.description}</p>
            {!!confirmation.facts.length && (
              <dl className="chess-confirmation-facts">
                {confirmation.facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {confirmationError && (
              <p className="chess-confirmation-error" role="alert">
                {confirmationError}
              </p>
            )}
            <div className="chess-confirmation-actions">
              <button
                type="button"
                className="btn outline"
                autoFocus
                onClick={dismissConfirmation}
              >
                Cancel
              </button>
              <button
                type="button"
                className={
                  "btn primary" +
                  (confirmation.destructive ? " chess-confirmation-danger" : "")
                }
                onClick={confirmAction}
              >
                {confirmation.confirmLabel}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
