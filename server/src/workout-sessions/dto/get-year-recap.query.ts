import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, IsTimeZone, Min, ValidateBy } from 'class-validator';

import { validationError } from '@common/utils';

export namespace GetYearRecapQuery {
  export const MIN_YEAR = 2000;

  /** The latest year to sum up: the next one by UTC, for a device already past midnight of 1 January. */
  export function latestYear(now: Date = new Date()): number {
    return now.getUTCFullYear() + 1;
  }

  export class Dto {
    @ApiProperty({
      example: 2026,
      minimum: MIN_YEAR,
      description: 'Calendar year to sum up, not later than the next one',
    })
    @Type(() => Number)
    @IsInt(validationError('MUST_BE_AN_INTEGER_NUMBER'))
    @Min(MIN_YEAR, validationError('NUMERIC_MUST_NOT_BE_LESS_THAN_N', { min: MIN_YEAR }))
    @ValidateBy(
      {
        name: 'max',
        validator: { validate: (value: unknown): boolean => typeof value === 'number' && value <= latestYear() },
      },
      validationError('NUMERIC_MUST_NOT_BE_GREATER_THAN_N', () => ({ max: latestYear() })),
    )
    readonly year: number;

    @ApiProperty({
      example: 'Europe/Moscow',
      description:
        "IANA time zone of the user's device (a fixed offset such as +03:00 is taken too): dates, hours and weeks are counted in it",
    })
    @IsString(validationError('MUST_BE_A_STRING'))
    @IsTimeZone(validationError('MUST_BE_A_TIME_ZONE'))
    readonly timeZone: string;
  }

  export namespace Swagger {
    export class GetYearRecapQueryDto extends Dto {}
  }
}
