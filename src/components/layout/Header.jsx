/* eslint-disable @next/next/no-html-link-for-pages -- the controller handles history and preserves the mounted game session; native anchors also support direct and modified-click navigation. */
import NetworkMenu from "./NetworkMenu";
import WalletButton from "./WalletButton";
import HubIcon from "../../platform/ui/HubIcon";
import ReferenceSprite from "../../platform/ui/ReferenceSprite";
import Image from "next/image";
export default function Header() {
  return (
    <header className="topbar">
      <a
        className="brand"
        href="/"
        data-platform-page="catalog"
        aria-label="BlueKing home"
      >
        <Image
          src="/logo.webp"
          alt="BlueKing"
          width={54}
          height={54}
          priority
          className="hub-brand-mark"
        />
        <div>
          Blue<span>King</span>
          <small>ON BASE</small>
        </div>
      </a>
      <nav>
        <a
          className="navbtn active"
          id="navPlay"
          href="/"
          data-platform-page="catalog"
          aria-current="page"
        >
          <span className="hub-nav-pill">
            <HubIcon name="gamepad" /> Play
          </span>
        </a>
        <a
          className="navbtn"
          id="navLeaderboard"
          href="/leaderboard"
          data-platform-page="leaderboard"
        >
          <span className="hub-nav-pill">
            <HubIcon name="trophy" /> Leaderboard
          </span>
        </a>
        <button className="navbtn" id="navRules">
          <span className="hub-nav-pill">
            <HubIcon name="book" /> How to play
          </span>
        </button>
        <button className="navbtn" id="navHistory">
          <span className="hub-nav-pill">
            <HubIcon name="history" /> History
          </span>
        </button>
      </nav>
      <div className="wallet-area">
        <NetworkMenu />
        <button
          type="button"
          className="btn swap-btn"
          id="swapBtn"
          aria-haspopup="dialog"
          aria-controls="swapDialog"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4" />
          </svg>
          Swap
        </button>
        <WalletButton />
      </div>
    </header>
  );
}
