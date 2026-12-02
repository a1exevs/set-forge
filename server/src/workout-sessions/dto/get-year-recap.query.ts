import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, IsTimeZone, Max, Min } from 'class-validator';

import { validationError } from '@common/utils';

export namespace GetYearRecapQuery {
  export const MIN_YEAR = 2000;
  export const MAX_YEAR = 2100;

  export class Dto {
    @ApiProperty({ example: 2026, minimum: MIN_YEAR, maximum: MAX_YEAR, description: 'Calendar year to sum up' })
    @Type(() => Number)
    @IsInt(validationError('MUST_BE_AN_INTEGER_NUMBER'))
    @Min(MIN_YEAR, validationError('NUMERIC_MUST_NOT_BE_LESS_THAN_N', { min: MIN_YEAR }))
    @Max(MAX_YEAR, validationError('NUMERIC_MUST_NOT_BE_GREATER_THAN_N', { max: MAX_YEAR }))
    readonly year: number;

    @ApiProperty({
      example: 'Europe/Moscow',
      description: "IANA time zone of the user's device: dates, hours and weeks are counted in it",
    })
    @IsString(validationError('MUST_BE_A_STRING'))
    @IsTimeZone(validationError('MUST_BE_A_TIME_ZONE'))
    readonly timeZone: string;
  }

  export namespace Swagger {
    export class GetYearRecapQueryDto extends Dto {}
  }
}
