// The persistent platform bootstrap loads the legacy Ludo controller once.
// New React-managed games may omit a legacy loader; initialize their own
// effects only while their game view is active.
export const gameClientLoaders = {
  ludo: () => import("./ludo/client/controller.js"),
};
