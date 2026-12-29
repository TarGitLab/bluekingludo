// Public game catalogue: descriptions, routes, categories and capabilities.
// Adding a game never grants access to Ludo's payment or room APIs.
export const CATEGORIES = ["All", "Classic", "Strategy", "Puzzle", "Arcade"];
const reference = "/games/dashboard-art.webp";
const sprite = (x, y, width, height) => ({ src: reference, x, y, width, height, sheetWidth: 1704, sheetHeight: 923 });

export const GAMES = [
  { id: "ludo", name: "Ludo", category: "Classic", description: "Roll the dice, race your pawns!", icon: "⚄", page: "play", status: "live", viewId: "playView", players: "2–4 players", modes: ["free", "testnet", "mainnet"], artwork: sprite(245, 424, 348, 125) },
  { id: "chess", name: "Chess", category: "Strategy", description: "Think. Move. Win.", icon: "♞", page: "chess", status: "live", viewId: "chessView", players: "2 players", modes: ["free", "testnet", "mainnet"], artwork: sprite(616, 424, 350, 125) },
  { id: "checkers", name: "Checkers", category: "Strategy", description: "Outthink your opponent.", icon: "◈", status: "planned", artwork: sprite(986, 425, 348, 124) },
  { id: "solitaire", name: "Solitaire", category: "Classic", description: "A classic card game.", icon: "♠", status: "planned", artwork: sprite(247, 681, 348, 121) },
  { id: "mines", name: "Mines", category: "Puzzle", description: "Find the gems, avoid the mines.", icon: "◆", status: "planned", artwork: sprite(620, 682, 347, 119) },
  { id: "tic-tac-toe", name: "Tic Tac Toe", category: "Puzzle", description: "Get three in a row.", icon: "×", status: "planned", artwork: sprite(988, 681, 348, 120) },
  { id: "connect-4", name: "Connect 4", category: "Arcade", description: "Connect four before your rival.", icon: "⠿", status: "planned", artwork: null },
];

export const gamePath = (game) => "/games/" + game.id;
export const getGame = (id) => GAMES.find((game) => game.id === id);
export const liveGames = () => GAMES.filter((game) => game.status === "live");
