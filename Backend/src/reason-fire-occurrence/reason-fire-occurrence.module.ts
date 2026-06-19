import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReasonFireOccurrenceService } from './reason-fire-occurrence.service';
import { ReasonFireOccurrence } from './reason-fire-occurrence.entity';
import { ReasonFireOccurrenceController } from './reason-fire-occurrence.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReasonFireOccurrence]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [ReasonFireOccurrenceController],
  providers: [ReasonFireOccurrenceService],
  exports: [ReasonFireOccurrenceService]
})
export class ReasonFireOccurrenceModule {}
