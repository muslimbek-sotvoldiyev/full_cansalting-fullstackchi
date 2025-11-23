// src/dastur/dastur-translation.model.ts
import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Dastur } from './dastur.model';

interface DasturTranslationAttributes {
  id?: number;
  dasturId: number;
  language: 'uz' | 'en' | 'ru';
  nomi: string;
  davomiyligi: string;
  level: string;
  davlat: string;
  daraja: string;
  yonalishi: string;
  qita: string;
  desc: string;
}

interface DasturTranslationCreationAttributes
  extends Omit<DasturTranslationAttributes, 'id'> {}

@Table({ tableName: 'dastur_translations' })
export class DasturTranslation extends Model<
  DasturTranslationAttributes,
  DasturTranslationCreationAttributes
> {
  @Column({
    type: DataType.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare qita: string;

  @Column({
    type: DataType.TEXT('long'),
    allowNull: false,
  })
  declare desc: string;

  @ForeignKey(() => Dastur)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  declare dasturId: number;

  @Column({
    type: DataType.ENUM('uz', 'en', 'ru'),
    allowNull: false,
  })
  declare language: 'uz' | 'en' | 'ru';

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare nomi: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare davomiyligi: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare level: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare davlat: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare daraja: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare yonalishi: string;

  @Column({
  type: DataType.STRING,
  allowNull: false,
  })
  declare price: string;

  @BelongsTo(() => Dastur, {
    foreignKey: 'dasturId',
    as: 'dastur',
  })
  dastur: Dastur;
}
