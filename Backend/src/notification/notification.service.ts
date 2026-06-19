import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  OnModuleInit
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MailService } from 'src/mail/mail.service';
import { NotificationUser } from 'src/notification-user/notification-user.entity';
import { UserService } from 'src/user/user.service';
import { IsNull, Repository } from 'typeorm';
import { NotificationDto } from './dto/notification.dto';
import { Notification } from './notification.entity';
import { CronJob } from 'cron';
import { SchedulerRegistry } from '@nestjs/schedule';
import { convertIntervalToCron } from 'src/utils/parse-interval';
import { FireOccurrenceService } from 'src/fire-occurrence/fire-occurrence.service';
import { ApprovalStatus, User, UserRole } from 'src/user/user.entity';

@Injectable()
export class NotificationService implements OnModuleInit {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @InjectRepository(NotificationUser)
    private notificationUserRepository: Repository<NotificationUser>,
    @Inject(UserService)
    private userService: UserService,
    @Inject(FireOccurrenceService)
    private fireOccurrenceService: FireOccurrenceService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(MailService)
    private mailService: MailService,
    private schedulerRegistry: SchedulerRegistry
  ) {}

  async onModuleInit() {
    // Ao iniciar a aplicação, agendar novamente as notificações recorrentes
    const recurringNotifications = await this.notificationRepository.find({
      where: { isRecurring: true }
    });

    for (const notification of recurringNotifications) {
      this.scheduleRecurringNotification(notification);
    }
  }

  async create(notificationDto: NotificationDto): Promise<Notification> {
    const isRecurring = !!notificationDto.repeatInterval;
    const notification = await this.notificationRepository.save({
      ...notificationDto,
      isRecurring
    });

    if (!notification) {
      throw new InternalServerErrorException('Erro ao criar a notificação');
    }

    if (isRecurring) {
      this.scheduleRecurringNotification(notification);
    } else {
      await this.sendNotificationToUsers(notification, notificationDto.usersId);
    }

    return notification;
  }

  /**
   * Agenda a notificação recorrente com base no intervalo informado.
   * A notificação somente será enviada se a notificação estiver ativa.
   * Caso a notificação seja desativada, o job de agendamento será removido.
   * @param notification Notificação a ser agendada
   */
  private scheduleRecurringNotification(notification: Notification) {
    if (!notification.repeatInterval || notification.isActive === false) return;

    const cronExpression = convertIntervalToCron(notification.repeatInterval);
    const jobName = `notification-${notification.id}`;
    const job = new CronJob(cronExpression, async () => {
      // Verificar se a notificação ainda existe e está ativa
      const notification_updated = await this.notificationRepository.findOne({
        where: { id: notification.id }
      });

      if (!notification_updated) {
        // Caso a notificação tenha sido removida, remover o job de agendamento
        this.schedulerRegistry.deleteCronJob(jobName);
        return;
      }

      if (!notification_updated?.isActive) {
        // Caso a notificação tenha sido desativada, remover o job de agendamento
        this.schedulerRegistry.deleteCronJob(jobName);
        return;
      }

      // Enviar a notificação novamente
      await this.sendNotificationToUsers(notification_updated);
    });

    // Remover o job de agendamento anterior, caso exista
    if (this.schedulerRegistry.doesExist('cron', jobName)) {
      this.schedulerRegistry.deleteCronJob(jobName);
    }

    // Adicionar o novo job de agendamento
    this.schedulerRegistry.addCronJob(jobName, job);
    job.start();
  }

  /**
   * Envia a notificação para os usuários informados.
   * Se nenhum usuário for informado, todos os usuários cadastrados recebem a notificação.
   * @param notification Notificação a ser enviada
   * @param usersId IDs dos usuários que devem receber a notificação
   */
  private async sendNotificationToUsers(
    notification: Notification,
    usersId?: string[]
  ) {
    const now = new Date();

    if (!usersId || usersId.length === 0) {
      // Se nenhum usuário for informado, buscar os usuários relacionados à notificação
      const existingRelations = await this.notificationUserRepository.find({
        where: { notificationId: notification.id }
      });

      if (existingRelations.length) {
        // Caso existam relações, extrair os IDs de usuários
        usersId = existingRelations.map((nu) => nu.userId);
      } else {
        // Caso não existam relações, buscar todos os usuários cadastrados
        const allUsers = await this.userService.getAllMemberApproval();
        usersId = allUsers.map((user) => user.id);
      }
    }

    // Enviar a notificação para cada usuário
    for (const userId of usersId) {
      // Verificar se a relação entre o usuário e a notificação já existe
      const exists = await this.notificationUserRepository.findOne({
        where: { userId, notificationId: notification.id }
      });

      // Buscar o usuário
      const user = await this.userService.getById(userId);
      if (user?.email) {
        // Enviar a notificação por e-mail
        await this.mailService.sendNotification(
          user.email,
          notification.title,
          notification.description
        );

        if (!exists) {
          // Caso não exista, criar a relação
          await this.notificationUserRepository.save({
            userId,
            notificationId: notification.id,
            lastSentAt: now
          });
        } else {
          exists.lastSentAt = now;
          await this.notificationUserRepository.save(exists);
        }
      }
    }
  }

  async resendNotification(
    id: string,
    cooldownMinutes: number = 30
  ): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id, deletedAt: IsNull() },
      relations: {
        notificationUsers: true
      }
    });
    const now = new Date();

    if (!notification) {
      throw new NotFoundException('Notificação não encontrada');
    }

    if (!notification.isActive) {
      throw new BadRequestException('A notificação não está ativa');
    }

    for (const notificationUser of notification.notificationUsers) {
      if (
        notificationUser.lastSentAt &&
        now.getTime() - notificationUser.lastSentAt.getTime() <
          cooldownMinutes * 60 * 1000
      ) {
        throw new BadRequestException(
          'A notificação ainda está sendo enviada. Aguarde alguns minutos antes de enviar outra.'
        );
      }
    }

    await this.sendNotificationToUsers(
      notification,
      notification.notificationUsers.map((item) => item.userId)
    );

    return notification;
  }

  async sendReminderToCompaniesWithoutFireOccurrence(): Promise<string> {
    const companies =
      await this.fireOccurrenceService.getCompaniesWithoutFireInCurrentMonth();

    const now = new Date();
    let array_emails: string[] = [];

    if (companies && companies.length > 0) {
      const new_notification = await this.notificationRepository.save({
        title: `Lembrete - Reflore: Envio do Formulário de Ocorrência de Incêndio`,
        description: ``,
        isRecurring: false,
        isActive: false
      });

      for (const company of companies) {
        const users = await this.userRepository.find({
          where: {
            company,
            status: ApprovalStatus.APPROVED,
            role: UserRole.MEMBER
          }
        });

        array_emails = array_emails.concat(users.map((user) => user.email));

        users.forEach((user) => {
          if (user?.email) {
            this.notificationUserRepository.save({
              userId: user.id,
              notificationId: new_notification.id,
              isRead: true,
              lastSentAt: now
            });
          }
        });
      }
    } else {
      return 'Nenhuma empresa sem ocorrência';
    }

    // Enviar a notificação por e-mail
    this.mailService.sendReminderToCompanyWithoutFireOccurrence(array_emails);

    return 'Notificação enviada com sucesso';
  }

  async updateActiveStatus(
    id: string,
    isActive: boolean
  ): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({
      where: { id }
    });

    if (!notification) {
      throw new NotFoundException('Notificação não encontrada');
    }

    notification.isActive = isActive;
    await this.notificationRepository.save(notification);

    const jobName = `notification-${notification.id}`;

    if (isActive) {
      this.scheduleRecurringNotification(notification);
    } else {
      if (this.schedulerRegistry.doesExist('cron', jobName)) {
        this.schedulerRegistry.deleteCronJob(jobName);
      }
    }

    return notification;
  }

  async getAll(): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { deletedAt: IsNull() },
      relations: {
        notificationUsers: true
      }
    });
  }

  async getAllwithoutPaginated(isRecurring?: boolean): Promise<{
    total: number;
    page: number;
    limit: number;
    data: Notification[];
  }> {
    if (isRecurring !== undefined && isRecurring !== null) {
      const [notifications, total] =
        await this.notificationRepository.findAndCount({
          where: { isRecurring, deletedAt: IsNull() },
          relations: ['notificationUsers']
        });
      return {
        total,
        page: 1,
        limit: notifications.length,
        data: notifications
      };
    } else {
      const [notifications, total] =
        await this.notificationRepository.findAndCount({
          where: { deletedAt: IsNull() },
          relations: ['notificationUsers']
        });
      return {
        total,
        page: 1,
        limit: notifications.length,
        data: notifications
      };
    }
  }

  async findAllPaginated(
    page: number,
    limit: number,
    isRecurring?: boolean
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: Notification[];
  }> {
    if (isRecurring !== undefined && isRecurring !== null) {
      const [notifications, total] =
        await this.notificationRepository.findAndCount({
          take: limit,
          skip: (page - 1) * limit,
          order: { updatedAt: 'DESC' },
          where: { isRecurring },
          relations: ['notificationUsers']
        });
      return { total, page, limit, data: notifications };
    } else {
      const [notifications, total] =
        await this.notificationRepository.findAndCount({
          take: limit,
          skip: (page - 1) * limit,
          order: { updatedAt: 'DESC' },
          relations: ['notificationUsers']
        });
      return { total, page, limit, data: notifications };
    }
  }

  async getById(id: string): Promise<Notification> {
    const response = await this.notificationRepository.findOne({
      where: { id },
      relations: {
        notificationUsers: {
          user: true
        }
      }
    });

    if (!response) {
      throw new NotFoundException('Notificação não encontrada');
    }
    return response;
  }

  async findAllPaginatedByUser(
    page: number,
    limit: number,
    userId: string
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: Notification[];
  }> {
    const [notifications, total] =
      await this.notificationRepository.findAndCount({
        take: limit,
        skip: (page - 1) * limit,
        order: { updatedAt: 'DESC' },
        where: { notificationUsers: { userId } },
        relations: ['notificationUsers']
      });
    return { total, page, limit, data: notifications };
  }

  async getAllWithoutPaginatedbyUser(userId: string): Promise<{
    total: number;
    page: number;
    limit: number;
    data: Notification[];
  }> {
    const [notifications, total] =
      await this.notificationRepository.findAndCount({
        where: { notificationUsers: { userId } },
        relations: ['notificationUsers']
      });
    return { total, page: 1, limit: notifications.length, data: notifications };
  }

  async markAsRead(
    notificationId: string,
    userId: string
  ): Promise<Notification | null> {
    const notificationUser = await this.notificationUserRepository.findOne({
      where: { notificationId: notificationId, isRead: false, userId: userId },
      relations: ['notification']
    });

    if (!notificationUser) {
      return null;
    }

    await this.notificationUserRepository.update(notificationUser.id, {
      isRead: true
    });

    return notificationUser.notification;
  }

  async markAllAsRead(userId: string): Promise<Notification[]> {
    const notifications = await this.notificationRepository.find({
      where: { notificationUsers: { userId } },
      relations: ['notificationUsers']
    });

    if (!notifications.length) {
      throw new NotFoundException('Nenhuma notificação não lida encontrada');
    }

    notifications.forEach((notification) => {
      notification.notificationUsers.forEach((notificationUser) => {
        if (notificationUser.userId === userId) {
          this.notificationUserRepository.update(notificationUser.id, {
            isRead: true
          });
        }
      });
    });

    return notifications;
  }

  async countUnreadByUser(userId: string): Promise<number> {
    return await this.notificationUserRepository.count({
      where: { userId, isRead: false }
    });
  }

  async update(id: string, notification: Notification): Promise<Notification> {
    const userFound = await this.notificationRepository.findOne({
      where: { id }
    });

    if (!userFound) {
      throw new NotFoundException('Notificação não encontrada');
    }

    await this.notificationRepository.update(id, notification);

    return notification;
  }

  async delete(id: string): Promise<string> {
    const Notification = await this.notificationRepository.findOne({
      where: { id }
    });

    if (!Notification) {
      throw new NotFoundException('Notificação não encontrada');
    }

    Notification.deletedAt = new Date();
    Notification.isActive = false;

    await this.notificationRepository.save(Notification);

    const jobName = `notification-${Notification.id}`;
    if (this.schedulerRegistry.doesExist('cron', jobName)) {
      this.schedulerRegistry.deleteCronJob(jobName);
    }

    return 'Notificação excluída com sucesso';
  }
}
