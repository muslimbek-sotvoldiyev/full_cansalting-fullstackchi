import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany } from 'sequelize-typescript';
import { Dastur } from 'src/dastur/dastur.model';
import { DasturMalumotlariTranslation } from './dastur-malumotlari-translation.model';

@Table({ tableName: 'dastur_malumotlari' })
export class DasturMalumotlari extends Model<DasturMalumotlari> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @ForeignKey(() => Dastur)
  @Column({ type: DataType.INTEGER })
  dasturId: number;

  @BelongsTo(() => Dastur)
  dastur: Dastur;
  
  
  @Column({ type: DataType.STRING, allowNull: true })
  image?: string;


  @HasMany(() => DasturMalumotlariTranslation)
  translations: DasturMalumotlariTranslation[];
}
