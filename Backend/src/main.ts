import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ApiResponseInterceptor } from './config/api-response.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*'
  });
  const reflector = app.get(Reflector);
  app.useGlobalInterceptors(new ApiResponseInterceptor(reflector));
  await app.listen(process.env.PORT ?? 3000);
  console.log('Server is running on port', process.env.PORT ?? 3000);
}
bootstrap();
