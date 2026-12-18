import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import {
  USER_REPOSITORY_TOKEN,
  USER_SERVICE_TOKEN,
} from './constants/user.constants';
import { User } from './entities/user.entity';
import type { IUserService } from './interfaces/user.interface';
import { UserRepository } from './repository/user.repository';
import { UserController } from './user.controller';
import { UserService } from './user.service';

export { USER_SERVICE_TOKEN, type IUserService };

@Module({
  imports: [SequelizeModule.forFeature([User])],
  controllers: [UserController],
  providers: [
    {
      provide: USER_REPOSITORY_TOKEN,
      useClass: UserRepository,
    },
    {
      provide: USER_SERVICE_TOKEN,
      useClass: UserService,
    },
  ],
  exports: [USER_SERVICE_TOKEN],
})
export class UserModule {}
