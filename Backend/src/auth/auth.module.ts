import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from 'src/user/user.module';
import { AuthToken } from './auth-token.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    forwardRef(() => UserModule),
    forwardRef(() => MailModule),
    TypeOrmModule.forFeature([AuthToken])
  ],
  controllers: [AuthController],
  providers: [AuthService]
})
export class AuthModule {}
