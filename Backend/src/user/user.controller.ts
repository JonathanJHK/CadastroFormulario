import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  UnauthorizedException,
  UseGuards
} from '@nestjs/common';
import { UserService } from './user.service';
import { ApprovalStatus, User, UserRole } from './user.entity';
import { JwtAuthGuard } from '../config/jwt-auth.guard';
import { ResponseMessage } from 'src/config/response-message.decorator';
import { RegisterUserDto } from 'src/types/user';
import { ChangePasswordDto } from 'src/types/change-password.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  getAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    if (page && limit) {
      return this.userService.findAllPaginated(page, limit);
    }
    return this.userService.getAll();
  }

  @Get('status/:status')
  @UseGuards(JwtAuthGuard)
  getMemberByStatus(
    @Param('status') status: ApprovalStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    return this.userService.findStatusMemberPaginated(status, page, limit);
  }

  @Get('companies')
  async getCompanies(): Promise<string[]> {
    return this.userService.getAllCompany();
  }

  @Get('/check-username')
  async checkUsername(
    @Query('username') username: string
  ): Promise<{ exists: boolean }> {
    const exists = await this.userService.usernameExists(username);
    return { exists };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getlLoggedUserInfo(@Request() req: any): Promise<User> {
    const userId = req.user.sub;
    return this.userService.getlLoggedUserInfo(userId);
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<User> {
    return this.userService.getById(id);
  }

  @Post('register')
  register(@Body() registerDto: RegisterUserDto): Promise<User> {
    const user = new User(
      registerDto.username,
      registerDto.name,
      registerDto.phone,
      registerDto.email,
      registerDto.password,
      registerDto.company,
      UserRole.MEMBER
    );
    return this.userService.create(user);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Request() req: any, @Body() user: User): Promise<User> {
    const role = req.user.role;
    if (role !== 'admin') {
      throw new UnauthorizedException(
        'Apenas administradores podem criar usuários'
      );
    }
    return this.userService.create(user);
  }

  @Put('change-password')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Senha alterada com sucesso!')
  async changePassword(
    @Request() req: any,
    @Body() dto: ChangePasswordDto
  ): Promise<void> {
    const userId = req.user.sub;
    return this.userService.changePassword(
      userId,
      dto.currentPassword,
      dto.newPassword,
      dto.confirmPassword
    );
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Usuário atualizado com sucesso!')
  update(@Param('id') id: string, @Body() chat: User): Promise<User> {
    return this.userService.update(id, chat);
  }

  @Put('/:id/approval')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Status de aprovação atualizado com sucesso!')
  approveUser(
    @Param('id') id: string,
    @Body() body: { approved: boolean }
  ): Promise<User> {
    return this.userService.setApproval(id, body.approved);
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.userService.delete(id);
  }
}
