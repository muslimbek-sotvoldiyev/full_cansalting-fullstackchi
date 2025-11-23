import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateDasturMalumotlariDto {
  @ApiProperty({ example: 1, description: 'Dastur ID' })
  dasturId: number;


  @ApiProperty({ example: 'image.jpg', description: 'Yuklangan rasm fayl nomi', required: false })
  @IsString()
  @IsOptional()
  image?: string; // Fayl nomi, masalan: image.jpg


  @ApiProperty({
    example: [
      { lang: 'uz', title: 'Sarlavha', description: 'Tavsif', offers: 'Takliflar', help: 'Yordam' }
    ],
    description: 'Tarjimalar ro‘yxati'
  })
  translations: {
    lang: string;
    title: string;
    description: string;
    offers: string;
    help: string;
  }[];
}
