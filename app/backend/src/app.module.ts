import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { AuthModule } from './api/auth/auth.module';
import { User } from './api/user/entities/user.entity';
import { UserModule } from './api/user/user.module';
import { AppController } from './app.controller';
import { APP_SERVICE_TOKEN } from './app.interface';
import { AppService } from './app.service';
import { env } from './common/env/env';
import { HEALTH_SERVICE_TOKEN } from './common/health/health.constants';
import { HealthController } from './common/health/health.controller';
import { HealthService } from './common/health/health.service';
import { JwtSupportModule } from './shared/auth/jwt-support.module';
import { CacheModule } from './shared/cache/cache.module';
import { DbModule } from './shared/db/db.module';

@Module({
  imports: [
    SequelizeModule.forRoot({
      dialect: 'postgres',
      host: env.DB_HOST,
      port: env.DB_PORT,
      username: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      models: [User],
      autoLoadModels: true,
      synchronize: env.DB_SYNC,
      logging: false,
      retryAttempts: 5,
      retryDelay: 2000,
    }),
    DbModule,
    CacheModule,
    JwtSupportModule,
    UserModule,
    AuthModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    { provide: APP_SERVICE_TOKEN, useClass: AppService },
    { provide: HEALTH_SERVICE_TOKEN, useClass: HealthService },
  ],
})
export class AppModule {}
