import { 
  IsNotEmpty, 
  IsString, 
  IsArray, 
  ArrayMinSize, 
  IsIn, 
  IsOptional, 
  IsInt,
  Min
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TranslationDto {
  @ApiProperty({ enum: ['uz', 'ru', 'en'], description: 'Tarjima tili' })
  @IsIn(['uz', 'ru', 'en'])
  lang!: 'uz' | 'ru' | 'en';

  @ApiProperty({ description: 'Sarlavha' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Izoh (ixtiyoriy)', required: false })
  @IsString()
  @IsOptional()
  desc?: string;

  @ApiProperty({ description: 'Rank', example: 3 })
  @IsInt()
  @Min(0)
  rank!: number;

  @ApiProperty({ description: 'Post yaratish sanasi (YYYY-MM-DD)', required: false })
  @IsString()
  @IsOptional()
  createDay?: string;
}

export class CreatePostDto { 

  @ApiProperty({ type: [TranslationDto], description: 'Tarjimalar massivini yuboring' })
  @IsArray()
  @ArrayMinSize(1)
  translations!: TranslationDto[];

  @ApiProperty({ example: 'image.jpg', description: 'Yuklangan rasm fayl nomi', required: false })
  @IsString()
  @IsOptional()
  image?: string;

  @ApiProperty({ example: 'user.jpg', description: 'Blogga tegishli odam rasmi', required: false })
  @IsString()
  @IsOptional()
  userImage?: string;

  @ApiProperty({ example: 'Azizbek Abdurahimov', description: 'Blogga tegishli odam ismi', required: false })
  @IsString()
  @IsOptional()
  name?: string;

}
