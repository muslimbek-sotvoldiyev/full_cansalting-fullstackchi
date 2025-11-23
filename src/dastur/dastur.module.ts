import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
// import { DasturController } from './dastur.controller';
import { DasturService } from './dastur.service';
import { Dastur } from './dastur.model';
import { DasturTranslation } from './dastur-translation.model';
import { DasturController } from './dastur.controller';

@Module({
  imports: [
    SequelizeModule.forFeature([Dastur, DasturTranslation]),
  ],
  controllers: [DasturController],
  providers: [DasturService],
  exports: [DasturService],
})
export class DasturModule {}