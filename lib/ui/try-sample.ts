// The "try it" button on the first screen asks the search box (a separate client component) to open one group's result.
// The search box answers with preventDefault(). If it isn't running yet, nobody answers and the button's plain link
// (/org/<ein>) opens the same group's proof page instead.
export const TRY_SAMPLE_EVENT = "owed:try-sample";
export interface TrySample { ein: string; name: string }

/** True when the search box took the request. */
export function askForSample(sample: TrySample): boolean {
  return !window.dispatchEvent(new CustomEvent<TrySample>(TRY_SAMPLE_EVENT, { detail: sample, cancelable: true }));
}
