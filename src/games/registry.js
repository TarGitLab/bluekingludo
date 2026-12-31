// Public game catalogue: descriptions, routes, categories and capabilities.
// Adding a game never grants access to Ludo's payment or room APIs.
export const CATEGORIES = ["All", "Classic", "Strategy", "Puzzle", "Arcade"];
const art = (id) => ({ src: `/games/artwork/${id}.webp` });

export const GAMES = [
  { id: "ludo", name: "Ludo", category: "Classic", description: "Roll the dice, race your pawns!", icon: "⚄", page: "play", status: "live", viewId: "playView", players: "2–4 players", modes: ["free", "testnet", "mainnet"], artwork: art("ludo") },
  { id: "chess", name: "Chess", category: "Strategy", description: "Think. Move. Win.", icon: "♞", page: "chess", status: "live", viewId: "chessView", players: "2 players", modes: ["free", "testnet", "mainnet"], artwork: art("chess") },
  { id: "checkers", name: "Checkers", category: "Strategy", description: "Outthink your opponent.", icon: "◈", status: "planned", artwork: art("checkers") },
  { id: "solitaire", name: "Solitaire", category: "Classic", description: "A classic card game.", icon: "♠", status: "planned", artwork: art("solitaire") },
  { id: "mines", name: "Mines", category: "Puzzle", description: "Find the gems, avoid the mines.", icon: "◆", status: "planned", artwork: art("mines") },
  { id: "tic-tac-toe", name: "Tic Tac Toe", category: "Puzzle", description: "Get three in a row.", icon: "×", status: "planned", artwork: art("tic-tac-toe") },
  { id: "connect-4", name: "Connect 4", category: "Arcade", description: "Connect four before your rival.", icon: "⠿", status: "planned", artwork: { src: "/games/artwork/connect-4.svg" } },
];

export const gamePath = (game) => "/games/" + game.id;
export const getGame = (id) => GAMES.find((game) => game.id === id);
export const liveGames = () => GAMES.filter((game) => game.status === "live");
