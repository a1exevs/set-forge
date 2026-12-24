import { createTranslate } from '../translate';

const texts = {
  'exercise.weightValue': '{{weight}} кг',
  'history.exerciseLine_one': '{{weight}} кг × {{count}} повтор',
  'history.exerciseLine_few': '{{weight}} кг × {{count}} повтора',
  'history.exerciseLine_many': '{{weight}} кг × {{count}} повторов',
};

describe('createTranslate', () => {
  const t = createTranslate('ru', texts);

  it('fills the parameters and picks the plural form of the language', () => {
    expect(t('exercise.weightValue', { weight: '62,5' })).toBe('62,5 кг');
    expect(t('history.exerciseLine', { weight: 50, count: 1 })).toBe('50 кг × 1 повтор');
    expect(t('history.exerciseLine', { weight: 50, count: 3 })).toBe('50 кг × 3 повтора');
    expect(t('history.exerciseLine', { weight: 50, count: 12 })).toBe('50 кг × 12 повторов');
  });
});
