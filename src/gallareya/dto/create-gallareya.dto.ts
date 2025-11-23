import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGallareyaDto {
  @ApiProperty({ example: 'Abdulloh Aziz', description: 'Ism va familiyasi' })
  @IsString()
  ism_familya: string;

  @ApiProperty({ example: 'AQSh', description: 'Qaysi davlatga visa yutgani' })
  @IsString()
  qaysi_davlatga_visa_yutgani: string;

  @ApiProperty({ example: 'Harvard University', description: 'Universitet nomi' })
  @IsString()
  univer_nomi: string;

  @ApiProperty({ example: 'Full scholarship', description: 'Yutgan granti turi' })
  @IsString()
  yutgan_granti: string;

  @ApiProperty({ example: 'Computer Science', description: 'Yo‘nalishi' })
  @IsString()
  qaysi_yonalishga_yutgani: string;

  @ApiProperty({ example: 'Bachelor', description: 'Leveli' })
  @IsString()
  leveli: string;

  @ApiProperty({ example: 'image.jpg', description: 'Yuklangan rasm fayl nomi', required: false })
  @IsString()
  @IsOptional()
  image?: string; // Fayl nomi, masalan: image.jpg
}
