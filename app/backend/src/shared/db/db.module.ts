import { Global, Module } from '@nestjs/common';
import { DB_FACTORY_TOKEN } from './db.constants';
import { GenericDbFactory } from './generic-db.factory';

@Global()
@Module({
  providers: [
    {
      provide: DB_FACTORY_TOKEN,
      useClass: GenericDbFactory,
    },
  ],
  exports: [DB_FACTORY_TOKEN],
})
export class DbModule {}
