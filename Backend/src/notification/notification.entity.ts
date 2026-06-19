import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import Auditable from 'src/config/auditable';
import { NotificationUser } from 'src/notification-user/notification-user.entity';

@Entity()
export class Notification extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column({ default: false })
  isRecurring: boolean;

  @Column({ nullable: true })
  repeatInterval?: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastSentAt?: Date;

  @OneToMany(() => NotificationUser, (notificationUser) => notificationUser.notification)
  public notificationUsers: NotificationUser[];
}
