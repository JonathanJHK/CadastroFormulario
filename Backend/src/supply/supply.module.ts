import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Supply } from './supply.entity';
import { SupplyService } from './supply.service';
import { SupplyController } from './supply.controller';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([Supply]),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secret',
      signOptions: { expiresIn: '1h' }
    })
  ],
  controllers: [SupplyController],
  providers: [SupplyService],
  exports: [SupplyService]
})
export class SupplyModule {}
