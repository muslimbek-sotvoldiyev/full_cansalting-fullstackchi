import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Post } from './post.model';
import { PostTranslation } from './post-translation.model';
import { CreatePostDto, TranslationDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post) private postModel: typeof Post,
    @InjectModel(PostTranslation) private transModel: typeof PostTranslation,
  ) {}

  /** 🔗 Build full URL for image */
  private getImageUrl(filename: string | undefined) {
    if (!filename) return undefined;

    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

    if (filename.startsWith('http') || filename.startsWith('/uploads')) {
      return filename;
    }

    return `${baseUrl}/uploads/posts/${filename}`;
  }

  /** 🟢 Create post + translations */
  async create(dto: CreatePostDto) {
    try {
      const post = await this.postModel.create({
        image: this.getImageUrl(dto.image),
        userImage: this.getImageUrl(dto.userImage),
        name: dto.name,
      } as any);

      const translations = dto.translations.map((t: TranslationDto) => ({
        postId: post.id,
        lang: t.lang,
        title: t.title,
        desc: t.desc,
        rank: t.rank,
        createDay: t.createDay,
      }));

      await this.transModel.bulkCreate(translations as any);

      return this.findOneWithAllTranslations(post.id);
    } catch (error) {
      console.error('Create post error:', error);
      throw new InternalServerErrorException('Post yaratishda xatolik yuz berdi');
    }
  }

  async findAll(lang?: 'uz' | 'ru' | 'en') {
  const posts = await this.postModel.findAll({
    include: [
      {
        model: PostTranslation,
        as: 'translations',
        where: lang ? { lang } : undefined,
        required: lang ? true : false, // translation bo‘lmasa ham post qaytsin
      },
    ],
    order: [['id', 'DESC']],
  });

  return posts.map((p) => {
    let tr;
    if (lang) {
      // translation bo‘lsa olamiz, bo‘lmasa null
      tr = p.translations?.[0] ?? null;
    } else {
      // barcha translationlarni olamiz
      tr = p.translations ?? [];
    }

    return {
      ...p.toJSON(), 
    };
  });
}

  /** 🟣 Get one post with all translations */
  async findOneWithAllTranslations(id: number) {
    const post = await this.postModel.findByPk(id, {
      include: [{ model: PostTranslation, as: 'translations' }],
    });

    if (!post) throw new NotFoundException('Post topilmadi');

    return {
      ...post.toJSON(),
    };
  }

 

  async findOneByLanguage(id: number, lang: 'uz' | 'ru' | 'en') {
  const post = await this.postModel.findByPk(id, {
    include: [
      {
        model: PostTranslation,
        as: 'translations',
        where: { lang },
        required: false, // <-- true dan false qiling, shunda post bo'lsa ham translation bo'lmasa qaytadi
      },
    ],
  });

  if (!post) throw new NotFoundException('Post topilmadi');

  const tr = post.translations?.[0]; // xavfsiz tekshiruv

  return {
    ...post.toJSON(), 
  };
}


  /** 🟣 Save/attach image */
  async savePostImage(postId: number, filename: string, field: 'image' | 'userImage') {
    const post = await this.postModel.findByPk(postId);
    if (!post) throw new NotFoundException('Post topilmadi');

    const fullUrl = this.getImageUrl(filename);
    post[field] = fullUrl;
    await post.save();

    return {
      message: 'Rasm muvaffaqiyatli biriktirildi',
      path: fullUrl,
    };
  }

  /** 🟠 Update post + translations */
  async update(id: number, data: Partial<UpdatePostDto>) {
    const post = await this.postModel.findByPk(id, {
      include: [{ model: PostTranslation, as: 'translations' }],
    });

    if (!post) throw new NotFoundException('Post topilmadi');

    if (data.image) post.image = this.getImageUrl(data.image);
    if (data.userImage) post.userImage = this.getImageUrl(data.userImage);
    if (data.name) post.name = data.name;

    await post.save();

    if (data.translations?.length) {
      for (const tr of data.translations) {
        const existing = await this.transModel.findOne({
          where: { postId: id, lang: tr.lang },
        });

        if (existing) await existing.update({ ...tr });
        else await this.transModel.create({ ...tr, postId: id } as any);
      }
    }

    return this.findOneWithAllTranslations(id);
  }

  /** 🔴 Delete post + translations */
  async remove(id: number) {
    const post = await this.postModel.findByPk(id);
    if (!post) throw new NotFoundException('Post topilmadi');

    await this.transModel.destroy({ where: { postId: id } });
    await post.destroy();

    return { deleted: true };
  }
}
