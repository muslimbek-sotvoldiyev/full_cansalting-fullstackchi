// src/dastur/dastur.model.ts
import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
} from 'sequelize-typescript';
import { DasturTranslation } from './dastur-translation.model';

interface DasturAttributes {
  id?: number;
  image?: string;
}

interface DasturCreationAttributes extends Omit<DasturAttributes, 'id'> {}

@Table({ 
  tableName: 'dasturlar',
  timestamps: true,
})
export class Dastur extends Model<DasturAttributes, DasturCreationAttributes> {
  @Column({
    type: DataType.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare image?: string;

  @HasMany(() => DasturTranslation, {
    foreignKey: 'dasturId',
    as: 'translations',
    onDelete: 'CASCADE',
  })
  translations?: DasturTranslation[];
}