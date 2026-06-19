import { Body, Controller, Post } from '@nestjs/common';
import { ResetTokenService } from './reset-token.service';
import { ResetToken } from './reset-token.entity';
import { ResponseMessage } from 'src/config/response-message.decorator';

@Controller('reset-token')
export class ResetTokenController {
  constructor(private readonly resetTokenService: ResetTokenService) {}

  @Post('request')
  request(@Body('email') email: string): Promise<string> {
    return this.resetTokenService.request(email);
  }

  @Post('validate')
  validate(
    @Body('userId') userId: string,
    @Body('token') token: string
  ): Promise<ResetToken> {
    return this.resetTokenService.validate(userId, token);
  }

  @Post('reset-password')
  @ResponseMessage('Senha alterada com sucesso!')
  reset(@Body('userId') userId: string, @Body('password') password: string) {
    return this.resetTokenService.reset(userId, password);
  }
}
