import { bindShortWords } from '../bind-short-words';

/** No-break spaces are shown as `_`. */
const bound = (text: string): string => bindShortWords(text).replaceAll('\u00a0', '_');

describe('bindShortWords', () => {
  it('ties short words and numbers to what follows them', () => {
    expect(bound('Тренировка попадает в историю')).toBe('Тренировка попадает в_историю');
    expect(bound('и в том порядке')).toBe('и_в_том порядке');
    expect(bound('открыты до 15 января')).toBe('открыты до_15_января');
  });

  it('leaves longer words and the placeholders alone', () => {
    expect(bound('Сделано подходов: {{done}} из {{count}}')).toBe('Сделано подходов: {{done}} из_{{count}}');
  });

  it('reaches every text inside and keeps what is not a text', () => {
    expect(bindShortWords({ fit: 3.9, lines: ['Удар за ударом'] })).toEqual({
      fit: 3.9,
      lines: ['Удар за\u00a0ударом'],
    });
  });
});
