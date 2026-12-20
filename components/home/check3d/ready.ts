// Fired once the 3D check's first frame is on screen. Kept in its own tiny file so the hero timeline can listen
// for it without pulling three.js into the main bundle.
export const SCENE_READY_EVENT = "owed:3d-ready";
