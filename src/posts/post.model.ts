// import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
// import { PostTranslation } from './post-translation.model';

// @Table({ tableName: 'posts' })
// export class Post extends Model<Post> { 

//   @Column({ type: DataType.STRING, allowNull: true })
//   image?: string;

//   @Column({ type: DataType.STRING, allowNull: true })
//   userImage?: string;

//   @Column({ type: DataType.STRING })
//   name: string;

//   @HasMany(() => PostTranslation, { as: 'translations' })
//   translations: PostTranslation[];
// }

import { Column, Model, Table, HasMany, DataType } from 'sequelize-typescript';
import { PostTranslation } from './post-translation.model';

@Table({ tableName: 'posts', timestamps: true })
export class Post extends Model {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  image?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  userImage?: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  name?: string;

  @HasMany(() => PostTranslation, { onDelete: 'CASCADE' })
  translations!: PostTranslation[];
}
