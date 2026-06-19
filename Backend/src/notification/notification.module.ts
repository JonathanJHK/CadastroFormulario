import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationService } from './notification.service';
import { NotificationController } from './notification.controller';
import { JwtModule } from '@nestjs/jwt';
import { Notification } from './notification.entity';
import { NotificationUser } from 'src/notification-user/notification-user.entity';
import { UserModule } from 'src/user/user.module';
import { MailModule } from 'src/mail/mail.module';
import { User } from 'src/user/user.entity';
import { FireOccurrenceModule } from 'src/fire-occurrence/fire-occurrence.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    TypeOrmModule.forFeature([NotificationUser]),
    TypeOrmModule.forFeature([User]),
    forwardRef(() => UserModule),
    forwardRef(() => MailModule),
    forwardRef(() => FireOccurrenceModule),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [NotificationController],
  providers: [NotificationService]
})
export class NotificationModule {}
