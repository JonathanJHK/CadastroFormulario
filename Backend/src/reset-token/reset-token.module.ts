import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ResetTokenController } from './reset-token.controller';
import { ResetTokenService } from './reset-token.service';
import { ResetToken } from './reset-token.entity';
import { MailModule } from 'src/mail/mail.module';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ResetToken]),
    forwardRef(() => UserModule),
    forwardRef(() => MailModule)
  ],
  controllers: [ResetTokenController],
  providers: [ResetTokenService]
})
export class PasswordResetModule {}
