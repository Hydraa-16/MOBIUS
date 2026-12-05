import "@testing-library/jest-dom/vitest";

// jsdom has no canvas. The WebGL backgrounds already treat a missing context as "draw nothing",
// so a null context keeps tests quiet without changing what they exercise.
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement["getContext"];
