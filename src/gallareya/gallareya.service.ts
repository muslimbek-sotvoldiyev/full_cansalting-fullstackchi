import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Gallareya } from './gallareya.model';
import { CreateGallareyaDto } from './dto/create-gallareya.dto';
import { UpdateGallareyaDto } from './dto/update-gallareya.dto';

@Injectable()
export class GallareyaService {
  constructor(
    @InjectModel(Gallareya)
    private readonly gallareyaModel: typeof Gallareya,
  ) {}

  /** 🔗 Fayl nomidan to‘liq URL yasash */
  private getImageUrl(filename?: string): string | undefined {
    if (!filename) return undefined;

    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

    // Agar fayl allaqachon http yoki /uploads bilan boshlansa, to‘liq URL sifatida qaytariladi
    if (filename.startsWith('http') || filename.startsWith('/uploads')) {
      return filename;
    }

    return `${baseUrl}/uploads/gallareya/${filename}`;
  }

  /** 🟢 Yangi gallareya yozuvini yaratish */
  async create(dto: CreateGallareyaDto) {
    try {
      const post = await this.gallareyaModel.create({
        ism_familya: dto.ism_familya,
        qaysi_davlatga_visa_yutgani: dto.qaysi_davlatga_visa_yutgani,
        univer_nomi: dto.univer_nomi,
        yutgan_granti: dto.yutgan_granti,
        qaysi_yonalishga_yutgani: dto.qaysi_yonalishga_yutgani,
        leveli: dto.leveli,
        image: this.getImageUrl(dto.image),
      } as any);

      return {
        message: 'Gallareya yozuvi muvaffaqiyatli yaratildi',
        data: post,
      };
    } catch (error) {
      console.error('Create gallareya error:', error);
      throw new InternalServerErrorException('Gallareya yaratishda xatolik yuz berdi');
    }
  }

/** 🟢 Barcha gallareya yozuvlarini olish (rasm URL bilan) */
async findAll() {
  const gallareya = await this.gallareyaModel.findAll({
    order: [['id', 'DESC']],
  });

  return gallareya.map((item) => {
    const image = this.getImageUrl(item.dataValues.image);
    return {
      ...item.toJSON(),
      // image,
    };
  });
}


  /** 🟢 ID bo‘yicha bitta yozuvni olish */
  async findOne(id: number) {
    const post = await this.gallareyaModel.findByPk(id);
    if (!post) throw new NotFoundException('Gallareya topilmadi');

    return {
       ...post.toJSON(), 
    };
  }

  /** 🟣 Faqat rasm yuklash (mavjud yozuvga) */
  async savePostImage(postId: number, filename: string) {
    const post = await this.gallareyaModel.findByPk(postId);
    if (!post) throw new NotFoundException('Gallareya topilmadi');

    const fullUrl = this.getImageUrl(filename);
    post.image = fullUrl;
    await post.save();

    return {
      message: 'Rasm muvaffaqiyatli yuklandi',
      path: fullUrl,
    };
  }

  /** 🟡 Yozuvni yangilash */
  async update(id: number, dto: UpdateGallareyaDto) {
    const item = await this.gallareyaModel.findByPk(id);
    if (!item) throw new NotFoundException('Gallareya topilmadi');

    if (dto.image) dto.image = this.getImageUrl(dto.image);

    await item.update(dto);
    return {
      message: 'Gallareya yozuvi yangilandi',
      data: item,
    };
  }

  /** 🔴 Yozuvni o‘chirish */
  async remove(id: number) {
    const item = await this.gallareyaModel.findByPk(id);
    if (!item) throw new NotFoundException('Gallareya topilmadi');

    await item.destroy();
    return { message: 'Gallareya yozuvi o‘chirildi' };
  }
}
