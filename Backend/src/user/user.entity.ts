import Auditable from '../config/auditable';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { NotificationUser } from 'src/notification-user/notification-user.entity';

export enum UserRole {
  ADMIN = 'admin',
  MEMBER = 'member'
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

@Entity('user')
export class User extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100, unique: true })
  username: string;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;
  @Column({ nullable: true })
  company: string;

  @Column({ nullable: true })
  lastLogin: Date;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.MEMBER })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING
  })
  status: ApprovalStatus;

  @OneToMany(
    () => NotificationUser,
    (notificationUser) => notificationUser.user
  )
  public notificationUsers: NotificationUser[];

  constructor(
    username: string,
    name: string,
    phone: string,
    email: string,
    password: string,
    company: string,
    role: UserRole
  ) {
    super();
    this.username = username;
    this.name = name;
    this.phone = phone;
    this.email = email;
    this.password = password;
    this.role = role;
    this.lastLogin = new Date();
    this.company = company;
    this.status = ApprovalStatus.PENDING;
  }
}
