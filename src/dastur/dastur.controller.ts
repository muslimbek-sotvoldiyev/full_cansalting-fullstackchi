import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Patch,
  Delete,
  UploadedFile,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { DasturService } from './dastur.service';
import { CreateDasturDto } from './dto/create-dastur.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from 'src/common/guard/auth.guard';

@ApiTags('Dasturlar')
@Controller('dasturlar')
export class DasturController {
  
  constructor(private readonly dasturService: DasturService) {}


  // ✅ 1. Rasm bilan yangi dastur ma'lumotlari yaratish

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/dastur',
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
    @Body() dto: CreateDasturDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) {
      dto.image = file.filename;
    }
    return this.dasturService.create(dto);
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
    return this.dasturService.saveImage(id, file.filename);
  }

  @Get()
  @ApiOperation({ summary: 'Barcha dasturlarni olish' })
  async findAll(@Query('lang') lang?: 'uz' | 'en' | 'ru') {
    return this.dasturService.findAll(lang);
  }

  @Get('by-qita/:qita')
  @ApiOperation({ summary: 'Qit’a bo‘yicha dasturlarni topish' })
  @ApiParam({ name: 'qita', description: 'Qit’a nomi' })
  async findOneByQita(
    @Param('qita') qita: string,
    @Query('lang') lang?: 'uz' | 'en' | 'ru',
  ) {
    return this.dasturService.findOneByQita(qita, lang);
  }

  @Get(':id')
  @ApiOperation({ summary: 'ID bo‘yicha bitta dastur' })
  @ApiParam({ name: 'id', description: 'Dastur ID raqami' })
  async findOne(
    @Param('id', ParseIntPipe) id: number,
    @Query('lang') lang?: 'uz' | 'en' | 'ru',
  ) {
    return this.dasturService.findOne(id, lang);
  }

  @Get('debug/:id')
  @ApiOperation({ summary: 'Dastur va tarjimalarni tekshirish (debug)' })
  @ApiParam({ name: 'id', description: 'Dastur ID raqami' })
  async debug(@Param('id', ParseIntPipe) id: number) {
    return this.dasturService.debug(id);
  }

  @Get('by-davlat/:davlat')
  @ApiOperation({ summary: 'Davlat bo‘yicha dasturlar' })
  @ApiParam({ name: 'davlat', description: 'Davlat nomi' })
  async findByDavlat(
    @Param('davlat') davlat: string,
    @Query('lang') lang?: 'uz' | 'en' | 'ru',
  ) {
    return this.dasturService.findByDavlat(davlat, lang);
  }

  @Get('by-yonalish/:yonalish')
  @ApiOperation({ summary: 'Yo‘nalish bo‘yicha dasturlar' })
  @ApiParam({ name: 'yonalish', description: 'Yo‘nalish nomi' })
  async findByYonalish(
    @Param('yonalish') yonalish: string,
    @Query('lang') lang?: 'uz' | 'en' | 'ru',
  ) {
    return this.dasturService.findByYonalish(yonalish, lang);
  }

   @UseGuards(AuthGuard)
  @Patch(':id')
  @ApiOperation({ summary: 'Dastur ma’lumotlarini yangilash (qisman)' })
  @ApiParam({ name: 'id', description: 'Dastur ID raqami' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: Partial<CreateDasturDto>,
  ) {
    return this.dasturService.update(id, data);
  }

   @UseGuards(AuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Dastur o‘chirish' })
  @ApiParam({ name: 'id', description: 'Dastur ID raqami' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.dasturService.remove(id);
  }
}
