import { Max, Min, validate } from 'class-validator';

import { validationError } from '@common/utils';

class Sample {
  @Min(1, validationError('NUMERIC_MUST_NOT_BE_LESS_THAN_N', { min: 1 }))
  readonly sets: number = 0;
}

class Moving {
  static max = 5;

  @Max(0, validationError('NUMERIC_MUST_NOT_BE_GREATER_THAN_N', () => ({ max: Moving.max })))
  readonly sets: number = 1;
}

describe('validationError', () => {
  it('should give the text and the code with params in the context', () => {
    expect(validationError('NUMERIC_MUST_NOT_BE_LESS_THAN_N', { min: 1 })).toEqual({
      message: 'Must not be less than 1',
      context: { code: 'NUMERIC_MUST_NOT_BE_LESS_THAN_N', params: { min: 1 } },
    });
  });

  it('should reach the ValidationError of class-validator', async () => {
    const [error] = await validate(new Sample());
    expect(error?.constraints).toEqual({ min: 'Must not be less than 1' });
    expect(error?.contexts).toEqual({ min: { code: 'NUMERIC_MUST_NOT_BE_LESS_THAN_N', params: { min: 1 } } });
  });

  it('should read params given as a function on every validation', async () => {
    Moving.max = 5;
    const [first] = await validate(new Moving());
    Moving.max = 7;
    const [second] = await validate(new Moving());
    expect(first?.contexts?.max).toEqual({ code: 'NUMERIC_MUST_NOT_BE_GREATER_THAN_N', params: { max: 5 } });
    expect(second?.contexts?.max).toEqual({ code: 'NUMERIC_MUST_NOT_BE_GREATER_THAN_N', params: { max: 7 } });
    expect(second?.constraints).toEqual({ max: 'Must not be greater than 7' });
  });
});
