/** The seasonal line with the year the recap covers. */
export const recapLine = (text: string, year: number): string => text.replace('{{year}}', String(year));
