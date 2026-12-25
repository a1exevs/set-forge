const NO_BREAK_SPACE = '\u00a0';

/** A space after a word of one or two letters, and between a number and its unit or month. */
const LOOSE_SPACE = /(?<=(?:^|[\s«(])(?:[а-яё]{1,2}|\d+)) (?=\S)/giu;

/** Russian typesetting leaves no preposition at the end of a line: ties it to the next word in every text inside. */
export function bindShortWords<T>(texts: T): T {
  if (typeof texts === 'string') {
    return texts.replace(LOOSE_SPACE, NO_BREAK_SPACE) as T;
  }
  if (Array.isArray(texts)) {
    return texts.map(text => bindShortWords(text)) as T;
  }
  if (typeof texts === 'object' && texts !== null) {
    return Object.fromEntries(Object.entries(texts).map(([key, text]) => [key, bindShortWords(text)])) as T;
  }
  return texts;
}
