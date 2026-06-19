import { JwtService } from '@nestjs/jwt';
import { ExecutionContext, Injectable, CanActivate, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(
    context: ExecutionContext
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('Token não informado'); // Retorna falha caso não haja token
    }

    const token = authHeader.split(' ')[1]; // Divide o "Bearer <token>"
    if (!token) {
      throw new UnauthorizedException('Token mal formatado'); // Caso o formato seja inválido
    }

    try {
      const decoded = this.jwtService.verify(token); // Decodifica e verifica o token
      request.user = decoded; // Atribui o payload do token à requisição
      return true; // Continua a execução
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      throw new UnauthorizedException('Token inválido ou expirado'); // Se o token for inválido ou expirado
    }
  }
}
