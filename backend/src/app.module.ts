import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  appConfig,
  databaseConfig,
  jwtConfig,
  mailConfig,
  redisConfig,
  validate,
} from './config';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      load: [appConfig, databaseConfig, jwtConfig, mailConfig, redisConfig],
      validate,
    }),
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
