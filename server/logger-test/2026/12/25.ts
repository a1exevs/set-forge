[YYYY/MM/DD HH:MM:SS][2026/12/25 10:19:10 AM]
[Error: The client is closed
    at Class._executeMulti (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\index.ts:1929:13)
    at Class.exec (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\multi-command.ts:236:31)
    at D:\projects\set-forge\.claude\worktrees\233\server\src\auth\sign-in-attempts.service.ts:79:12
    at failClosed (D:\projects\set-forge\.claude\worktrees\233\server\src\redis\fail-closed.ts:12:18)
    at SignInAttemptsService.checkRate (D:\projects\set-forge\.claude\worktrees\233\server\src\auth\sign-in-attempts.service.ts:71:37)
    at AuthService.login (D:\projects\set-forge\.claude\worktrees\233\server\src\auth\auth.service.ts:62:31)
    at AuthController.login (D:\projects\set-forge\.claude\worktrees\233\server\src\auth\auth.controller.ts:120:71)
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\@nestjs\core\router\router-execution-context.js:38:29
    at processTicksAndRejections (node:internal/process/task_queues:103:5)]
[undefined]
[HttpExceptionFilter]

[YYYY/MM/DD HH:MM:SS][2026/12/25 10:19:11 AM]
[Error: The client is closed
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\index.ts:1627:33
    at trace (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\tracing.ts:144:10)
    at Class.sendCommand (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\index.ts:1624:17)
    at fn (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\index.ts:1302:36)
    at Class._executeCommand (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\index.ts:1320:25)
    at Class.set (D:\projects\set-forge\.claude\worktrees\233\node_modules\@redis\client\lib\client\index.ts:365:25)
    at D:\projects\set-forge\.claude\worktrees\233\server\src\security\security.service.ts:21:24
    at failClosed (D:\projects\set-forge\.claude\worktrees\233\server\src\redis\fail-closed.ts:12:18)
    at SecurityService.createCaptcha (D:\projects\set-forge\.claude\worktrees\233\server\src\security\security.service.ts:20:21)
    at SecurityController.getCaptchaURL (D:\projects\set-forge\.claude\worktrees\233\server\src\security\security.controller.ts:27:63)
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\@nestjs\core\router\router-execution-context.js:38:29
    at InterceptorsConsumer.transformDeferred (D:\projects\set-forge\.claude\worktrees\233\node_modules\@nestjs\core\interceptors\interceptors-consumer.js:31:33)
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\@nestjs\core\interceptors\interceptors-consumer.js:15:53
    at Observable._subscribe (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\observable\defer.ts:54:15)
    at Observable.Object.<anonymous>.Observable._trySubscribe (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\Observable.ts:235:19)
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\Observable.ts:225:18
    at Object.errorContext (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\util\errorContext.ts:29:5)
    at Observable.Object.<anonymous>.Observable.subscribe (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\Observable.ts:211:5)
    at doInnerSub (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\operators\mergeInternals.ts:71:40)
    at outerNext (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\operators\mergeInternals.ts:53:58)
    at OperatorSubscriber._this._next (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\operators\OperatorSubscriber.ts:70:13)
    at OperatorSubscriber.Object.<anonymous>.Subscriber.next (D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\Subscriber.ts:71:12)
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\rxjs\src\internal\observable\innerFrom.ts:90:24
    at processTicksAndRejections (node:internal/process/task_queues:103:5)]
[undefined]
[HttpExceptionFilter]

[YYYY/MM/DD HH:MM:SS][2026/12/25 10:19:17 AM]
[Error: 
    at Query.run (D:\projects\set-forge\.claude\worktrees\233\node_modules\sequelize\src\dialects\mysql\query.js:46:25)
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\sequelize\src\sequelize.js:650:28
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at MySQLQueryInterface.insert (D:\projects\set-forge\.claude\worktrees\233\node_modules\sequelize\src\dialects\abstract\query-interface.js:795:21)
    at User.save (D:\projects\set-forge\.claude\worktrees\233\node_modules\sequelize\src\model.js:4154:35)
    at Function.create (D:\projects\set-forge\.claude\worktrees\233\node_modules\sequelize\src\model.js:2305:12)
    at D:\projects\set-forge\.claude\worktrees\233\server\src\users\users.service.ts:29:22
    at D:\projects\set-forge\.claude\worktrees\233\node_modules\sequelize\src\sequelize.js:1197:18
    at UsersService.createUser (D:\projects\set-forge\.claude\worktrees\233\server\src\users\users.service.ts:27:14)
    at AuthService.registration (D:\projects\set-forge\.claude\worktrees\233\server\src\auth\auth.service.ts:39:18)
    at AuthController.registration (D:\projects\set-forge\.claude\worktrees\233\server\src\auth\auth.controller.ts:64:28)]
[undefined]
[HttpExceptionFilter]

[YYYY/MM/DD HH:MM:SS][2026/12/25 10:19:17 AM]
[Error: roles insert failed
    at Object.<anonymous> (D:\projects\set-forge\.claude\worktrees\233\server\test\e2e\auth-concurrency.e2e-spec.ts:128:62)
    at Promise.then.completed (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\utils.js:298:28)
    at new Promise (<anonymous>)
    at callAsyncCircusFn (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\utils.js:231:10)
    at _callCircusTest (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\run.js:316:40)
    at processTicksAndRejections (node:internal/process/task_queues:103:5)
    at _runTest (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\run.js:252:3)
    at _runTestsForDescribeBlock (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\run.js:126:9)
    at _runTestsForDescribeBlock (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\run.js:121:9)
    at run (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\run.js:71:3)
    at runAndTransformResultsToJestFormat (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\legacy-code-todo-rewrite\jestAdapterInit.js:122:21)
    at jestAdapter (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-circus\build\legacy-code-todo-rewrite\jestAdapter.js:79:19)
    at runTestInternal (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-runner\build\runTest.js:367:16)
    at runTest (D:\projects\set-forge\.claude\worktrees\233\server\node_modules\jest-runner\build\runTest.js:444:34)]
[undefined]
[HttpExceptionFilter]

