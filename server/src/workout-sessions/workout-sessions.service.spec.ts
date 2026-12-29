import { BadRequestException, HttpStatus, NotFoundException } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/sequelize';
import { Test, TestingModule } from '@nestjs/testing';
import { Op } from 'sequelize';

import { sendPseudoError } from '@test/unit/helpers';
import { WorkoutList } from '@workout-lists/workout-list.model';
import { SESSION_STATUS } from '@workout-sessions/constants/session-status';
import { WorkoutSessionExercise } from '@workout-sessions/workout-session-exercise.model';
import { WorkoutSession } from '@workout-sessions/workout-session.model';
import { WorkoutSessionsService } from '@workout-sessions/workout-sessions.service';

type MockSessionExercise = {
  id: string;
  sourceExerciseId: string | null;
  name: string;
  muscleGroup: string;
  weight: number;
  reps: number;
  sets: number;
  completedSets: number;
  position: number;
  update: jest.Mock;
};

const buildSessionExercise = (overrides: Partial<MockSessionExercise> = {}): MockSessionExercise => {
  const exercise: MockSessionExercise = {
    id: 'sess-ex-1',
    sourceExerciseId: 'tpl-ex-1',
    name: 'Bench',
    muscleGroup: 'chest',
    weight: 60,
    reps: 10,
    sets: 3,
    completedSets: 0,
    position: 0,
    update: jest.fn(),
    ...overrides,
  };
  exercise.update = jest.fn(async (patch: Partial<MockSessionExercise>) => {
    Object.assign(exercise, patch);
    return exercise;
  });
  return exercise;
};

const buildSessionModel = (exercises: MockSessionExercise[], overrides: Record<string, unknown> = {}) => {
  const session: Record<string, unknown> = {
    id: 'sess-1',
    userId: 7,
    workoutListId: 'list-1',
    workoutListName: 'Push Day',
    status: SESSION_STATUS.ACTIVE,
    startedAt: new Date('2026-06-03T12:00:00.000Z'),
    finishedAt: null,
    exercises,
    ...overrides,
  };
  session.update = jest.fn(async (patch: Record<string, unknown>) => {
    Object.assign(session, patch);
    return session;
  });
  session.destroy = jest.fn(async () => session);
  return session;
};

const buildTemplateExercise = (overrides: Record<string, unknown> = {}) => ({
  id: 'tpl-ex-1',
  name: 'Bench',
  muscleGroup: 'chest',
  weight: 60,
  reps: 10,
  sets: 3,
  position: 0,
  ...overrides,
});

const buildListModel = (exercises: Record<string, unknown>[], overrides: Record<string, unknown> = {}) => ({
  id: 'list-1',
  userId: 7,
  name: 'Push Day',
  exercises,
  update: jest.fn().mockResolvedValue(undefined),
  ...overrides,
});

