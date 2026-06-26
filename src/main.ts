import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { AppModule } from './app.module';

let cachedApp: NestExpressApplication;

async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.init();
  return app;
}

async function getApp() {
  cachedApp ??= await createApp();
  return cachedApp;
}

export default async function handler(req: Request, res: Response) {
  const app = await getApp();
  return app.getHttpAdapter().getInstance()(req, res);
}

async function bootstrap() {
  const app = await createApp();
  await app.listen(process.env.PORT ?? 3000);
}

if (!process.env.VERCEL) {
  void bootstrap();
}
