# 10 · Interaction and motion

## Tabs

One tab per decision. The tab lives in the URL and is pinned on arrival, so state changes (choosing a vehicle, filling a gap) never move the user. Only the tab bar, the summary's Edit links, and Back / Next navigate, and each scrolls the page back to the tab. Locked tabs say why on hover. A successful run opens Results.

## Signature: the stage lens

Hovering or focusing any stage (a ribbon segment, a legend chip, a stage bar, an input row) sets the lens. That stage stays lit, and every other stage dims to 20% across the ribbon, the stage bars and the inputs table at once. Clicking a legend chip pins the lens; clicking a mark opens the inspector.

## Exploratory vs official

Any scenario change after a run marks the results **stale**. The ledger dims, a warning reads *Scenario changed since this run*, and the run status turns amber. Nothing recalculates silently. Re-run makes the results current again.

## Motion grammar

| Moment | Motion |
|---|---|
| Control state (hover, press, toggle) | 140 ms, `cubic-bezier(.16,1,.3,1)` |
| Panel and tab changes | 200 ms fade or colour |
| Ribbon segments when a run lands | 420 ms flex-basis morph |
| Drawer | 420 ms slide plus blur-in |
| Popover | 200 ms drop plus scale |
| Homepage panes | 14 s drift, a few pixels |

Under `prefers-reduced-motion` every duration drops to 0 and the drift and shimmer stop.

## States

Loading (skeleton bars), empty (choose vehicles, run to see results), error (with code and retry), invalid input (under the field), run blocked (with reason), calculating, up to date, stale, not comparable, runs no longer available (re-run), CACHED read-only.