describe('WorkoutSessionsService', () => {
  let service: WorkoutSessionsService;
  let sessionModel: {
    findOne: jest.Mock;
    findAll: jest.Mock;
    create: jest.Mock;
    findAndCountAll: jest.Mock;
    count: jest.Mock;
    destroy: jest.Mock;
  };
  let sessionExerciseModel: { bulkCreate: jest.Mock; destroy: jest.Mock };
  let listModel: { findOne: jest.Mock };
  let connection: { transaction: jest.Mock };
  const userId = 7;

  beforeEach(async () => {
    jest.clearAllMocks();

    sessionModel = {
      findOne: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      findAndCountAll: jest.fn(),
      count: jest.fn().mockResolvedValue(12),
      destroy: jest.fn(),
    };
    sessionExerciseModel = { bulkCreate: jest.fn(), destroy: jest.fn() };
    listModel = { findOne: jest.fn() };
    connection = { transaction: jest.fn(async (cb: (t: unknown) => unknown) => cb({})) };

    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        WorkoutSessionsService,
        { provide: getModelToken(WorkoutSession), useValue: sessionModel },
        { provide: getModelToken(WorkoutSessionExercise), useValue: sessionExerciseModel },
        { provide: getModelToken(WorkoutList), useValue: listModel },
        { provide: getConnectionToken(), useValue: connection },
      ],
    }).compile();

    service = moduleRef.get<WorkoutSessionsService>(WorkoutSessionsService);
  });

  describe('definition', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });
  });

  describe('getOne', () => {
    it('returns the mapped session when owned and sorts exercises by position', async () => {
      const session = buildSessionModel([
        buildSessionExercise({ id: 'b', position: 1 }),
        buildSessionExercise({ id: 'a', position: 0 }),
      ]);
      sessionModel.findOne.mockResolvedValue(session);

      const result = await service.getOne(userId, 'sess-1');

      expect(sessionModel.findOne).toBeCalledWith(expect.objectContaining({ where: { id: 'sess-1', userId } }));
      expect(result.id).toBe('sess-1');
      expect(result.startedAt).toBe('2026-06-03T12:00:00.000Z');
      expect(result.finishedAt).toBeNull();
      expect(result.exercises.map(e => e.id)).toEqual(['a', 'b']);
    });

    // @invariant session/user-scoped
    it('throws NotFoundException when missing/not owned', async () => {
      sessionModel.findOne.mockResolvedValue(null);

      try {
        await service.getOne(userId, 'missing');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error.status).toBe(HttpStatus.NOT_FOUND);
      }
    });
  });

  describe('getActive', () => {
    it('returns the mapped active session for a list', async () => {
      sessionModel.findOne.mockResolvedValue(buildSessionModel([buildSessionExercise()]));

      const result = await service.getActive(userId, 'list-1');

      expect(sessionModel.findOne).toBeCalledWith(
        expect.objectContaining({ where: { userId, workoutListId: 'list-1', status: SESSION_STATUS.ACTIVE } }),
      );
      expect(result?.id).toBe('sess-1');
    });

    it('returns null when there is no active session', async () => {
      sessionModel.findOne.mockResolvedValue(null);

      const result = await service.getActive(userId, 'list-1');

      expect(result).toBeNull();
    });
  });

  describe('start', () => {
    it('throws NotFoundException when the list is missing/not owned', async () => {
      listModel.findOne.mockResolvedValue(null);

      try {
        await service.start(userId, 'missing');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
      expect(sessionModel.create).not.toBeCalled();
    });

    it('throws BadRequestException when the list has no exercises', async () => {
      listModel.findOne.mockResolvedValue(buildListModel([]));
      sessionModel.findOne.mockResolvedValueOnce(null);

      try {
        await service.start(userId, 'list-1');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
      expect(sessionModel.create).not.toBeCalled();
    });

    // @invariant workout-session/one-active-per-list
    it('returns the existing active session without creating a new one', async () => {
      const existingSession = buildSessionModel([buildSessionExercise()]);
      listModel.findOne.mockResolvedValue(buildListModel([buildTemplateExercise()]));
      sessionModel.findOne
        .mockResolvedValueOnce(existingSession) // active check inside transaction
        .mockResolvedValueOnce(existingSession); // getOne

      const result = await service.start(userId, 'list-1');

      expect(connection.transaction).toBeCalledTimes(1);
      expect(listModel.findOne).toBeCalledWith(
        expect.objectContaining({
          where: { id: 'list-1', userId },
          lock: 'UPDATE',
        }),
      );
      expect(sessionModel.create).not.toBeCalled();
      expect(result.created).toBe(false);
      expect(result.session.id).toBe('sess-1');
    });

    // @invariant workout-session/snapshot-at-start
    it('snapshots a new session from the list when none is active', async () => {
      const list = buildListModel([
        buildTemplateExercise({ id: 'tpl-2', name: 'Fly', position: 1 }),
        buildTemplateExercise({ id: 'tpl-1', name: 'Bench', position: 0 }),
      ]);
      listModel.findOne.mockResolvedValue(list);
      sessionModel.findOne
        .mockResolvedValueOnce(null) // no active session inside transaction
        .mockResolvedValueOnce(buildSessionModel([buildSessionExercise()], { id: 'sess-new' })); // getOne
      sessionModel.create.mockResolvedValue({ id: 'sess-new' });

      const result = await service.start(userId, 'list-1');

      expect(connection.transaction).toBeCalledTimes(1);
      expect(sessionModel.create).toBeCalledWith(
        expect.objectContaining({
          userId,
          workoutListId: 'list-1',
          workoutListName: 'Push Day',
          status: SESSION_STATUS.ACTIVE,
          finishedAt: null,
        }),
        expect.anything(),
      );
      const rows = sessionExerciseModel.bulkCreate.mock.calls[0][0];
      expect(rows).toHaveLength(2);
      // exercises snapshotted in template position order with sourceExerciseId and fresh progress
      expect(rows[0]).toEqual(
        expect.objectContaining({ sourceExerciseId: 'tpl-1', name: 'Bench', completedSets: 0, position: 0 }),
      );
      expect(rows[1]).toEqual(expect.objectContaining({ sourceExerciseId: 'tpl-2', name: 'Fly', position: 1 }));
      expect(list.update).toBeCalledWith(expect.objectContaining({ lastUsedAt: expect.any(Date) }), expect.anything());
      expect(result.created).toBe(true);
      expect(result.session.id).toBe('sess-new');
    });
  });

  describe('incrementProgress', () => {
    it('increments completedSets when below sets', async () => {
      const exercise = buildSessionExercise({ completedSets: 1, sets: 3 });
      const other = buildSessionExercise({ id: 'sess-ex-2', completedSets: 0, sets: 3 });
      const session = buildSessionModel([exercise, other]);
      sessionModel.findOne.mockResolvedValue(session);

      await service.incrementProgress(userId, 'sess-1', 'sess-ex-1');

      expect(connection.transaction).toBeCalledTimes(1);
      expect(exercise.update).toBeCalledWith({ completedSets: 2 }, expect.anything());
      expect(session.update).not.toBeCalled();
    });

    // @invariant workout-session/progress-capped
    it('does not increment when already at sets', async () => {
      const done = buildSessionExercise({ completedSets: 3, sets: 3 });
      const other = buildSessionExercise({ id: 'sess-ex-2', completedSets: 0, sets: 3 });
      const session = buildSessionModel([done, other]);
      sessionModel.findOne.mockResolvedValue(session);

      await service.incrementProgress(userId, 'sess-1', 'sess-ex-1');

      expect(done.update).not.toBeCalled();
      expect(session.update).not.toBeCalled();
      expect(connection.transaction).toBeCalledTimes(1);
    });

    // @invariant workout-session/progress-capped
    // @invariant workout-session/exercise-complete
    it('auto-finishes the session when the last set completes', async () => {
      const exercise = buildSessionExercise({ completedSets: 2, sets: 3 });
      const session = buildSessionModel([exercise]);
      sessionModel.findOne.mockResolvedValue(session);

      await service.incrementProgress(userId, 'sess-1', 'sess-ex-1');

      expect(exercise.update).toBeCalledWith({ completedSets: 3 }, expect.anything());
      expect(session.update).toBeCalledWith(
        expect.objectContaining({ status: SESSION_STATUS.COMPLETED, finishedAt: expect.any(Date) }),
        expect.anything(),
      );
    });

    it('throws BadRequestException when the session is not active', async () => {
      const session = buildSessionModel([buildSessionExercise()], { status: SESSION_STATUS.COMPLETED });
      sessionModel.findOne.mockResolvedValue(session);

      try {
        await service.incrementProgress(userId, 'sess-1', 'sess-ex-1');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });

    it('throws NotFoundException when the exercise is missing', async () => {
      const session = buildSessionModel([buildSessionExercise({ id: 'other' })]);
      sessionModel.findOne.mockResolvedValue(session);

      try {
        await service.incrementProgress(userId, 'sess-1', 'sess-ex-1');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });
  });

  describe('finish', () => {
    it('completes an active session and stamps finishedAt', async () => {
      const session = buildSessionModel([buildSessionExercise()]);
      sessionModel.findOne.mockResolvedValue(session);

      await service.finish(userId, 'sess-1');

      expect(session.update).toBeCalledWith(
        expect.objectContaining({ status: SESSION_STATUS.COMPLETED, finishedAt: expect.any(Date) }),
      );
    });

    it('tells the place of the finished session in the history, and none of an active one', async () => {
      sessionModel.findOne.mockResolvedValue(buildSessionModel([buildSessionExercise()]));

      expect((await service.getOne(userId, 'sess-1')).historyNumber).toBeNull();
      expect((await service.finish(userId, 'sess-1')).historyNumber).toBe(12);
    });

    it('is a no-op when the session is already completed', async () => {
      const session = buildSessionModel([buildSessionExercise()], { status: SESSION_STATUS.COMPLETED });
      sessionModel.findOne.mockResolvedValue(session);

      await service.finish(userId, 'sess-1');

      expect(session.update).not.toBeCalled();
    });
  });

  describe('discard', () => {
    // @invariant workout-session/discard-not-in-history
    it('hard-deletes an active session', async () => {
      const session = buildSessionModel([buildSessionExercise()]);
      sessionModel.findOne.mockResolvedValue(session);

      const result = await service.discard(userId, 'sess-1');

      expect(session.destroy).toBeCalled();
      expect(result).toEqual({ result: true });
    });

    it('throws BadRequestException when the session is not active', async () => {
      const session = buildSessionModel([buildSessionExercise()], { status: SESSION_STATUS.COMPLETED });
      sessionModel.findOne.mockResolvedValue(session);

      try {
        await service.discard(userId, 'sess-1');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });

    it('throws NotFoundException when the session is missing', async () => {
      sessionModel.findOne.mockResolvedValue(null);

      try {
        await service.discard(userId, 'missing');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });
  });

  describe('discardActiveForList', () => {
    it('hard-deletes active sessions for the list', async () => {
      await service.discardActiveForList(userId, 'list-1');

      expect(sessionModel.destroy).toBeCalledWith({
        where: { userId, workoutListId: 'list-1', status: SESSION_STATUS.ACTIVE },
      });
    });

    it('passes the transaction when provided', async () => {
      const transaction = { id: 'tx-1' };

      await service.discardActiveForList(userId, 'list-1', transaction as never);

      expect(sessionModel.destroy).toBeCalledWith({
        where: { userId, workoutListId: 'list-1', status: SESSION_STATUS.ACTIVE },
        transaction,
      });
    });
  });

  describe('resync', () => {
    it('throws BadRequestException when the session is not active', async () => {
      const session = buildSessionModel([buildSessionExercise()], { status: SESSION_STATUS.COMPLETED });
      sessionModel.findOne.mockResolvedValue(session);

      try {
        await service.resync(userId, 'sess-1');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });

    it('throws BadRequestException when the source list is gone', async () => {
      const session = buildSessionModel([buildSessionExercise()], { workoutListId: null });
      sessionModel.findOne.mockResolvedValue(session);

      try {
        await service.resync(userId, 'sess-1');
        sendPseudoError();
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });

    // @invariant workout-session/resync-keeps-progress
    it('re-snapshots from the list preserving completedSets by sourceExerciseId (clamped)', async () => {
      const session = buildSessionModel([
        buildSessionExercise({ id: 'old-1', sourceExerciseId: 'tpl-keep', completedSets: 5, sets: 5 }),
        buildSessionExercise({ id: 'old-2', sourceExerciseId: 'tpl-gone', completedSets: 1, sets: 3 }),
      ]);
      sessionModel.findOne.mockResolvedValue(session);

      const list = buildListModel([
        buildTemplateExercise({ id: 'tpl-keep', name: 'Bench', sets: 2, position: 0 }),
        buildTemplateExercise({ id: 'tpl-new', name: 'Row', muscleGroup: 'back', sets: 4, position: 1 }),
      ]);
      listModel.findOne.mockResolvedValue(list);

      await service.resync(userId, 'sess-1');

      expect(sessionExerciseModel.destroy).toBeCalledWith(
        expect.objectContaining({ where: { workoutSessionId: 'sess-1' } }),
      );
      const rows = sessionExerciseModel.bulkCreate.mock.calls[0][0];
      expect(rows).toHaveLength(2);
      // kept exercise preserves progress clamped to the new (smaller) sets count
      expect(rows[0]).toEqual(
        expect.objectContaining({ sourceExerciseId: 'tpl-keep', completedSets: 2, sets: 2, position: 0 }),
      );
      // brand new exercise starts at 0
      expect(rows[1]).toEqual(expect.objectContaining({ sourceExerciseId: 'tpl-new', completedSets: 0, position: 1 }));
    });

    // @invariant workout-session/resync-keeps-progress
    it('stays active even when clamped progress completes every exercise after resync', async () => {
      const session = buildSessionModel([
        buildSessionExercise({ id: 'old-1', sourceExerciseId: 'tpl-1', completedSets: 3, sets: 4 }),
      ]);
      sessionModel.findOne.mockResolvedValue(session);

      const list = buildListModel([buildTemplateExercise({ id: 'tpl-1', sets: 2, position: 0 })]);
      listModel.findOne.mockResolvedValue(list);

      await service.resync(userId, 'sess-1');

      // Resync never auto-finishes: only the workout list name is patched, status is left untouched.
      expect(session.update).toBeCalledWith({ workoutListName: 'Push Day' }, expect.anything());
      expect(session.update).not.toBeCalledWith(
        expect.objectContaining({ status: SESSION_STATUS.COMPLETED }),
        expect.anything(),
      );
      const rows = sessionExerciseModel.bulkCreate.mock.calls[0][0];
      expect(rows[0]).toEqual(expect.objectContaining({ completedSets: 2, sets: 2 }));
    });
  });

  describe('getHistory', () => {
    // @invariant workout-session/history-completed-only
    it('queries completed sessions for the user, newest first, with default paging', async () => {
      const session = buildSessionModel([buildSessionExercise({ completedSets: 3, sets: 3 })], {
        status: SESSION_STATUS.COMPLETED,
        finishedAt: new Date('2026-06-04T10:00:00.000Z'),
      });
      sessionModel.findAndCountAll.mockResolvedValue({ rows: [session], count: 1 });

      const result = await service.getHistory(userId);

      expect(sessionModel.findAndCountAll).toBeCalledWith(
        expect.objectContaining({
          where: { userId, status: SESSION_STATUS.COMPLETED },
          limit: 20,
          offset: 0,
          distinct: true,
          order: [
            ['finishedAt', 'DESC'],
            ['startedAt', 'DESC'],
            ['id', 'DESC'],
          ],
        }),
      );
      expect(result.total).toBe(1);
      expect(result.hasMore).toBe(false);
      expect(result.items).toHaveLength(1);
      expect(result.items[0]).toEqual(expect.objectContaining({ id: 'sess-1', status: SESSION_STATUS.COMPLETED }));
    });

    // @invariant workout-session/forged-item-of-its-own
    it('numbers the sessions from the oldest one, whatever the page', async () => {
      const rows = ['b', 'a'].map(id =>
        buildSessionModel([buildSessionExercise()], { id, status: SESSION_STATUS.COMPLETED }),
      );
      sessionModel.findAndCountAll.mockResolvedValue({ rows, count: 25 });

      const result = await service.getHistory(userId, 2, 20);

      expect(result.items.map(({ historyNumber }) => historyNumber)).toEqual([5, 4]);
    });

    it('flags hasMore when more rows exist beyond the page', async () => {
      const session = buildSessionModel([buildSessionExercise()], { status: SESSION_STATUS.COMPLETED });
      sessionModel.findAndCountAll.mockResolvedValue({ rows: [session], count: 25 });

      const result = await service.getHistory(userId, 20, 0);

      expect(result.hasMore).toBe(true);
    });

    it('clamps an oversized limit and a negative offset', async () => {
      sessionModel.findAndCountAll.mockResolvedValue({ rows: [], count: 0 });

      await service.getHistory(userId, 999, -5);

      expect(sessionModel.findAndCountAll).toBeCalledWith(expect.objectContaining({ limit: 50, offset: 0 }));
    });
  });
  describe('getYearRecap', () => {
    // @invariant workout-session/recap-completed-only
    it('reads only completed sessions of the user around the covered year', async () => {
      sessionModel.findAll.mockResolvedValue([]);

      await service.getYearRecap(userId, 2026, 'Europe/Moscow');

      expect(sessionModel.findAll).toBeCalledWith(
        expect.objectContaining({
          where: {
            userId,
            status: SESSION_STATUS.COMPLETED,
            startedAt: {
              [Op.gte]: new Date('2025-12-31T00:00:00.000Z'),
              [Op.lt]: new Date('2027-01-02T00:00:00.000Z'),
            },
          },
          include: [WorkoutSessionExercise],
        }),
      );
    });

    it('sums up the sessions in the time zone of the device', async () => {
      const startedAt = new Date('2025-12-31T22:00:00.000Z');
      const session = buildSessionModel([buildSessionExercise({ completedSets: 3 })], {
        status: SESSION_STATUS.COMPLETED,
        startedAt,
        finishedAt: new Date(startedAt.getTime() + 3_600_000),
      });
      sessionModel.findAll.mockResolvedValue([session]);

      const inMoscow = await service.getYearRecap(userId, 2026, 'Europe/Moscow');
      const inUtc = await service.getYearRecap(userId, 2026, 'UTC');

      expect(inMoscow).toEqual({ year: 2026, version: 'starter', workouts: 1, details: null });
      expect(inUtc).toEqual({ year: 2026, version: 'none', workouts: 0, details: null });
    });
  });
});
