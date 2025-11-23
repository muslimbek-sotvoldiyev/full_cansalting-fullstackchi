import { 
  Controller, Get, Post, Body, Param, Patch, Delete, ParseIntPipe, 
  UploadedFile, UseInterceptors, 
  UseGuards
} from '@nestjs/common';
import { DasturMalumotlariService } from './dastur_malumotlari.service';
import { CreateDasturMalumotlariDto } from './dto/create-dastur_malumotlari.dto';
import { UpdateDasturMalumotlariDto } from './dto/update-dastur_malumotlari.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from 'src/common/guard/auth.guard';

@ApiTags('Dastur Malumotlari')
@Controller('dastur-malumotlari')
export class DasturMalumotlariController {
  constructor(private readonly service: DasturMalumotlariService) {}

  // ✅ 1. Rasm bilan yangi dastur ma'lumotlari yaratish

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/dastur-malumotlari',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `dastur-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new Error('Faqat rasm fayllari ruxsat etilgan!'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    }),
  )
  @ApiOperation({ summary: 'Yangi dastur ma\'lumotlari yaratish (rasm bilan)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Yaratildi' })
  async create(
    @Body() dto: CreateDasturMalumotlariDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image = file.filename;
    }
    return this.service.create(dto);
  }

  // ✅ 2. Rasmni alohida upload qilish (mavjud ma'lumotga)

  @UseGuards(AuthGuard)
  @Post(':id/upload-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/dastur-malumotlari',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `dastur-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new Error('Faqat rasm fayllari ruxsat etilgan!'), false);
        }
        cb(null, true);
      },
    }),
  )
  @ApiOperation({ summary: 'Mavjud dastur uchun rasm yuklash' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Rasm yuklandi va biriktirildi' })
  async uploadImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new Error('Rasm yuklanmadi');
    }
    return this.service.saveImage(id, file.filename);
  }

  // ✅ 3. Barcha ma'lumotlarni olish
  @Get()
  @ApiOperation({ summary: 'Barcha dastur ma\'lumotlarini olish' })
  findAll() {
    return this.service.findAll();
  }

  // ✅ 4. Bitta ma'lumotni olish
  @Get(':id')
  @ApiOperation({ summary: 'ID bo‘yicha dastur ma\'lumotlarini olish' })
  @ApiParam({ name: 'id', type: Number })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // ✅ 5. Yangilash (rasm bilan ham)

  @UseGuards(AuthGuard)
  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/dastur-malumotlari',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `dastur-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new Error('Faqat rasm fayllari ruxsat etilgan!'), false);
        }
        cb(null, true);
      },
    }),
  )
  @ApiOperation({ summary: 'ID bo‘yicha dastur ma\'lumotlarini yangilash (rasm bilan)' })
  @ApiConsumes('multipart/form-data')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDasturMalumotlariDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image = file.filename;
    }
    return this.service.update(id, dto);
  }

  // ✅ 6. O‘chirish

  @UseGuards(AuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'ID bo‘yicha dastur ma\'lumotlarini o‘chirish' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
