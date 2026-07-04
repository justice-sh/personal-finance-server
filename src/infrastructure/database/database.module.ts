import { Global, Module } from '@nestjs/common';
import { dataSource, DataSource } from './data-source';

@Global()
@Module({
  providers: [{ provide: DataSource, useFactory: () => dataSource }],
  exports: [DataSource],
})
export class DatabaseModule {}
