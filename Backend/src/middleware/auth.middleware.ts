import {
  Injectable,
  NestMiddleware,
  UnauthorizedException
} from '@nestjs/common';
import { Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { UserService } from '../user/user.service';

export interface CustomRequest extends Request {
  user?: any;
}
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly userService: UserService) {}

  async use(req: CustomRequest, res: Response, next: NextFunction) {
    const authHeader = (req.headers as any).authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token não fornecido');
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
      const userId = decoded['sub'];
      if (!userId) {
        throw new UnauthorizedException('Token inválido');
      }
      const user = await this.userService.getById(userId.toString());
      if (!user) {
        throw new UnauthorizedException('Usuário não encontrado');
      }

      req.user = user; // Armazena o usuário na requisição
      next();
    } catch (error) {
      throw error instanceof jwt.JsonWebTokenError
        ? new UnauthorizedException('Token inválido')
        : new UnauthorizedException('Erro ao verificar o token');
    }
  }
}
