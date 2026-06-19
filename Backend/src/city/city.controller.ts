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
import { CityService } from './city.service';
import { City } from './city.entity';

@Controller('cities')
export class CityController {
  constructor(private readonly cityService: CityService) {}

  @Get()
  getAll(): Promise<City[]> {
    return this.cityService.getAll();
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<City> {
    return this.cityService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() city: City): Promise<City> {
    return this.cityService.create(city);
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Cidade atualizada com sucesso!')
  update(@Param('id') id: string, @Body() city: City): Promise<City> {
    return this.cityService.update(id, city);
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.cityService.delete(id);
  }
}
