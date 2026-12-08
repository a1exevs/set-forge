import { ApiProperty } from '@nestjs/swagger';

import { MuscleGroup } from '@workout-lists/constants/muscle-groups';
import { YearRecap } from '@workout-sessions/year-recap/year-recap.calculator';
import {
  RECAP_MUSCLE_GROUPS,
  RECAP_PERSONA_KEYS,
  RECAP_RANK_KEYS,
  RECAP_VERSIONS,
  RecapPersona,
  RecapRank,
  RecapVersion,
} from '@workout-sessions/year-recap/year-recap.constants';

export namespace YearRecapResponse {
  export class WeeksDto {
    @ApiProperty({ example: 41, description: 'Weeks with at least one workout' })
    readonly active: number;

    @ApiProperty({ example: 53, description: 'Monday weeks the covered period touches, up to today' })
    readonly total: number;

    @ApiProperty({ example: [0, 1, 4], type: [Number], description: 'Indexes of the active weeks; 0 holds 1 January' })
    readonly activeWeekIndexes: number[];
  }

  export class TonnageDto {
    @ApiProperty({ example: 412_000, description: 'Σ weight × reps × completed sets of weighted exercises, kg' })
    readonly kilograms: number;

    @ApiProperty({ example: 1240, description: 'Reps of zero-weight exercises' })
    readonly zeroWeightReps: number;
  }

  export class ExerciseWorkoutsDto {
    @ApiProperty({ example: 'Squat' })
    readonly name: string;

    @ApiProperty({ example: 81, description: 'Workouts it was done in' })
    readonly workouts: number;
  }

  export class FavouriteDto extends ExerciseWorkoutsDto {
    @ApiProperty({ example: 1240, description: 'Completed sets over the year' })
    readonly sets: number;

    @ApiProperty({ type: [ExerciseWorkoutsDto], description: 'The next exercises by workouts' })
    readonly runnersUp: ExerciseWorkoutsDto[];
  }

  export class MuscleSetsDto {
    @ApiProperty({ enum: RECAP_MUSCLE_GROUPS, example: 'chest' })
    readonly group: MuscleGroup;

    @ApiProperty({ example: 320 })
    readonly sets: number;
  }

  export class MusclesDto {
    @ApiProperty({ type: [MuscleSetsDto], description: 'Every muscle group but cardio, most sets first' })
    readonly groups: MuscleSetsDto[];

    @ApiProperty({
      enum: RECAP_MUSCLE_GROUPS,
      isArray: true,
      example: ['legs', 'core'],
      description: 'Every group with the fewest sets, in the order of the groups; empty when all of them tie',
    })
    readonly coldest: MuscleGroup[];
  }

  export class ProgressDto {
    @ApiProperty({ example: 'Squat' })
    readonly name: string;

    @ApiProperty({ example: 80 })
    readonly fromKilograms: number;

    @ApiProperty({ example: 105 })
    readonly toKilograms: number;

    @ApiProperty({ example: 1, minimum: 1, maximum: 12 })
    readonly fromMonth: number;

    @ApiProperty({ example: 12, minimum: 1, maximum: 12 })
    readonly toMonth: number;

    @ApiProperty({
      example: [80, null, 85, null, null, null, null, null, null, null, null, 105],
      type: [Number],
      nullable: true,
      description: 'Max weight per month, January first; null for a month without the exercise',
    })
    readonly monthlyMaxKilograms: (number | null)[];
  }

  export class EarliestStartDto {
    @ApiProperty({ example: '2026-03-14', description: 'Local date' })
    readonly date: string;

    @ApiProperty({ example: 5 })
    readonly hour: number;

    @ApiProperty({ example: 42 })
    readonly minute: number;
  }

  export class ChronotypeDto {
    @ApiProperty({ enum: RECAP_PERSONA_KEYS, example: 'evening' })
    readonly persona: RecapPersona;

    @ApiProperty({ example: 19, minimum: 0, maximum: 23 })
    readonly peakHour: number;

    @ApiProperty({ example: 3, minimum: 0, maximum: 6, description: '0 = Monday … 6 = Sunday' })
    readonly favouriteWeekday: number;

    @ApiProperty({ type: EarliestStartDto, description: 'The earliest start of a day that begins in the morning' })
    readonly earliest: EarliestStartDto;

    @ApiProperty({ example: [0, 0, 0, 0, 0, 1, 3], type: [Number], description: 'Workouts by local start hour, 0–23' })
    readonly startsByHour: number[];
  }

  export class StreakDto {
    @ApiProperty({ example: 14, description: 'Consecutive Monday weeks with a workout' })
    readonly weeks: number;

    @ApiProperty({ example: '2026-09-08' })
    readonly from: string;

    @ApiProperty({ example: '2026-12-14' })
    readonly to: string;
  }

  export class RankDto {
    @ApiProperty({ enum: RECAP_RANK_KEYS, example: 'master-armourer', nullable: true })
    readonly current: RecapRank | null;

    @ApiProperty({ enum: RECAP_RANK_KEYS, example: 'forge-legend', nullable: true })
    readonly next: RecapRank | null;

    @ApiProperty({ example: 52, nullable: true })
    readonly workoutsToNext: number | null;
  }

  export class DetailsDto {
    @ApiProperty({ type: WeeksDto })
    readonly weeks: WeeksDto;

    @ApiProperty({ type: TonnageDto, nullable: true, description: 'null without a weighted exercise' })
    readonly tonnage: TonnageDto | null;

    @ApiProperty({ example: 7860, description: 'Σ length of the workouts, minutes' })
    readonly minutes: number;

    @ApiProperty({ type: FavouriteDto, nullable: true })
    readonly favourite: FavouriteDto | null;

    @ApiProperty({ type: MusclesDto, nullable: true, description: 'null without sets in a muscle group' })
    readonly muscles: MusclesDto | null;

    @ApiProperty({ type: ProgressDto, nullable: true, description: 'null when no weight grew between two months' })
    readonly progress: ProgressDto | null;

    @ApiProperty({ type: ChronotypeDto })
    readonly chronotype: ChronotypeDto;

    @ApiProperty({ type: StreakDto })
    readonly streak: StreakDto;

    @ApiProperty({ type: RankDto })
    readonly rank: RankDto;
  }

  export class Dto {
    @ApiProperty({ example: 2026 })
    readonly year: number;

    @ApiProperty({ enum: RECAP_VERSIONS, example: 'full' })
    readonly version: RecapVersion;

    @ApiProperty({ example: 148, description: 'Completed workouts of the year' })
    readonly workouts: number;

    @ApiProperty({ type: DetailsDto, nullable: true, description: 'null for the starter version and for none' })
    readonly details: DetailsDto | null;

    constructor(recap: YearRecap) {
      this.year = recap.year;
      this.version = recap.version;
      this.workouts = recap.workouts;
      this.details = recap.details;
    }
  }

  export namespace Swagger {
    export class YearRecapResponseDto extends Dto {}
  }
}
