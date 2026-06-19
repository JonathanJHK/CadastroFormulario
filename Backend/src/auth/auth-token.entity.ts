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
export class AuthToken extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { cascade: true })
  @JoinColumn()
  user: User;

  @Column()
  token: string;

  @Column({ nullable: true })
  refreshToken: string;

  @Column({ default: true })
  isActive: boolean;

  @Column()
  expiresAt: Date;

  @Column({ nullable: true })
  refreshExpiresAt: Date;

  constructor(
    user: User,
    token: string,
    refreshToken: string,
    isActive: boolean,
    expiresAt: Date,
    refreshExpiresAt: Date
  ) {
    super();
    this.user = user;
    this.token = token;
    this.refreshToken = refreshToken;
    this.isActive = isActive;
    this.expiresAt = expiresAt;
    this.refreshExpiresAt = refreshExpiresAt;
  }
}
