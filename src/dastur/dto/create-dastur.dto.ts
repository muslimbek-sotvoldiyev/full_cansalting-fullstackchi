import { IsString, IsNotEmpty, IsArray, ArrayMinSize, ValidateNested, IsIn, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class TranslationDto {
  @ApiProperty({ enum: ['uz','en','ru'], description: 'Tarjima tili' })
  @IsIn(['uz','en','ru'])
  language!: 'uz' | 'en' | 'ru';

  @ApiProperty({ description: 'Nomining tarjimasi' })
  @IsString()
  @IsNotEmpty()
  nomi!: string;

  @ApiProperty({ description: 'Davomiyligi (oy/yil)' })
  @IsString()
  @IsNotEmpty()
  davomiyligi!: string;

  @ApiProperty({ description: 'Level' })
  @IsString()
  @IsNotEmpty()
  level!: string;

  @ApiProperty({ description: 'Davlat nomi' })
  @IsString()
  @IsNotEmpty()
  davlat!: string;

  @ApiProperty({ description: 'Daraja' })
  @IsString()
  @IsNotEmpty()
  daraja!: string;

  @ApiProperty({ description: 'Yo‘nalishi' })
  @IsString()
  @IsNotEmpty()
  yonalishi!: string;

    @ApiProperty({ example: 'asia', description: 'Qit’a nomi (masalan, asia, europe...)' })
  @IsString()
  @IsNotEmpty()
  qita!: string;

  @ApiProperty({ example: 'nimadir', description: 'dastur uchun tarif' })
  @IsString()
  @IsNotEmpty()
  desc!: string;

  @ApiProperty({ example: '5000$', description: 'dastur narxi' })
  @IsString()
  @IsNotEmpty()
  price!: string;
}

export class CreateDasturDto {


  @ApiProperty({ example: 'image.jpg', description: 'Yuklangan rasm fayl nomi', required: false })
  @IsString()
  @IsOptional()
  image?: string; // Fayl nomi, masalan: image.jpg

  @ApiProperty({ type: [TranslationDto], description: 'Dastur tarjimalari' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TranslationDto)
  translations!: TranslationDto[];
}
