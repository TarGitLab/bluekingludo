CREATE TABLE chess_rooms (
  id TEXT PRIMARY KEY NOT NULL,
  private INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL,
  state TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX chess_rooms_matchmaking ON chess_rooms (status, private, updated);
