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
import { IdentificationMethodologyService } from './identification-methodology.service';
import { IdentificationMethodology } from './identification-methodology.entity';

@Controller('identification-methodologies')
export class IdentificationMethodologyController {
  constructor(
    private readonly identificationMethodologyService: IdentificationMethodologyService
  ) {}

  @Get()
  getAll(): Promise<IdentificationMethodology[]> {
    return this.identificationMethodologyService.getAll();
  }

  @Get('/:id')
  getById(@Param('id') id: string): Promise<IdentificationMethodology> {
    return this.identificationMethodologyService.getById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  create(
    @Body() identificationMethodology: IdentificationMethodology
  ): Promise<IdentificationMethodology> {
    return this.identificationMethodologyService.create(
      identificationMethodology
    );
  }

  @Put('/:id')
  @UseGuards(JwtAuthGuard)
  @ResponseMessage('Método de identificação atualizado com sucesso!')
  update(
    @Param('id') id: string,
    @Body() identificationMethodology: IdentificationMethodology
  ): Promise<IdentificationMethodology> {
    return this.identificationMethodologyService.update(
      id,
      identificationMethodology
    );
  }

  @Delete('/:id')
  delete(@Param('id') id: string): Promise<string> {
    return this.identificationMethodologyService.delete(id);
  }
}
