import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import Auditable from 'src/config/auditable';
import { User } from 'src/user/user.entity';
import { Notification } from 'src/notification/notification.entity';

@Entity()
export class NotificationUser extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  notificationId: string;

  @Column()
  userId: string;

  @Column({ default: false })
  isRead: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastSentAt?: Date;

  @ManyToOne(
    () => Notification,
    (notification) => notification.notificationUsers
  )
  public notification: Notification;

  @ManyToOne(() => User, (user) => user.notificationUsers)
  public user: User;
}
