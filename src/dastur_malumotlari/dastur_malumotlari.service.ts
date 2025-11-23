import { Injectable, NotFoundException, InternalServerErrorException, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { DasturMalumotlari } from './dastur-malumotlari.model';
import { DasturMalumotlariTranslation } from './dastur-malumotlari-translation.model';
import { CreateDasturMalumotlariDto } from './dto/create-dastur_malumotlari.dto';
import { UpdateDasturMalumotlariDto } from './dto/update-dastur_malumotlari.dto';

@Injectable()
export class DasturMalumotlariService { 
  constructor(
    @InjectModel(DasturMalumotlari)
    private dasturMalumotlariModel: typeof DasturMalumotlari,
    @InjectModel(DasturMalumotlariTranslation)
    private translationModel: typeof DasturMalumotlariTranslation,
  ) {}

  /** 🔗 Build full URL for image */
  private getImageUrl(filename?: string) {
    if (!filename) return undefined;
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

    // Agar filename allaqachon to‘liq bo‘lsa
    if (filename.startsWith('http') || filename.startsWith('/uploads')) {
      return filename;
    }

    return `${baseUrl}/uploads/dastur/${filename}`;
  }
 
/** 🟢 Create post + translations */
async create(dto: CreateDasturMalumotlariDto) {
  try {
    const post = await this.dasturMalumotlariModel.create({
      dasturId: dto.dasturId,
      image: this.getImageUrl(dto.image),
    } as any);

    // ✅ Check if dto.translations exists and is an array
    if (Array.isArray(dto.translations) && dto.translations.length > 0) {
      const translations = dto.translations.map((t) => ({
        postId: post.id,
        lang: t.lang,
        title: t.title,
        description: t.description,
        offers: t.offers,
        help: t.help,
      }));
      await this.translationModel.bulkCreate(translations as any);
    } else {
      console.warn('⚠️ dto.translations is missing or not an array');
    }

    return this.findOneImg(post.id);
  } catch (error) {
    console.error('Create post error:', error);
    throw new InternalServerErrorException('Post yaratishda xatolik yuz berdi');
  }
}

  /** 🟢 Get one post with image */
  async findOneImg(id: number) {
    const post = await this.dasturMalumotlariModel.findByPk(id, {
      include: [DasturMalumotlariTranslation],
    });
    if (!post) throw new NotFoundException('Post topilmadi');

    return {
      ...post.toJSON(),
      image: this.getImageUrl(post.image),
    };
  }
 
/** 🟢 Barcha gallareya yozuvlarini olish (rasm URL bilan) */
async findAll() {
  const gallareya = await this.dasturMalumotlariModel.findAll({
    order: [['id', 'DESC']],
  });

  return gallareya.map((item) => {
    const image = this.getImageUrl(item.dataValues.image);
    return {
      ...item.toJSON(),
      image,
    };
  });
}

  /** 🟢 Get one dastur malumotlari */
  async findOne(id: number) {
    const data = await this.dasturMalumotlariModel.findByPk(id, {
      include: { all: true },
    });
    if (!data) throw new NotFoundException('Topilmadi');
    return {
      ...data.toJSON(),
      // data,
    };
  }

  /** 🟣 Save/attach image */
  async saveImage(id: number, filename: string) {
    const dasturMalumot = await this.dasturMalumotlariModel.findByPk(id);
    if (!dasturMalumot) throw new NotFoundException('Topilmadi');

    const fullUrl = this.getImageUrl(filename);
    dasturMalumot.image = fullUrl;
    await dasturMalumot.save();

    return {
      message: 'Rasm muvaffaqiyatli biriktirildi',
      path: fullUrl,
    };
  } 

  /** 🟠 Update dastur malumotlari + translations + image */
  async update(id: number, dto: UpdateDasturMalumotlariDto) {
    const dasturMalumot = await this.findOne(id);
    const updateData: any = {};

    if (dto.dasturId) updateData.dasturId = dto.dasturId;
    if ((dto as any).image) updateData.image = this.getImageUrl((dto as any).image);

    await this.dasturMalumotlariModel.update(updateData, { where: { id } });

    if (dto.translations?.length) {
      await this.translationModel.destroy({ where: { dasturMalumotlariId: id } });
      const newTranslations = dto.translations.map((t) => ({
        ...t,
        dasturMalumotlariId: id,
      }));
      await this.translationModel.bulkCreate(newTranslations as any);
    }

    return this.findOne(id);
  }

  /** 🔴 Delete dastur malumotlari + translations */
  async remove(id: number) {
    const dasturMalumot = await this.dasturMalumotlariModel.findByPk(id);
    if (!dasturMalumot) throw new NotFoundException('Topilmadi');

    await this.translationModel.destroy({ where: { dasturMalumotlariId: id } });
    await dasturMalumot.destroy();

    return { deleted: true };
  }
}
