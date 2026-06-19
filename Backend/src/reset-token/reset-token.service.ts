import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ResetToken } from './reset-token.entity';
import { UserService } from 'src/user/user.service';
import { MailService } from 'src/mail/mail.service';
import { User } from 'src/user/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ResetTokenService {
  constructor(
    @InjectRepository(ResetToken)
    private passwordResetRepository: Repository<ResetToken>,
    @Inject(UserService)
    private userService: UserService,
    @Inject(MailService)
    private mailService: MailService
  ) {}

  async request(email: string): Promise<string> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      return '';
    }
    const resetCode = this.generateResetCode();

    const resetToken = await this.passwordResetRepository.findOne({
      where: { user: { id: user.id } }
    });
    let response;

    if (resetToken) {
      resetToken.token = resetCode;
      resetToken.used = false;
      resetToken.expiresAt = new Date(Date.now() + 60 * 60 * 1000);
      response = await this.passwordResetRepository.save(resetToken);
    } else {
      const newResetToken = new ResetToken(user, resetCode);
      response = await this.passwordResetRepository.save(newResetToken);
    }

    if (!response) {
      throw new InternalServerErrorException(
        'Ocorreu um erro ao criar o código de redefinição'
      );
    }

    await this.mailService.sendResetCode(email, response.token);
    return user.id;
  }

  async validate(userId: string, token: string): Promise<ResetToken> {
    const passwordReset = await this.passwordResetRepository.findOne({
      where: { user: { id: userId }, token }
    });

    if (!passwordReset) {
      throw new NotFoundException('Código de redefinição inválido');
    }

    if (passwordReset.isExpired()) {
      throw new NotFoundException('Código de redefinição expirado');
    }

    if (passwordReset.used) {
      throw new NotFoundException('Código de redefinição já utilizado');
    }

    passwordReset.used = true;
    passwordReset.userId = userId;
    await this.passwordResetRepository.save(passwordReset);

    return passwordReset;
  }

  async reset(userId: string, password: string): Promise<User> {
    const user = await this.userService.getById(userId);

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const hashedPassword: string = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    await this.userService.update(userId, user);

    return user;
  }

  private generateResetCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
