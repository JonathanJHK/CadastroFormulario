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
import { ReasonFireOccurrenceService } from './reason-fire-occurrence.service';
import { ReasonFireOccurrence } from './reason-fire-occurrence.entity';

@Controller('reason-fire-occurrences')
export class ReasonFireOccurrenceController {
  constructor(
    private readonly reasonFireOccurrenceService: ReasonFireOccurrenceService
  ) {}

  @Get()
  getAll(): Promise<ReasonFireOccurrence[]> {
    return this.reasonFireOccurrenceService.getAll();
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<ReasonFireOccurrence> {
    return this.reasonFireOccurrenceService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() reasonFireOccurrence: ReasonFireOccurrence
  ): Promise<ReasonFireOccurrence> {
    return this.reasonFireOccurrenceService.create(reasonFireOccurrence);
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Cidade atualizada com sucesso!')
  update(
    @Param('id') id: string,
    @Body() reasonFireOccurrence: ReasonFireOccurrence
  ): Promise<ReasonFireOccurrence> {
    return this.reasonFireOccurrenceService.update(id, reasonFireOccurrence);
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.reasonFireOccurrenceService.delete(id);
  }
}
