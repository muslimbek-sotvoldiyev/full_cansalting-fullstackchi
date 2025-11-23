import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Gallareya } from './gallareya.model';
import { GallareyaService } from './gallareya.service';
import { GallareyaController } from './gallareya.controller';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path'; 
@Module({
  imports: [SequelizeModule.forFeature([Gallareya]),
      MulterModule.register({
        storage: diskStorage({
          destination: './uploads/posts',
          filename: (req, file, cb) => {
            const randomName = Date.now() + '-' + Math.round(Math.random() * 1e9);
            cb(null, `${randomName}${extname(file.originalname)}`);
          },
        }),
      }),
],
  controllers: [GallareyaController],
  providers: [GallareyaService],
})
export class GallareyaModule {}
