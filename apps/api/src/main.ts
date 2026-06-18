import * as bodyParser from 'body-parser';
import { NestFactory, Reflector } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from './auth/guards/roles/roles.guard';
import { corsConfig, validationPipeConfig } from './utils';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new ExpressAdapter());
  const reflector = app.get(Reflector);

  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
  app.useGlobalPipes(validationPipeConfig);
  app.enableCors(corsConfig);
  app.useGlobalGuards(new JwtAuthGuard(reflector), new RolesGuard(reflector));

  await app.listen(process.env.PORT ?? 4000);
}

bootstrap().catch((err: unknown) => {
  if (err instanceof Error) {
    console.error('Error during application bootstrap:', err.message);
  }
});