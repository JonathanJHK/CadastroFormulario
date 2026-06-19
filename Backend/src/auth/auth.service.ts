import {
  forwardRef,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException
} from '@nestjs/common';
import { UserService } from 'src/user/user.service';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { AuthToken } from './auth-token.entity';
import { Repository } from 'typeorm';
import * as jwt from 'jsonwebtoken';
import { ApprovalStatus, User } from 'src/user/user.entity';
import { AuthDto } from 'src/types/auth';
import { UserRegisterDto } from 'src/types/user';
import * as crypto from 'crypto';
import * as ms from 'ms';
import { RefreshTokenDto } from 'src/types/refresh-token';

@Injectable()
export class AuthService {
  private readonly jwtSecret: string = process.env.JWT_SECRET || 'secret';
  private readonly jwtExpiresIn = '72h';
  private readonly jwtExpiresInDate = new Date(Date.now() + 60 * 60 * 1000);
  private readonly refreshTokenExpiresIn = '7d';

  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @InjectRepository(AuthToken)
    private authTokenRepository: Repository<AuthToken>
  ) {}

  async login(auth: AuthDto): Promise<{ token: string; refreshToken: string }> {
    const user = await this.userService.findByUsername(auth.username);
    if (!user || !bcrypt.compareSync(auth.password, user.password)) {
      throw new InternalServerErrorException(
        'Nome de usuário ou senha inválidos'
      );
    }

    if (user.status === ApprovalStatus.PENDING) {
      throw new UnauthorizedException('Usuário aguardando aprovação');
    }

    if (user.status === ApprovalStatus.REJECTED) {
      throw new UnauthorizedException('Usuário foi desaprovado');
    }

    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken();

    let authToken = await this.findAuthTokenByUser(user);

    if (authToken == null) {
      authToken = new AuthToken(
        user,
        token,
        refreshToken.token,
        true,
        this.jwtExpiresInDate,
        refreshToken.expiresAt
      );
      await this.createAuthToken(authToken);
    } else {
      authToken.token = token;
      authToken.expiresAt = this.jwtExpiresInDate;
      authToken.refreshToken = refreshToken.token;
      authToken.refreshExpiresAt = refreshToken.expiresAt;
      await this.updateAuthToken(authToken.id, authToken);
    }
    this.userService.updateLastLogin(user.id);
    return { token: token, refreshToken: refreshToken.token };
  }

  async register(
    userRegister: UserRegisterDto
  ): Promise<{ token: string; refreshToken: string }> {
    if (await this.userService.findByUsername(userRegister.username)) {
      throw new NotFoundException('User already exists');
    }

    const user = await this.userService.create(
      UserRegisterDto.toEntity(userRegister)
    );

    const token = this.generateToken(user);
    const refreshToken = this.generateRefreshToken();
    const authToken = new AuthToken(
      user,
      token,
      refreshToken.token,
      true,
      this.jwtExpiresInDate,
      refreshToken.expiresAt
    );
    await this.createAuthToken(authToken);
    this.userService.updateLastLogin(user.id);
    return { token: token, refreshToken: refreshToken.token };
  }

  private async createAuthToken(authToken: AuthToken) {
    await this.authTokenRepository
      .createQueryBuilder()
      .insert()
      .into('auth_token')
      .values({
        token: authToken.token,
        expiresAt: authToken.expiresAt,
        user: authToken.user
      })
      .execute();
  }

  private async updateAuthToken(id: string, authToken: AuthToken) {
    await this.authTokenRepository
      .createQueryBuilder()
      .update('auth_token')
      .set({
        token: authToken.token,
        expiresAt: authToken.expiresAt,
        refreshToken: authToken.refreshToken,
        refreshExpiresAt: authToken.refreshExpiresAt,
        user: authToken.user
      })
      .where('id = :id', { id: id })
      .execute();
  }

  private async findAuthTokenByUser(user: User): Promise<AuthToken | null> {
    return await this.authTokenRepository.findOne({
      where: { user: { id: user.id } }
    });
  }

  async refreshToken(
    refreshTokenDto: RefreshTokenDto
  ): Promise<{ token: string }> {
    const { refreshToken } = refreshTokenDto;

    const existingToken = await this.authTokenRepository.findOne({
      where: { refreshToken },
      relations: ['user']
    });

    if (!existingToken || existingToken.refreshExpiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    const user = existingToken.user;
    const newToken = this.generateToken(user);

    existingToken.token = newToken;

    await this.authTokenRepository.save(existingToken);

    return { token: newToken };
  }

  private generateToken(user: User): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn
    });

    return token;
  }

  private generateRefreshToken(): { token: string; expiresAt: Date } {
    const refreshToken = crypto.randomBytes(64).toString('hex');
    const refreshExpiresAt = new Date(
      Date.now() + ms(this.refreshTokenExpiresIn)
    );
    return { token: refreshToken, expiresAt: refreshExpiresAt };
  }
}
