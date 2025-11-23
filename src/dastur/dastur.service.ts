import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Dastur } from './dastur.model';
import { DasturTranslation } from './dastur-translation.model';

export interface DasturAttributes {
  id: number;
  // qita: string;
  translations?: DasturTranslation[];
}

interface CreateDasturDto {
  // qita: string;
  image?: string;
  translations: {
    language: 'uz' | 'en' | 'ru';
    qita: string
    nomi: string;
    davomiyligi: string;
    level: string;
    davlat: string;
    daraja: string;
    yonalishi: string;
    desc: string;
    price:string;
  }[];
}

@Injectable()
export class DasturService {
  constructor(
    @InjectModel(Dastur)
    private readonly dasturModel: typeof Dastur,
    @InjectModel(DasturTranslation)
    private readonly translationModel: typeof DasturTranslation,
  ) {} 

    /** 🔗 Build full URL for image */
    private getImageUrl(filename: string | undefined) {
      if (!filename) return undefined;
  
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  
      // Agar fayl allaqachon http yoki /uploads bilan boshlansa, qaytaramiz
      if (filename.startsWith('http') || filename.startsWith('/uploads')) {
        return filename;
      }
  
      return `${baseUrl}/uploads/dastur/${filename}`;
    }
  

    /** 🟢 Create dastur + translations */
async create(dto: CreateDasturDto) {

  try {
    
    if (typeof dto.translations == 'string') {
      dto.translations = JSON.parse(dto.translations);
      console.log(typeof dto.translations);
    }

    const post = await this.dasturModel.create({
      // qita: dto.qita,
      image: this.getImageUrl(dto.image),
    } as any);

    const translations = dto.translations.map((t) => ({
      dasturId: post.id,
      language: t.language,
      qita: t.qita,
      nomi: t.nomi,
      davomiyligi: t.davomiyligi,
      level: t.level,
      davlat: t.davlat,
      daraja: t.daraja,
      yonalishi: t.yonalishi,
      desc:t.desc,
      price: t.price
    }));
  console.log("4");

    await this.translationModel.bulkCreate(translations as any);

    return this.findOneImg(post.id);
  } catch (error) {
    console.log("1");
    console.error('Create post error:', error);
    throw new InternalServerErrorException('Post yaratishda xatolik yuz berdi');

  }
}

  /** 🟢 Get one post with image */
  async findOneImg(id: number) {
    const post = await this.dasturModel.findByPk(id, {
      include: [this.translationModel],
    });
    if (!post) throw new NotFoundException('Post topilmadi');

    return {
      ...post.toJSON(),
      image: this.getImageUrl(post.image),
    };
  }
  async findByDavlat(davlat: string, lang?: 'uz' | 'en' | 'ru') {
    try {
      const dasturlar = await this.dasturModel.findAll({
        include: [
          {
            model: DasturTranslation,
            as: 'translations',
            where: {
              davlat,
              ...(lang ? { language: lang } : {}),
            },
          },
        ],
      });

      return dasturlar.map((dastur) => {
        const dasturJSON = dastur.toJSON() as DasturAttributes;
        if (!lang) return dasturJSON;
        const translation = dasturJSON.translations?.[0] ?? null;
        return {
          ...dasturJSON,
          translation,
        };
      });
    } catch (error) {
      console.error('findByDavlat error:', error);
      throw new InternalServerErrorException('Failed to get dasturlar');
    }
  }

  async findByYonalish(yonalish: string, lang?: 'uz' | 'en' | 'ru') {
    try {
      const dasturlar = await this.dasturModel.findAll({
        include: [
          {
            model: DasturTranslation,
            as: 'translations',
            where: { yonalishi: yonalish },
          },
        ],
      });

      return dasturlar.map((dastur) => {
        const dasturJSON = dastur.toJSON() as DasturAttributes;
        if (!lang) return dasturJSON;
        const translation = dasturJSON.translations?.find(
          (t: DasturTranslation) => t.language === lang,
        );
        return {
          ...dasturJSON,
          translation: translation ?? null,
        };
      });
    } catch (error) {
      console.error('findByYonalish error:', error);
      throw new InternalServerErrorException('Failed to get dasturlar');
    }
  }

