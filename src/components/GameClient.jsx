"use client";

import { useEffect } from "react";
import { gameClientLoaders } from "../games/client-registry";
import { liveGames } from "../games/registry";

// Cache the controller bootstrap so Strict Mode or repeated layout mounts
// cannot duplicate game timers or wallet event listeners.
let boot;
export default function GameClient() {
  useEffect(() => {
    boot ??= Promise.all(liveGames().map(({ id }) => gameClientLoaders[id]?.()));
    boot.catch((error) => console.error("BlueKing could not initialize:", error));
  }, []);
  return null;
}
