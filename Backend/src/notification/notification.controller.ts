import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Request,
  UseGuards
} from '@nestjs/common';
import { ResponseMessage } from 'src/config/response-message.decorator';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';
import { NotificationService } from './notification.service';
import { Notification } from './notification.entity';
import { NotificationDto } from './dto/notification.dto';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  getAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('isRecurring') isRecurring?: string
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: Notification[];
  }> {
    // Parse boolean de forma segura
    let isRecurringBool: boolean | null = null;
    if (typeof isRecurring === 'string') {
      if (isRecurring.toLowerCase() === 'true') {
        isRecurringBool = true;
      } else if (isRecurring.toLowerCase() === 'false') {
        isRecurringBool = false;
      }
    }

    if (page && limit) {
      return this.notificationService.findAllPaginated(
        page,
        limit,
        isRecurringBool === null ? undefined : isRecurringBool
      );
    }
    return this.notificationService.getAllwithoutPaginated();
  }

  @Get('/by-user')
  @UseGuards(JwtAuthGuard)
  getAllbyUser(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: Notification[];
  }> {
    const userId = req.user.sub;
    if (!userId) {
      throw new BadRequestException('Usuário não autenticado');
    }

    if (page && limit) {
      return this.notificationService.findAllPaginatedByUser(
        page,
        limit,
        userId
      );
    }

    return this.notificationService.getAllWithoutPaginatedbyUser(userId);
  }

  @Get('/unread-count/by-user')
  @UseGuards(JwtAuthGuard)
  async countUnreadByUser(@Request() req: any): Promise<number> {
    const userId = req.user.sub;
    if (!userId) {
      throw new BadRequestException('Usuário não autenticado');
    }
    return this.notificationService.countUnreadByUser(userId);
  }

  @Post('/send-reminder')
  @UseGuards(JwtAuthGuard)
  async sendNotificationToUsersWithoutFireOccurrence(
    @Request() req: any
  ): Promise<string> {
    const userId = req.user.sub;
    if (!userId) {
      throw new BadRequestException('Usuário não autenticado');
    }
    return this.notificationService.sendReminderToCompaniesWithoutFireOccurrence();
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<Notification> {
    return this.notificationService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() NotificationDto: NotificationDto): Promise<Notification> {
    return this.notificationService.create(NotificationDto);
  }

  @Patch(':id/activate')
  @UseGuards(JwtAuthGuard)
  async updateActiveStatus(
    @Param('id') id: string,
    @Body('isActive') isActive: boolean
  ): Promise<Notification> {
    return this.notificationService.updateActiveStatus(id, isActive);
  }

  @Patch('/read')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Notificações lidas com sucesso!')
  markAllAsRead(@Request() req: any): Promise<Notification[]> {
    const userId = req.user.sub;
    return this.notificationService.markAllAsRead(userId);
  }

  @Patch('/:id/read')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Notificação lida com sucesso!')
  markAsRead(
    @Request() req: any,
    @Param('id') id: string
  ): Promise<Notification | null> {
    const userId = req.user.sub;
    return this.notificationService.markAsRead(id, userId);
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Notificação atualizada com sucesso!')
  update(
    @Param('id') id: string,
    @Body() notification: Notification
  ): Promise<Notification> {
    return this.notificationService.update(id, notification);
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.notificationService.delete(id);
  }
}