  async findOne(id: number, lang?: 'uz' | 'en' | 'ru') {
    try {
      const dastur = await this.dasturModel.findByPk(id, {
        include: [
          {
            model: DasturTranslation,
            as: 'translations',
            ...(lang ? { where: { language: lang } } : {}),
          },
        ],
      });
      if (!dastur) {
        throw new NotFoundException(`Dastur with ID ${id} not found`);
      }
      const dasturJSON = dastur.toJSON() as DasturAttributes & {
        translations?: DasturTranslation[];
      };
      if (!lang) return dasturJSON;
      const translation = dasturJSON.translations?.[0];
      if (!translation) {
        throw new NotFoundException(`Translation for language '${lang}' not found`);
      }
      return {
        ...dasturJSON,
        translation,
      };
    } catch (error) {
      console.error('findOne error:', error);
      throw new InternalServerErrorException('Failed to get dastur');
    }
  }

async findOneByQita(qita: string, lang?: 'uz' | 'en' | 'ru') {
  try {
    const dasturlar = await this.dasturModel.findAll({
      include: [
        {
          model: DasturTranslation,
          as: 'translations',
          required: true, 
          where: {
            qita,
            ...(lang ? { language: lang } : {}),
          },
        },
      ],
    });

    if (!dasturlar || dasturlar.length === 0) {
      throw new NotFoundException(`Dasturlar with qita '${qita}' not found`);
    }

    const result = dasturlar.map((d) => {
      const json = d.toJSON() as any;
      return {
        id: json.id,
        image: json.image,
        translations: json.translations,
        translation: json.translations?.[0] || null,
      };
    });

    return result;
  } catch (error) {
    console.error('findOneByQita error:', error);
    throw new InternalServerErrorException('Failed to get dasturlar by qita');
  }
}


  /** 🟣 Update */
  async update(id: number, data: Partial<CreateDasturDto>) {
    try {
      const dastur = await this.dasturModel.findByPk(id, {
        include: [{ model: DasturTranslation, as: 'translations' }],
      });

      if (!dastur) throw new NotFoundException(`ID ${id} topilmadi`);

      if (data.image) {
        await dastur.update({ image: this.getImageUrl(data.image) });
      }

      if (data.translations) {
        for (const tr of data.translations) {
          const existing = await this.translationModel.findOne({
            where: { dasturId: id, language: tr.language },
          });

          if (existing) {
            await existing.update(tr);
          } else {
            await this.translationModel.create({ ...tr, dasturId: id });
          }
        }
      }

      return this.findOne(id);
    } catch (e) {
      console.error('update error:', e);
      throw new InternalServerErrorException('Failed to update dastur');
    }
  }
  

  async remove(id: number): Promise<{ message: string }> {
    try {
      const dastur = await this.dasturModel.findByPk(id);
      if (!dastur) {
        throw new NotFoundException(`Dastur with ID ${id} not found`);
      }
      await this.translationModel.destroy({ where: { dasturId: id } });
      await dastur.destroy();
      return { message: `Dastur with ID ${id} deleted successfully` };
    } catch (error) {
      console.error('remove error:', error);
      throw new InternalServerErrorException('Failed to remove dastur');
    }
  }
  async debug(id: number) {
    const dastur = await this.dasturModel.findByPk(id);
    const translations = await this.translationModel.findAll({
      where: { dasturId: id },
    });

    return {
      dastur,
      translations,
      count: translations.length,
    };
  }
  async findAll(lang?: 'uz' | 'en' | 'ru'): Promise<any[]> {
    try {
      const dasturlar = await this.dasturModel.findAll({
        include: [{ model: DasturTranslation, as: 'translations' }],
      });
      return dasturlar.map((dastur) => {
        const dasturJSON = dastur.toJSON() as DasturAttributes;
        if (!lang) return dasturJSON;
        const translation = dasturJSON.translations?.find(
          (t: DasturTranslation) => t.language === lang,
        );
          return {
      ...dasturJSON ,
      dasturJSON,
    };
      });
    } catch (error) {
      console.error('findAll error:', error);
      throw new InternalServerErrorException('Failed to get dasturlar');
    }
  }
    /** 🟣 Save/attach image */
  async saveImage(id: number, filename: string) {
    const dasturMalumot = await this.dasturModel.findByPk(id);
    if (!dasturMalumot) throw new NotFoundException('Topilmadi');

    const fullUrl = this.getImageUrl(filename);
    dasturMalumot.image = fullUrl;
    await dasturMalumot.save();

    return {
      message: 'Rasm muvaffaqiyatli biriktirildi',
      path: fullUrl,
    };
  } 
}
