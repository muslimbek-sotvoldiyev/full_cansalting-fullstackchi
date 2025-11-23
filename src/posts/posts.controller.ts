import { 
  Controller, Get, Post, Body, Param, Delete, 
  ParseIntPipe, Query, UploadedFiles, UseInterceptors,
  UseGuards
} from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes } from '@nestjs/swagger';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthGuard } from 'src/common/guard/auth.guard';

@ApiTags('Blog')
@Controller('blog')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'image', maxCount: 1 },
      { name: 'userImage', maxCount: 1 }
    ], {
      storage: diskStorage({
        destination: './uploads/posts',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif|webp)$/)) {
          return cb(new Error('Faqat rasm fayllari ruxsat etilgan!'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    }),
  )
  @ApiOperation({ summary: 'Yangi blog post yaratish' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({ status: 201, description: 'Post muvaffaqiyatli yaratildi' })
  async create(
    @Body('translations') translations: string,
    @Body('name') name?: string,
    @UploadedFiles() files?: { image?: Express.Multer.File[], userImage?: Express.Multer.File[] },
  ) {
    if (!translations) {
      throw new Error('translations majburiy');
    }

    let parsedTranslations;
    try {
      parsedTranslations = JSON.parse(translations);
    } catch (error) {
      throw new Error('translations noto\'g\'ri JSON formatda');
    }

    const dto: CreatePostDto = {
      translations: parsedTranslations,
      image: files?.image?.[0]?.filename,
      userImage: files?.userImage?.[0]?.filename,
      name,
    };
    
    return this.postsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Barcha blog postlarni olish' })
  @ApiResponse({ status: 200, description: 'Postlar ro\'yxati' })
  findAll(@Query('lang') lang?: 'uz' | 'ru' | 'en') {
    return this.postsService.findAll(lang);
  }

  @Get('by-language')
  @ApiOperation({ summary: 'Til bo\'yicha barcha postlarni olish' })
  @ApiResponse({ status: 200, description: 'Postlar ro\'yxati' })
  findAllByLanguage(@Query('lang') lang: 'uz' | 'ru' | 'en') {
    if (!lang) {
      throw new Error('lang parametri majburiy');
    }
    return this.postsService.findAll(lang);
  }

  @Get(':id')
  @ApiOperation({ summary: 'ID bo\'yicha bitta post (barcha tarjimalar bilan)' })
  @ApiResponse({ status: 200, description: 'Post topildi' })
  @ApiResponse({ status: 404, description: 'Post topilmadi' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.findOneWithAllTranslations(id);
  }

  @Get(':id/language')
  @ApiOperation({ summary: 'ID va til bo\'yicha bitta post olish' })
  @ApiResponse({ status: 200, description: 'Post topildi' })
  @ApiResponse({ status: 404, description: 'Post topilmadi' })
  async findOneByLanguage(
    @Param('id', ParseIntPipe) id: number,
    @Query('lang') lang: 'uz' | 'ru' | 'en'
  ) {
    if (!lang) {
      throw new Error('lang parametri majburiy');
    }
    return this.postsService.findOneByLanguage(id, lang);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Blog postni o\'chirish' })
  @ApiResponse({ status: 200, description: 'Post o\'chirildi' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}