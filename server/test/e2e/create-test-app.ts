import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { AppModule } from '@src/app.module';
import { configureApp } from '@src/bootstrap/configure-app';

export async function createTestApp(): Promise<INestApplication> {
  process.env.NODE_ENV = 'e2e';

  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ bufferLogs: true });
  await configureApp(app);
  // Unbound, supertest listens per request and closes the server when one ends, resetting overlapping siblings.
  await app.listen(0, '127.0.0.1');

  return app;
}
