import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import { ApiResponseInterceptor } from '../src/config/api-response.interceptor';

const expressApp = express();
let app;

async function bootstrap() {
  if (!app) {
    app = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));

    app.enableCors({
      origin: '*',
    });
    const reflector = app.get(Reflector);
    app.useGlobalInterceptors(new ApiResponseInterceptor(reflector));
    await app.init();
  }
  return expressApp;
}

export default async function handler(req, res) {
  const server = await bootstrap();

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  return server(req, res);
}
