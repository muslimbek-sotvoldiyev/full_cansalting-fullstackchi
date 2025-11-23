import { PartialType } from '@nestjs/swagger';
import { CreateDasturMalumotlariDto } from './create-dastur_malumotlari.dto';

export class UpdateDasturMalumotlariDto extends PartialType(CreateDasturMalumotlariDto) {}
