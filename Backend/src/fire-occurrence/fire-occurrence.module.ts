import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FireOccurrenceService } from './fire-occurrence.service';
import { FireOccurrence } from './fire-occurrence.entity';
import { FireOccurrenceController } from './fire-occurrence.controller';
import { CityModule } from 'src/city/city.module';
import { SupplyModule } from 'src/supply/supply.module';
import { ReasonFireOccurrenceModule } from 'src/reason-fire-occurrence/reason-fire-occurrence.module';
import { IdentificationMethodologyModule } from 'src/identification-methodology/identification-methodology.module';
import { JwtModule } from '@nestjs/jwt';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([FireOccurrence]),
    forwardRef(() => CityModule),
    forwardRef(() => SupplyModule),
    forwardRef(() => ReasonFireOccurrenceModule),
    forwardRef(() => IdentificationMethodologyModule),
    forwardRef(() => UserModule),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [FireOccurrenceController],
  providers: [FireOccurrenceService],
  exports: [FireOccurrenceService]
})
export class FireOccurrenceModule {}
