import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdentificationMethodologyService } from './identification-methodology.service';
import { IdentificationMethodology } from './identification-methodology.entity';
import { IdentificationMethodologyController } from './identification-methodology.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([IdentificationMethodology]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [IdentificationMethodologyController],
  providers: [IdentificationMethodologyService],
  exports: [IdentificationMethodologyService]
})
export class IdentificationMethodologyModule {}
