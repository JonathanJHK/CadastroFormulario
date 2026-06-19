import {
  BadRequestException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ApprovalStatus, User, UserRole } from './user.entity';
import * as bcrypt from 'bcrypt';
import { NotificationUser } from 'src/notification-user/notification-user.entity';
import { Notification } from 'src/notification/notification.entity';
import { MailService } from 'src/mail/mail.service';

interface Company {
  company: string;
}

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(NotificationUser)
    private notificationUserRepository: Repository<NotificationUser>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    @Inject(MailService)
    private mailService: MailService
  ) {}

  async getAll(): Promise<User[]> {
    return await this.userRepository.find();
  }

  async getAllCompany(): Promise<string[]> {
    const companies = await this.userRepository
      .createQueryBuilder('user')
      .where('user.status != :status', { status: ApprovalStatus.PENDING })
      .select('DISTINCT user.company', 'company')
      .orderBy('user.company', 'ASC')
      .getRawMany();

    return companies.map((c: Company) => c.company);
  }

  async findAllPaginated(
    page: number,
    limit: number
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: User[];
  }> {
    const [users, total] = await this.userRepository.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { createdAt: 'DESC' }
    });
    return {
      total,
      page,
      limit,
      data: users
    };
  }

  async findStatusMemberPaginated(
    status: ApprovalStatus,
    page?: number,
    limit?: number
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: User[];
  }> {
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .where('user.status = :status AND user.role = :role', {
        status: status ? status : ApprovalStatus.PENDING,
        role: UserRole.MEMBER
      })
      .orderBy('user.createdAt', 'DESC');

    let users: User[];
    let total: number;

    if (page && limit) {
      users = await queryBuilder
        .skip((page - 1) * limit)
        .take(limit)
        .getMany();

      total = await queryBuilder.getCount();
    } else {
      users = await queryBuilder.getMany();
      total = users.length;
      page = 1;
      limit = total;
    }
    return {
      total,
      page,
      limit,
      data: users
    };
  }

  async getById(id: string): Promise<User> {
    const response = await this.userRepository.findOne({ where: { id: id } });

    if (!response) {
      throw new NotFoundException('No user found');
    }
    return response;
  }

  async getAllMemberApproval(): Promise<User[]> {
    return await this.userRepository.find({
      where: { status: ApprovalStatus.APPROVED, role: UserRole.MEMBER }
    });
  }

  async create(user: User): Promise<User> {
    if (
      await this.userRepository.findOne({ where: { company: user.company } })
    ) {
      throw new BadRequestException('Já existe um usuário com essa empresa');
    }
    const hashedPassword: string = await bcrypt.hash(user.password, 10);
    user.password = hashedPassword;
    const response = await this.userRepository.save(user);

    if (!response) {
      throw new InternalServerErrorException('Error creating user');
    }

    if (user.status === ApprovalStatus.PENDING) {
      await this.sendAdminNotificationNewMemberRequest(user);
    }

    return response;
  }

  async sendAdminNotificationNewMemberRequest(member: User): Promise<string> {
    let array_emails: string[] = [];

    const new_notification = await this.notificationRepository.save({
      title: `Novo Associado Solicitando Acesso ao Sistema`,
      description: `O membro ${member.name} (${member.company}) solicitou acesso ao sistema.`,
      isRecurring: false,
      isActive: false
    });

    const users_admin = await this.userRepository.find({
      where: {
        status: ApprovalStatus.APPROVED,
        role: UserRole.ADMIN
      }
    });

    array_emails = array_emails.concat(users_admin.map((user) => user.email));

    users_admin.forEach((user) => {
      if (user?.email) {
        this.notificationUserRepository.save({
          userId: user.id,
          notificationId: new_notification.id,
          isRead: true,
          lastSentAt: new Date()
        });
      }
    });

    // Enviar a notificação por e-mail
    this.mailService.notifyAdminOfNewMemberRequest(array_emails, member);

    return 'Notificação enviada com sucesso';
  }

  async update(id: string, user: User): Promise<User> {
    const userFound = await this.userRepository.findOne({ where: { id: id } });

    if (!userFound) {
      throw new NotFoundException('No user found');
    }

    await this.userRepository.update(id, user);

    return user;
  }

  async delete(id: string): Promise<string> {
    const userFound = await this.userRepository.findOne({ where: { id: id } });

    if (!userFound) {
      throw new NotFoundException('No user found');
    }

    await this.userRepository.delete(id);

    return 'User deleted successfully';
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id: userId } });

    if (!user) throw new NotFoundException('Usuário não encontrado');

    const passwordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!passwordMatch) throw new BadRequestException('Senha atual incorreta');

    if (newPassword !== confirmPassword)
      throw new BadRequestException(
        'A nova senha e a confirmação não coincidem'
      );

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    await this.userRepository.save(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email }
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { username }
    });
  }

  async updateLastLogin(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new Error('User not found');
    }
    user.lastLogin = new Date();
    return this.userRepository.save(user);
  }

  async getlLoggedUserInfo(id: string): Promise<User> {
    return await this.getById(id);
  }

  async setApproval(id: string, approved: boolean): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    if (approved) {
      user.status = ApprovalStatus.APPROVED;
    } else {
      user.status = ApprovalStatus.REJECTED;
    }

    return this.userRepository.save(user);
  }

  async usernameExists(username: string): Promise<boolean> {
    const user = await this.userRepository.findOne({
      where: { username },
      select: ['id']
    });
    return !!user;
  }
}
