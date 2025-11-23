import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { SequelizeModule } from '@nestjs/sequelize';

import { Users } from './users.model';
import { SharedModule } from 'src/common/shared.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Users]),
    SharedModule,  
  ],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
