import { join } from 'path';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { NestFactory } from '@nestjs/core';
import { Logger, VersioningType } from '@nestjs/common';
import { ConfigService } from './config/config.service';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ZodValidationPipe } from '@/common/pipes/zod-validation/zod-validation.pipe';
import { GlobalErrorFilter } from './common/filters/global-error-filter';

process.env.TZ ??= 'UTC';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    snapshot: true,
    abortOnError: true,
  });

  const AppConfig = app.get(ConfigService).get((env) => env);

  const logger = new Logger('Bootstrap');

  app.enableCors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl)
      if (!origin) return callback(null, true);

      const whitelist = AppConfig.VALID_ORIGINS;

      const isAllowed = whitelist.some((allowedOrigin) => {
        // If the whitelist item has a wildcard, turn it into a regex
        // if (allowedOrigin.includes('*')) {
        //   const regex = new RegExp(`^${allowedOrigin.replace(/\./g, '\\.').replace(/\*/g, '[^.]+')}$`);
        //   return regex.test(origin);
        // }

        return allowedOrigin === origin;
      });

      if (isAllowed) callback(null, true);
      else callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    exposedHeaders: ['X-Idempotency-Key'],
    allowedHeaders: ['Content-Type', 'Accept', 'Authorization', 'X-Idempotency-Key'],
  });

  app.use(cookieParser());

  app.useStaticAssets(join(__dirname, '..', 'public'), {
    prefix: '/public/', // Optional: a prefix for the public URL path
  });

  app.enableVersioning({ type: VersioningType.URI, defaultVersion: AppConfig.API_VERSION, prefix: 'api/v' });

  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new GlobalErrorFilter(app));

  await app.listen(AppConfig.PORT, () => logger.log(`Server is running on ${AppConfig.PORT}/api/v${AppConfig.API_VERSION}`));

  // await runTestComposers(app);
}

void bootstrap();
