import Header from "./layout/Header";
import SwapModal from "./swap/SwapModal";
import Footer from "./layout/Footer";
import Leaderboard from "./leaderboard/Leaderboard";
import Toast from "./feedback/Toast";
import Modal from "./feedback/Modal";
import ResultDialog from "./feedback/ResultDialog";
import SettlementDialog from "./feedback/SettlementDialog";
import Sidebar from "../platform/layout/Sidebar";
import CatalogView from "../platform/catalog/CatalogView";
import HubInfoDialog from "../platform/catalog/HubInfoDialog";
import CheckInView from "../platform/check-in/CheckInView";
import GameViews from "../games/views";

// Shared platform shell. Legacy game views remain mounted to preserve matches.
export default function GameShell() {
  return (
    <>
      <Header />
      <div className="hub-layout">
        <Sidebar />
        <main className="hub-main">
          <CatalogView />
          <CheckInView />
          <GameViews />
          <Leaderboard />
          <Footer />
        </main>
      </div>
      <HubInfoDialog />
      <Toast />
      <Modal />
      <SwapModal />
      <ResultDialog />
      <SettlementDialog />
    </>
  );
}
