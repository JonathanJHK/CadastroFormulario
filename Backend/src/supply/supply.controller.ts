import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards
} from '@nestjs/common';
import { ResponseMessage } from 'src/config/response-message.decorator';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';
import { SupplyService } from './supply.service';
import { Supply } from './supply.entity';

@Controller('supplies')
export class SupplyController {
  constructor(private readonly supplyService: SupplyService) {}

  @Get()
  getAll(): Promise<Supply[]> {
    return this.supplyService.getAll();
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<Supply> {
    return this.supplyService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() city: Supply): Promise<Supply> {
    return this.supplyService.create(city);
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Insumo atualizado com sucesso!')
  update(@Param('id') id: string, @Body() city: Supply): Promise<Supply> {
    return this.supplyService.update(id, city);
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.supplyService.delete(id);
  }
}
