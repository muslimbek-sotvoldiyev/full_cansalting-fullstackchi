import { Module, OnModuleInit, Logger } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { DasturModule } from './dastur/dastur.module';
import { GallareyaModule } from './gallareya/gallareya.module';
import { PostsModule } from './posts/posts.module';
import { SharedModule } from './common/shared.module';
import { DasturMalumotlariModule } from './dastur_malumotlari/dastur_malumotlari.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    SharedModule,

    SequelizeModule.forRoot({
      dialect: 'postgres',
      uri: process.env.DATABASE_URL || 'postgresql://postgres:123456@127.0.0.1:5432/postgres',
      autoLoadModels: true,
      synchronize: true,
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      },
    }),

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads', 
    }),

    DasturModule,
    GallareyaModule,
    PostsModule,
    UsersModule,
    DasturMalumotlariModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements OnModuleInit {
  private readonly logger = new Logger(AppModule.name);

  constructor(private readonly sequelize: Sequelize) {}

  async onModuleInit() {
    try {
      await this.sequelize.authenticate();
      this.logger.log('✅ Database connection established successfully');
    } catch (error) {
      this.logger.error('❌ Database connection failed', error.stack);
    }
  }
}
