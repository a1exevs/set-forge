import { checkForApiProperties } from '@test/unit/helpers';
import { SESSION_STATUS } from '@workout-sessions/constants/session-status';
import { YearRecapResponse } from '@workout-sessions/dto/year-recap.response';
import { calculateYearRecap, RecapSession } from '@workout-sessions/year-recap/year-recap.calculator';

const workout = (startedAt: string, weight: number): RecapSession => ({
  status: SESSION_STATUS.COMPLETED,
  startedAt: new Date(startedAt),
  finishedAt: new Date(new Date(startedAt).getTime() + 3_600_000),
  exercises: [
    { name: 'Squat', muscleGroup: 'legs', weight, reps: 5, completedSets: 3 },
    { name: 'Row', muscleGroup: 'back', weight: 40, reps: 10, completedSets: 2 },
  ],
});

describe('YearRecapResponse', () => {
  it('should has ApiProperty decorator for all properties, nested ones included', () => {
    const dto = new YearRecapResponse.Dto(
      calculateYearRecap(
        [
          workout('2026-01-10T10:00:00.000Z', 80),
          workout('2026-02-10T10:00:00.000Z', 85),
          workout('2026-03-10T10:00:00.000Z', 90),
        ],
        { year: 2026, timeZone: 'UTC', now: new Date('2027-01-05T00:00:00.000Z') },
      ),
    );
    const details = dto.details;
    if (!details?.tonnage || !details.favourite || !details.muscles || !details.progress) {
      throw new Error('expected every figure of the full version');
    }

    checkForApiProperties(dto, YearRecapResponse.Dto);
    checkForApiProperties(details, YearRecapResponse.DetailsDto);
    checkForApiProperties(details.weeks, YearRecapResponse.WeeksDto);
    checkForApiProperties(details.tonnage, YearRecapResponse.TonnageDto);
    checkForApiProperties(details.favourite, YearRecapResponse.FavouriteDto);
    checkForApiProperties(details.favourite.runnersUp[0], YearRecapResponse.ExerciseWorkoutsDto);
    checkForApiProperties(details.muscles, YearRecapResponse.MusclesDto);
    checkForApiProperties(details.muscles.groups[0], YearRecapResponse.MuscleSetsDto);
    checkForApiProperties(details.progress, YearRecapResponse.ProgressDto);
    checkForApiProperties(details.chronotype, YearRecapResponse.ChronotypeDto);
    checkForApiProperties(details.chronotype.earliest, YearRecapResponse.EarliestStartDto);
    checkForApiProperties(details.streak, YearRecapResponse.StreakDto);
    checkForApiProperties(details.rank, YearRecapResponse.RankDto);
  });

  it('should leave the details out of the starter version', () => {
    const dto = new YearRecapResponse.Dto({ year: 2026, version: 'starter', workouts: 2, details: null });

    checkForApiProperties(dto, YearRecapResponse.Dto);
    expect(dto.details).toBeNull();
  });
});
