import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'gallareya' })
export class Gallareya extends Model<Gallareya> {
  @Column({ type: DataType.STRING, allowNull: false })
  ism_familya: string;

  @Column({ type: DataType.STRING, allowNull: false })
  qaysi_davlatga_visa_yutgani: string;

  @Column({ type: DataType.STRING, allowNull: false })
  univer_nomi: string;

  @Column({ type: DataType.STRING, allowNull: false })
  yutgan_granti: string;

  @Column({ type: DataType.STRING, allowNull: false })
  qaysi_yonalishga_yutgani: string;

  @Column({ type: DataType.STRING, allowNull: false })
  leveli: string;

  @Column({ type: DataType.STRING, allowNull: true })
  image?: string;

}
