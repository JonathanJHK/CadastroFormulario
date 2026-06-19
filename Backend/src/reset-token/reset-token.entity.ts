import Auditable from '../config/auditable';
import { User } from 'src/user/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn
} from 'typeorm';

@Entity()
export class ResetToken extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { cascade: true })
  @JoinColumn()
  user: User;

  userId: string;

  @Column({ length: 6 })
  token: string;

  @Column({ default: false })
  used: boolean;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt: Date;

  isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  constructor(
    user: User,
    token: string,
    expiresAt: Date = new Date(Date.now() + 60 * 60 * 1000)
  ) {
    super();
    this.user = user;
    this.token = token;
    this.expiresAt = expiresAt;
  }
}
