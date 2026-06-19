import { Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export default abstract class Auditable {
  @Column()
  @CreateDateColumn()
  createdAt: Date;

  @Column()
  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;
}
