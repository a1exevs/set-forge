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

const scriptBytes = (): number =>
  performance
    .getEntriesByType('resource')
    .filter((entry): entry is PerformanceResourceTiming => entry instanceof PerformanceResourceTiming)
    .filter(({ name }) => new URL(name).pathname.endsWith('.js'))
    .reduce((total, { decodedBodySize }) => total + decodedBodySize, 0);

/** Reports the figures of this visit and every change of them; a figure the browser does not measure stays null. */
export function observeFigures(onChange: (figures: Figures) => void): () => void {
  const supports = (type: string): boolean => PerformanceObserver.supportedEntryTypes.includes(type);
  let figures: Figures = {
    content: null,
    shift: supports('layout-shift') ? 0 : null,
    response: null,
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
    observe({ type: 'event', durationThreshold: RESPONSE_THRESHOLD_MS } as PerformanceObserverInit, entries => {
      const responses = (entries as EventEntry[]).filter(({ interactionId }) => interactionId);
      if (responses.length > 0) {
        update({ response: Math.max(figures.response ?? 0, ...responses.map(({ duration }) => duration)) });
      }
    }),
  ];
  onChange(figures);
  return () => stops.forEach(stop => stop());
}
