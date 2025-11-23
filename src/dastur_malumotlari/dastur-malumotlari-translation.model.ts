import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { DasturMalumotlari } from './dastur-malumotlari.model';

@Table({ tableName: 'dastur_malumotlari_translations' })
export class DasturMalumotlariTranslation extends Model<DasturMalumotlariTranslation> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @ForeignKey(() => DasturMalumotlari)
  @Column({ type: DataType.INTEGER })
  dasturMalumotlariId: number;

  @BelongsTo(() => DasturMalumotlari)
  dasturMalumotlari: DasturMalumotlari;

  @Column({ type: DataType.STRING })
  lang: string;

  @Column({ type: DataType.STRING })
  title: string;

  @Column({ type: DataType.TEXT('long') })
  description: string;

  @Column({ type: DataType.TEXT('long') })
  offers: string;

  @Column({ type: DataType.TEXT('long') })
  help: string;
}
