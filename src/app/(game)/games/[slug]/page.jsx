import { notFound } from "next/navigation";
import { liveGames } from "../../../../games/registry";
import { playableGame } from "../../../../platform/navigation/routes";

export function generateStaticParams() {
  return liveGames().map(({ id }) => ({ slug: id }));
}
export async function generateMetadata({ params }) {
  const game = playableGame((await params).slug);
  return game ? { title: game.name + " — BlueKing", description: game.description } : {};
}
export default async function GamePage({ params }) {
  if (!playableGame((await params).slug)) notFound();
  // The persistent layout owns the registered views and game state.
  return null;
}
