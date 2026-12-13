export const Docs = {
  AUTHORIZATION_CONTROLLER: 'Authentication',

  REGISTRATION_ENDPOINT: 'Register a user',
  REGISTRATION_SUCCESSFUL_RESULT:
    'User registered successfully; sets the `refreshToken` cookie and the `__Host-trustedDevice` cookie of this device',
  REGISTRATION_BAD_REQUEST: 'Bad request',
  REGISTRATION_CONFLICT: 'A user with this email already exists',
  REGISTRATION_SERVICE_UNAVAILABLE: 'Service is unavailable: the user role is not configured',
  EMAIL_FORMAT: 'login@domain',

  AUTHORIZATION_ENDPOINT: 'Log in',
  AUTHORIZATION_SUCCESSFUL_RESULT:
    'User authenticated successfully; sets the `refreshToken` cookie and the `__Host-trustedDevice` cookie of this device',
  AUTHORIZATION_BAD_REQUEST: 'Bad request',
  AUTHORIZATION_TOO_MANY_REQUESTS: 'Too many sign-in attempts from this address within a minute; Retry-After says when',
  AUTHORIZATION_UNAUTHORIZED: 'Wrong email or password, or the captcha is required or wrong',

  REFRESH_TOKENS_ENDPOINT: 'Refresh access tokens',
  REFRESH_TOKENS_SUCCESSFUL_RESULT: 'Tokens refreshed successfully',
  REFRESH_TOKENS_UNAUTHORIZED: 'No refresh cookie, or its token is unknown or expired',

  GET_CURRENT_USER_ENDPOINT: 'Get current user',
  GET_CURRENT_USER_SUCCESSFUL_RESULT: 'Current user retrieved successfully',
  GET_CURRENT_USER_UNAUTHORIZED: 'Unauthorized',

  LOGOUT_ENDPOINT: 'Log out',
  LOGOUT_SUCCESSFUL_RESULT: 'Session closed, also when its refresh token was damaged, expired or already revoked',
  LOGOUT_UNAUTHORIZED: 'Unauthorized',

  DELETE_ACCOUNT_ENDPOINT: 'Delete the current user account and all related data',
  DELETE_ACCOUNT_SUCCESSFUL_RESULT: 'Account and all related data deleted successfully',
  DELETE_ACCOUNT_UNAUTHORIZED: 'Unauthorized',

  ACCEPT_DOCUMENTS_ENDPOINT: 'Accept the current legal documents (records accepted versions)',
  ACCEPT_DOCUMENTS_SUCCESSFUL_RESULT: 'Documents accepted successfully',
  ACCEPT_DOCUMENTS_UNAUTHORIZED: 'Unauthorized',

  SECURITY_CONTROLLER: 'Security',

  GET_CAPTCHA_URL_ENDPOINT: 'Get captcha URL',
  GET_CAPTCHA_URL_SUCCESSFUL_RESULT: 'A new captcha image and the id to send with its answer',
  SIGN_IN_SERVICE_UNAVAILABLE: 'Sign-in is temporarily unavailable: its store does not answer',

  WORKOUT_LISTS_CONTROLLER: 'Workout lists',

  GET_WORKOUT_LISTS_ENDPOINT: 'List workout lists for the current user',
  GET_WORKOUT_LISTS_SUCCESSFUL_RESULT: 'Workout lists retrieved successfully',
  GET_WORKOUT_LISTS_UNAUTHORIZED: 'Unauthorized',

  GET_WORKOUT_LIST_ENDPOINT: 'Get a workout list by id',
  GET_WORKOUT_LIST_SUCCESSFUL_RESULT: 'Workout list retrieved successfully',
  GET_WORKOUT_LIST_NOT_FOUND: 'Not found',
  GET_WORKOUT_LIST_UNAUTHORIZED: 'Unauthorized',

  CREATE_WORKOUT_LIST_ENDPOINT: 'Create a workout list',
  CREATE_WORKOUT_LIST_SUCCESSFUL_RESULT: 'Workout list created successfully',
  CREATE_WORKOUT_LIST_BAD_REQUEST: 'Bad request',
  CREATE_WORKOUT_LIST_UNAUTHORIZED: 'Unauthorized',

  UPDATE_WORKOUT_LIST_ENDPOINT: 'Update a workout list',
  UPDATE_WORKOUT_LIST_SUCCESSFUL_RESULT: 'Workout list updated successfully',
  UPDATE_WORKOUT_LIST_BAD_REQUEST: 'Bad request',
  UPDATE_WORKOUT_LIST_NOT_FOUND: 'Not found',
  UPDATE_WORKOUT_LIST_UNAUTHORIZED: 'Unauthorized',

  DELETE_WORKOUT_LIST_ENDPOINT: 'Delete a workout list',
  DELETE_WORKOUT_LIST_SUCCESSFUL_RESULT: 'Workout list deleted successfully',
  DELETE_WORKOUT_LIST_NOT_FOUND: 'Not found',
  DELETE_WORKOUT_LIST_UNAUTHORIZED: 'Unauthorized',

  EXPORT_ALL_WORKOUT_LISTS_ENDPOINT: 'Export all workout lists for the current user',
  EXPORT_ALL_WORKOUT_LISTS_SUCCESSFUL_RESULT: 'Workout lists exported successfully',
  EXPORT_ALL_WORKOUT_LISTS_UNAUTHORIZED: 'Unauthorized',

  IMPORT_WORKOUT_LISTS_ENDPOINT: 'Import workout lists from file',
  IMPORT_WORKOUT_LISTS_SUCCESSFUL_RESULT: 'Workout lists imported successfully',
  IMPORT_WORKOUT_LISTS_BAD_REQUEST: 'Bad request',
  IMPORT_WORKOUT_LISTS_UNAUTHORIZED: 'Unauthorized',

  WORKOUT_SESSIONS_CONTROLLER: 'Workout sessions',

  START_WORKOUT_SESSION_ENDPOINT: 'Start or resume the active session for a workout list',
  START_WORKOUT_SESSION_SUCCESSFUL_RESULT: 'Workout session started successfully',
  START_WORKOUT_SESSION_RESUMED_RESULT: 'Active workout session resumed successfully',
  START_WORKOUT_SESSION_BAD_REQUEST: 'Workout list has no exercises',
  START_WORKOUT_SESSION_NOT_FOUND: 'Workout list not found',
  START_WORKOUT_SESSION_UNAUTHORIZED: 'Unauthorized',

  GET_ACTIVE_WORKOUT_SESSION_ENDPOINT: 'Get the active session for a workout list (or null)',
  GET_ACTIVE_WORKOUT_SESSION_SUCCESSFUL_RESULT: 'Active workout session retrieved successfully',
  GET_ACTIVE_WORKOUT_SESSION_BAD_REQUEST: 'workoutListId is missing or not a valid UUID',
  GET_ACTIVE_WORKOUT_SESSION_UNAUTHORIZED: 'Unauthorized',

  UPDATE_WORKOUT_SESSION_PROGRESS_ENDPOINT: 'Mark a session exercise set as completed',
  UPDATE_WORKOUT_SESSION_PROGRESS_SUCCESSFUL_RESULT: 'Workout session progress updated successfully',
  UPDATE_WORKOUT_SESSION_PROGRESS_BAD_REQUEST: 'Session is not active',
  UPDATE_WORKOUT_SESSION_PROGRESS_NOT_FOUND: 'Not found',
  UPDATE_WORKOUT_SESSION_PROGRESS_UNAUTHORIZED: 'Unauthorized',

  FINISH_WORKOUT_SESSION_ENDPOINT: 'Finish a workout session early',
  FINISH_WORKOUT_SESSION_SUCCESSFUL_RESULT: 'Workout session finished successfully',
  FINISH_WORKOUT_SESSION_NOT_FOUND: 'Not found',
  FINISH_WORKOUT_SESSION_UNAUTHORIZED: 'Unauthorized',

  RESYNC_WORKOUT_SESSION_ENDPOINT: 'Resync the active session from its workout list',
  RESYNC_WORKOUT_SESSION_SUCCESSFUL_RESULT: 'Workout session resynced successfully',
  RESYNC_WORKOUT_SESSION_BAD_REQUEST: 'Session is not active, source list is unlinked, or list is missing',
  RESYNC_WORKOUT_SESSION_NOT_FOUND: 'Not found',
  RESYNC_WORKOUT_SESSION_UNAUTHORIZED: 'Unauthorized',

  DISCARD_WORKOUT_SESSION_ENDPOINT: 'Discard an active workout session without saving to history',
  DISCARD_WORKOUT_SESSION_SUCCESSFUL_RESULT: 'Workout session discarded successfully',
  DISCARD_WORKOUT_SESSION_BAD_REQUEST: 'Session is not active',
  DISCARD_WORKOUT_SESSION_NOT_FOUND: 'Not found',
  DISCARD_WORKOUT_SESSION_UNAUTHORIZED: 'Unauthorized',

  GET_WORKOUT_HISTORY_ENDPOINT: 'Get completed workout sessions (history, paginated, newest first)',
  GET_WORKOUT_HISTORY_SUCCESSFUL_RESULT: 'Workout history retrieved successfully',
  GET_WORKOUT_HISTORY_BAD_REQUEST: 'limit or offset is invalid',
  GET_WORKOUT_HISTORY_UNAUTHORIZED: 'Unauthorized',

  GET_YEAR_RECAP_ENDPOINT: 'Get the recap of a calendar year, counted in the time zone of the device',
  GET_YEAR_RECAP_SUCCESSFUL_RESULT: 'Year recap retrieved successfully',
  GET_YEAR_RECAP_BAD_REQUEST: 'year or timeZone is missing or invalid',
  GET_YEAR_RECAP_UNAUTHORIZED: 'Unauthorized',
};
