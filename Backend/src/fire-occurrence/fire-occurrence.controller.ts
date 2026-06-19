import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Request,
  UseGuards
} from '@nestjs/common';
import { FireOccurrenceService } from './fire-occurrence.service';
import { ResponseMessage } from 'src/config/response-message.decorator';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';
import { FireOccurrence } from './fire-occurrence.entity';
import {
  CreateFireOccurrenceDTO,
  FireOccurrenceDTO
} from 'src/types/fire-occurrence';
import { UserService } from 'src/user/user.service';

@Controller('fire-occurrences')
export class FireOccurrenceController {
  constructor(
    private readonly fireOccurrenceService: FireOccurrenceService,
    private readonly userService: UserService
  ) {}

  @Get()
  getAll(
    @Query('company') company?: string,
    @Query('year') year?: number,
    @Query('month') month?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    if (!year && month) {
      throw new BadRequestException('Ano não informado');
    }

    if (page && limit) {
      return this.fireOccurrenceService.findAllPaginated(
        page,
        limit,
        company,
        year,
        month
      );
    }
    return this.fireOccurrenceService.getAll(company, year, month);
  }

  @Get('/by-company')
  @UseGuards(JwtAuthGuard)
  async getAllbyCompany(
    @Request() req: any,
    @Query('year') year?: number,
    @Query('month') month?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number
  ) {
    const userId = req.user.sub;
    if (!userId) {
      throw new BadRequestException('Usuário não autenticado');
    }

    const user = await this.userService.getById(userId);

    if (!user || !user.company) {
      throw new BadRequestException('Empresa não encontrada para o usuário');
    }

    const company = user.company;

    if (!year && month) {
      throw new BadRequestException('Ano não informado');
    }

    if (page && limit) {
      return this.fireOccurrenceService.findAllPaginated(
        page,
        limit,
        company,
        year,
        month
      );
    }

    return this.fireOccurrenceService.getAll(company, year, month);
  }

  @Get('/dashboard')
  dashboard(
    @Query('company') company?: string,
    @Query('year') year?: number,
    @Query('month') month?: number
  ) {
    if (!year && month) {
      throw new BadRequestException('Ano não informado');
    }
    return this.fireOccurrenceService.dashboard(company, year, month);
  }

  @Get('/companies-without-fire-occurrence-current-month')
  async getCompaniesWithoutFireInCurrentMonth(): Promise<string[]> {
    return this.fireOccurrenceService.getCompaniesWithoutFireInCurrentMonth();
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<FireOccurrenceDTO> {
    return this.fireOccurrenceService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() fireOccurrence: CreateFireOccurrenceDTO
  ): Promise<FireOccurrence> {
    return this.fireOccurrenceService.create(fireOccurrence);
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Ocorrência atualizada com sucesso!')
  update(
    @Param('id') id: string,
    @Body() fireOccurrence: FireOccurrence
  ): Promise<FireOccurrence> {
    return this.fireOccurrenceService.update(id, fireOccurrence);
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.fireOccurrenceService.delete(id);
  }
}
