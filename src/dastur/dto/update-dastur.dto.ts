import { PartialType } from '@nestjs/mapped-types';
import { CreateDasturDto } from './create-dastur.dto';

export class UpdateDasturDto extends PartialType(CreateDasturDto) {}
