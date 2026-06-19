import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthToken } from 'src/auth/auth-token.entity';
import { User } from 'src/user/user.entity';
import { ResetToken } from 'src/reset-token/reset-token.entity';
import { IdentificationMethodology } from 'src/identification-methodology/identification-methodology.entity';
import { ReasonFireOccurrence } from 'src/reason-fire-occurrence/reason-fire-occurrence.entity';
import { Supply } from 'src/supply/supply.entity';
import { City } from 'src/city/city.entity';
import { FireOccurrence } from 'src/fire-occurrence/fire-occurrence.entity';
import { Notification } from 'src/notification/notification.entity';
import { NotificationUser } from 'src/notification-user/notification-user.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // Carregar variáveis do .env
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        entities: [
          User,
          AuthToken,
          ResetToken,
          IdentificationMethodology,
          ReasonFireOccurrence,
          Supply,
          City,
          FireOccurrence,
          Notification,
          NotificationUser
        ],
        synchronize: true,
        logging: true
      })
    })
  ],
  exports: [TypeOrmModule]
})
export class DatabaseModule {}
