import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Post } from './post.model';

@Table({ tableName: 'post_translations' })
export class PostTranslation extends Model<PostTranslation> {
  @ForeignKey(() => Post)
  @Column
  postId: number;

  @Column({ type: DataType.STRING })
  lang: string;

  @Column({ type: DataType.STRING })
  title: string;

  @Column({ type: DataType.TEXT('long') })
  desc: string;
  
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  rank: number;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  createDay: string;


  @BelongsTo(() => Post)
  post: Post;
}
