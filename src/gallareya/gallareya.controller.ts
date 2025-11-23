import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
  UseInterceptors,
  UploadedFile,
  UseGuards,
} from '@nestjs/common';
import { GallareyaService } from './gallareya.service';
import { CreateGallareyaDto } from './dto/create-gallareya.dto';
import { UpdateGallareyaDto } from './dto/update-gallareya.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes } from '@nestjs/swagger';
import { Gallareya } from './gallareya.model';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from 'src/common/guard/auth.guard';

@ApiTags('Gallareya')
@Controller('gallareya')
export class GallareyaController {
  constructor(private readonly gallareyaService: GallareyaService) {}

  /** 🟢 Yangi gallareya yozuvini yaratish (rasm bilan yoki rasmsiz) */

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/gallareya',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `gallareya-${uniqueSuffix}${ext}`);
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
  @ApiOperation({ summary: 'Yangi gallareya yozuvini yaratish (rasm bilan yoki rasmsiz)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Gallareya yozuvi yaratildi', type: Gallareya })
  async create(
    @Body() dto: CreateGallareyaDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (file) dto.image = file.filename;
    return this.gallareyaService.create(dto);
  }

  /** 🟣 Faqat rasm yuklash (mavjud yozuv uchun) */

  @UseGuards(AuthGuard)
  @Post(':id/upload-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/gallareya',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `gallareya-${uniqueSuffix}${ext}`);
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
  @ApiOperation({ summary: 'Mavjud gallareya yozuvi uchun rasm yuklash' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Rasm yuklandi va yozuvga biriktirildi' })
  async uploadPostImage(
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new Error('Rasm yuklanmadi');
    return this.gallareyaService.savePostImage(id, file.filename);
  }

  /** 🟢 Barcha yozuvlarni olish */
  @Get()
  @ApiOperation({ summary: 'Barcha gallareya yozuvlarini olish' })
  @ApiResponse({ status: 200, description: 'Barcha gallareya yozuvlari', type: [Gallareya] })
  findAll() {
    return this.gallareyaService.findAll();
  }

  /** 🟢 ID bo‘yicha bitta yozuvni olish */
  @Get(':id')
  @ApiOperation({ summary: 'Bitta gallareya yozuvini olish' })
  @ApiResponse({ status: 200, description: 'Topildi', type: Gallareya })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.gallareyaService.findOne(id);
  }

  /** 🟡 Yozuvni yangilash */

  @UseGuards(AuthGuard)
  @Patch(':id')
  @ApiOperation({ summary: 'Gallareya yozuvini yangilash' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGallareyaDto,
  ) {
    return this.gallareyaService.update(id, dto);
  }

  /** 🔴 Yozuvni o‘chirish */ 
  @UseGuards(AuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Gallareya yozuvini o‘chirish' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.gallareyaService.remove(id);
  }
}
