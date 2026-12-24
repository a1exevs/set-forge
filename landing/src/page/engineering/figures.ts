export type Figures = {
  /** When the largest content was shown, in milliseconds from the start of the visit. */
  content: number | null;
  /** How much the page moved by itself, the sum of its layout shifts. */
  shift: number | null;
  /** The slowest answer to a tap or a key, in milliseconds. */
  response: number | null;
  /** The size of the scripts loaded so far, unpacked, in bytes. */
  scripts: number;
};

type ShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };
type EventEntry = PerformanceEntry & { interactionId?: number };

const RESPONSE_THRESHOLD_MS = 16;

const supports = (type: string): boolean => PerformanceObserver.supportedEntryTypes.includes(type);

const scriptBytes = (): number =>
  performance
    .getEntriesByType('resource')
    .filter((entry): entry is PerformanceResourceTiming => entry instanceof PerformanceResourceTiming)
    .filter(({ name }) => new URL(name).pathname.endsWith('.js'))
    .reduce((total, { decodedBodySize }) => total + decodedBodySize, 0);

let slowestResponse: number | null = null;
let onResponse: (() => void) | null = null;
let isWatching = false;

/** Watches the responses from now to the end of the visit: the browser keeps only the slow ones for a later look. */
export function watchResponses(): void {
  if (isWatching || !supports('event')) {
    return;
  }
  isWatching = true;
  new PerformanceObserver(list => {
    const responses = (list.getEntries() as EventEntry[]).filter(({ interactionId }) => interactionId);
    if (responses.length > 0) {
      slowestResponse = Math.max(slowestResponse ?? 0, ...responses.map(({ duration }) => duration));
      onResponse?.();
    }
  }).observe({ type: 'event', buffered: true, durationThreshold: RESPONSE_THRESHOLD_MS } as PerformanceObserverInit);
}

/** Reports the figures of this visit and every change of them; a figure the browser does not measure stays null. */
export function observeFigures(onChange: (figures: Figures) => void): () => void {
  let figures: Figures = {
    content: null,
    shift: supports('layout-shift') ? 0 : null,
    response: slowestResponse,
    scripts: scriptBytes(),
  };
  const update = (changed: Partial<Figures>): void => {
    figures = { ...figures, ...changed, scripts: scriptBytes() };
    onChange(figures);
  };

  const observe = (options: PerformanceObserverInit, read: (entries: PerformanceEntry[]) => void): (() => void) => {
    if (!options.type || !supports(options.type)) {
      return () => undefined;
    }
    const observer = new PerformanceObserver(list => read(list.getEntries()));
    observer.observe({ buffered: true, ...options });
    return () => observer.disconnect();
  };

  const stops = [
    observe({ type: 'largest-contentful-paint' }, entries => update({ content: entries.at(-1)?.startTime ?? null })),
    observe({ type: 'layout-shift' }, entries =>
      update({
        shift: (entries as ShiftEntry[])
          .filter(({ hadRecentInput }) => !hadRecentInput)
          .reduce((total, { value }) => total + value, figures.shift ?? 0),
      }),
    ),
  ];
  onResponse = (): void => update({ response: slowestResponse });
  onChange(figures);
  return () => {
    onResponse = null;
    stops.forEach(stop => stop());
  };
}
