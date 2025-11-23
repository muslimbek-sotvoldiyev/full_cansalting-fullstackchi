import { PartialType } from '@nestjs/mapped-types';
import { CreateGallareyaDto } from './create-gallareya.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateGallareyaDto extends PartialType(CreateGallareyaDto) {
  // Agar kerak bo'lsa qo'shimcha propertylar
}
