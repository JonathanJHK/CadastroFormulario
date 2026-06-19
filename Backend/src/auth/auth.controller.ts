import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ResponseMessage } from '../config/response-message.decorator';
import { MailService } from '../mail/mail.service';
import { AuthDto } from 'src/types/auth';
import { UserRegisterDto } from 'src/types/user';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly mailService: MailService
  ) {}

  @Post('/login')
  @ResponseMessage('Login realizado com sucesso!')
  login(@Body() auth: AuthDto): Promise<{ token: string }> {
    return this.authService.login(auth);
  }

  @Post('/register')
  @ResponseMessage('Conta cadastrada com sucesso!')
  register(@Body() user: UserRegisterDto): Promise<{ token: string }> {
    return this.authService.register(user);
  }

  @Post('/refresh-token')
  @ResponseMessage('Token renovado com sucesso!')
  refreshToken(@Body() refreshTokenDto: { refreshToken: string }) {
    return this.authService.refreshToken(refreshTokenDto);
  }
}
