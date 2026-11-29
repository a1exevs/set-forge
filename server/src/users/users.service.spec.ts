import { HttpException, HttpStatus } from '@nestjs/common';
import { getConnectionToken, getModelToken } from '@nestjs/sequelize';
import { Test, TestingModule } from '@nestjs/testing';
import { FindOptions, UniqueConstraintError } from 'sequelize';

import { ErrorMessages, PRIVACY_VERSION, TERMS_VERSION } from '@common/constants';
import { ErrorItemResponse } from '@common/dto';
import { Role } from '@roles/roles.model';
import { RolesService } from '@roles/roles.service';
import { mockUsers, sendPseudoError } from '@test/unit/helpers';
import { CreateUserRequest } from '@users/dto';
import { User } from '@users/users.model';
import { UsersService } from '@users/users.service';

jest.mock('./users.model');

describe('UsersService', () => {
  let usersService: UsersService;
  let model: typeof User;
  let rolesService: RolesService;
  let connection: { transaction: jest.Mock };
  const transaction = { id: 'tx-1' };

  beforeEach(async () => {
    jest.clearAllMocks();
    connection = { transaction: jest.fn(async (cb: (t: unknown) => unknown) => cb(transaction)) };

    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getModelToken(User),
          useValue: {
            create: jest.fn(x => x),
            findOne: jest.fn(x => x),
            destroy: jest.fn(x => x),
            update: jest.fn(x => x),
          },
        },
        {
          provide: RolesService,
          useValue: {
            getRoleByValue: jest.fn(x => x),
          },
        },
        { provide: getConnectionToken(), useValue: connection },
      ],
    }).compile();
    usersService = moduleRef.get<UsersService>(UsersService);
    model = moduleRef.get<typeof User>(getModelToken(User));
    rolesService = moduleRef.get<RolesService>(RolesService);
  });

  describe('UsersService - definition', () => {
    it('UsersService - should be defined', () => {
      expect(usersService).toBeDefined();
    });
    it('User - should be defined', () => {
      expect(model).toBeDefined();
    });
    it('RolesService - should be defined', () => {
      expect(rolesService).toBeDefined();
    });
  });

  describe('UsersService - createUser', () => {
    it('should be successful result', async () => {
      const dto: CreateUserRequest.Dto = { email: 'email', password: 'password' };
      const mockRole: Partial<Role> = { id: 1, value: 'user' };
      const mockUser: Partial<User> = { $set: jest.fn(() => Promise.resolve(null)), id: 1, roles: [] };
      jest.spyOn(rolesService, 'getRoleByValue').mockImplementation(() => {
        return Promise.resolve(mockRole as Role);
      });
      jest.spyOn(model, 'create').mockImplementation(() => {
        return Promise.resolve(mockUser);
      });
      const result = await usersService.createUser(dto);

      expect(result).toEqual({ ...mockUser, roles: [mockRole] });
      expect(rolesService.getRoleByValue).toBeCalledTimes(1);
      expect(rolesService.getRoleByValue).toBeCalledWith('user');
      expect(model.create).toBeCalledTimes(1);
      expect(model.create).toBeCalledWith(
        expect.objectContaining({
          ...dto,
          acceptedTermsVersion: TERMS_VERSION,
          acceptedPrivacyVersion: PRIVACY_VERSION,
          acceptedAt: expect.any(Date),
        }),
        { transaction },
      );
      expect(mockUser.$set).toBeCalledTimes(1);
      expect(mockUser.$set).toBeCalledWith('roles', [mockRole.id], { transaction });
    });
    // @invariant session/user-has-role
    it('should store the user and its role in one transaction and fail as a whole when the role fails', async () => {
      const dto: CreateUserRequest.Dto = { email: 'email', password: 'password' };
      const mockRole: Partial<Role> = { id: 1, value: 'user' };
      const roleFailure = new Error('roles insert failed');
      const mockUser: Partial<User> = { $set: jest.fn(() => Promise.reject(roleFailure)), id: 1, roles: [] };
      jest.spyOn(rolesService, 'getRoleByValue').mockResolvedValue(mockRole as Role);
      jest.spyOn(model, 'create').mockResolvedValue(mockUser as User);

      await expect(usersService.createUser(dto)).rejects.toMatchObject({
        status: HttpStatus.BAD_REQUEST,
        errors: [new ErrorItemResponse.Dto('FAILED_TO_CREATE_USER')],
        cause: roleFailure,
      });
      expect(connection.transaction).toBeCalledTimes(1);
      expect(model.create).toBeCalledWith(expect.anything(), { transaction });
      expect(mockUser.$set).toBeCalledWith('roles', [mockRole.id], { transaction });
    });
    // @invariant session/email-unique
    it('should answer USER_ALREADY_EXISTS when the email is taken at the insert', async () => {
      const dto: CreateUserRequest.Dto = { email: 'email', password: 'password' };
      const mockRole: Partial<Role> = { id: 1, value: 'user' };
      const taken = new UniqueConstraintError({ message: 'Duplicate entry for key users.email' });
      jest.spyOn(rolesService, 'getRoleByValue').mockResolvedValue(mockRole as Role);
      jest.spyOn(model, 'create').mockRejectedValue(taken);

      await expect(usersService.createUser(dto)).rejects.toMatchObject({
        status: HttpStatus.CONFLICT,
        errors: [new ErrorItemResponse.Dto('USER_ALREADY_EXISTS')],
        cause: taken,
      });
    });
    it('should throw exception (roles configuration was missing)', async () => {
      const dto: CreateUserRequest.Dto = { email: 'email', password: 'password' };
      jest.spyOn(rolesService, 'getRoleByValue').mockImplementation(() => null);
      try {
        await usersService.createUser(dto);
        sendPseudoError();
      } catch (error) {
        expect(error.status).toBe(HttpStatus.SERVICE_UNAVAILABLE);
        expect(error.errors).toEqual([new ErrorItemResponse.Dto('USER_ROLE_CONFIGURATION_IS_MISSING')]);
        expect(rolesService.getRoleByValue).toBeCalledTimes(1);
        expect(rolesService.getRoleByValue).toBeCalledWith('user');
        expect(model.create).toBeCalledTimes(0);
      }
    });
    it('should throw exception (user creation error)', async () => {
      const dto: CreateUserRequest.Dto = { email: 'email', password: 'password' };
      const mockRole: Partial<Role> = { id: 1, value: 'user' };
      const mockUser: Partial<User> = { $set: jest.fn(() => Promise.resolve(null)), id: 1, roles: [] };
      const errorMessage = 'errorMessage';
      jest.spyOn(rolesService, 'getRoleByValue').mockImplementation(() => {
        return Promise.resolve(mockRole as Role);
      });
      jest.spyOn(model, 'create').mockImplementation(() => {
        throw new HttpException(errorMessage, HttpStatus.BAD_REQUEST);
      });
      try {
        await usersService.createUser(dto);
      } catch (error) {
        expect(error.status).toBe(HttpStatus.BAD_REQUEST);
        expect(error.errors).toEqual([new ErrorItemResponse.Dto('FAILED_TO_CREATE_USER')]);
        expect(error.message).toBe(ErrorMessages.FAILED_TO_CREATE_USER);
        expect(error.cause.message).toBe(errorMessage);
        expect(rolesService.getRoleByValue).toBeCalledTimes(1);
        expect(rolesService.getRoleByValue).toBeCalledWith('user');
        expect(model.create).toBeCalledTimes(1);
        expect(model.create).toBeCalledWith(
          expect.objectContaining({
            ...dto,
            acceptedTermsVersion: TERMS_VERSION,
            acceptedPrivacyVersion: PRIVACY_VERSION,
            acceptedAt: expect.any(Date),
          }),
          { transaction },
        );
        expect(mockUser.$set).toBeCalledTimes(0);
      }
    });
  });

  describe('UsersService - getUserByEmail', () => {
    it('should be successful result', async () => {
      const user = mockUsers(1)[0];
      const email = user.email;
      jest.spyOn(model, 'findOne').mockImplementation((options: FindOptions) => {
        return Promise.resolve(options.where['email'] === user.email ? (user as User) : null);
      });
      const result = await usersService.getUserByEmail(email);
      expect(model.findOne).toBeCalledTimes(1);
      expect(model.findOne).toBeCalledWith({ where: { email } });
      expect(result).toEqual(user);
    });
    it('should be successful result (search with all user data)', async () => {
      const user = mockUsers(1)[0];
      const email = user.email;
      jest.spyOn(model, 'findOne').mockImplementation((options: FindOptions) => {
        return Promise.resolve(options.where['email'] === user.email ? (user as User) : null);
      });
      const result = await usersService.getUserByEmail(email, true);
      expect(model.findOne).toBeCalledTimes(1);
      expect(model.findOne).toBeCalledWith({ where: { email }, include: { all: true } });
      expect(result).toEqual(user);
    });
  });

  describe('UsersService - getUserById', () => {
    it('should be successful result (search with all user data)', async () => {
      const user = mockUsers(1)[0];
      const userId = user.id;
      jest.spyOn(model, 'findOne').mockImplementation((options: FindOptions) => {
        return Promise.resolve(options.where['id'] === user.id ? (user as User) : null);
      });
      const result = await usersService.getUserById(userId);
      expect(model.findOne).toBeCalledTimes(1);
      expect(model.findOne).toBeCalledWith({ where: { id: userId }, include: { all: true } });
      expect(result).toEqual(user);
    });
  });

  describe('UsersService - deleteUser', () => {
    it('should return true when a row was deleted', async () => {
      const userId = 1;
      jest.spyOn(model, 'destroy').mockImplementation(() => Promise.resolve(1));
      const result = await usersService.deleteUser(userId);
      expect(model.destroy).toBeCalledTimes(1);
      expect(model.destroy).toBeCalledWith({ where: { id: userId } });
      expect(result).toBe(true);
    });
    it('should return false when no row was deleted', async () => {
      const userId = 999;
      jest.spyOn(model, 'destroy').mockImplementation(() => Promise.resolve(0));
      const result = await usersService.deleteUser(userId);
      expect(model.destroy).toBeCalledTimes(1);
      expect(model.destroy).toBeCalledWith({ where: { id: userId } });
      expect(result).toBe(false);
    });
  });

  describe('UsersService - updateDocumentAcceptance', () => {
    // @invariant session/acceptance-stamps
    it('should stamp the current document versions and acceptance time', async () => {
      const userId = 1;
      jest.spyOn(model, 'update').mockImplementation(() => Promise.resolve([1]));
      await usersService.updateDocumentAcceptance(userId);
      expect(model.update).toBeCalledTimes(1);
      expect(model.update).toBeCalledWith(
        expect.objectContaining({
          acceptedTermsVersion: TERMS_VERSION,
          acceptedPrivacyVersion: PRIVACY_VERSION,
          acceptedAt: expect.any(Date),
        }),
        { where: { id: userId } },
      );
    });
  });
});
