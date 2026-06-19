import {
  forwardRef,
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AuthModule } from 'src/auth/auth.module';
import { AuthMiddleware } from '../middleware/auth.middleware';
import { JwtModule } from '@nestjs/jwt';
import { PasswordResetModule } from 'src/reset-token/reset-token.module';
import { Notification } from 'src/notification/notification.entity';
import { NotificationUser } from 'src/notification-user/notification-user.entity';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    TypeOrmModule.forFeature([Notification]),
    TypeOrmModule.forFeature([NotificationUser]),
    forwardRef(() => AuthModule),
    forwardRef(() => PasswordResetModule),
    forwardRef(() => MailModule),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: 'users/:id', method: RequestMethod.PUT });
  }
}
