import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DasturMalumotlariController } from './dastur_malumotlari.controller';
import { DasturMalumotlariService } from './dastur_malumotlari.service';
import { DasturMalumotlari } from './dastur-malumotlari.model';
import { DasturMalumotlariTranslation } from './dastur-malumotlari-translation.model';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Module({
  imports: [
    SequelizeModule.forFeature([DasturMalumotlari, DasturMalumotlariTranslation]),
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads/dastur-malumotlari',
        filename: (req, file, cb) => {
          const randomName = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  ],
  controllers: [DasturMalumotlariController],
  providers: [DasturMalumotlariService],
  exports: [DasturMalumotlariService], // agar boshqa modullarda ishlatsangiz
})
export class DasturMalumotlariModule {}
