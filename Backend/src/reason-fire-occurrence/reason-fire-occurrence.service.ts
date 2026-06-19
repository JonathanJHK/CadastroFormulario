import {
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ReasonFireOccurrence } from './reason-fire-occurrence.entity';

@Injectable()
export class ReasonFireOccurrenceService {
  constructor(
    @InjectRepository(ReasonFireOccurrence)
    private reasonFireOccurrenceRepository: Repository<ReasonFireOccurrence>
  ) {}

  async getAll(): Promise<ReasonFireOccurrence[]> {
    return await this.reasonFireOccurrenceRepository.find();
  }

  async getById(id: string): Promise<ReasonFireOccurrence> {
    const response = await this.reasonFireOccurrenceRepository.findOne({
      where: { id }
    });

    if (!response) {
      throw new NotFoundException(
        'Motivo da ocorrência de incêndio não encontrado'
      );
    }
    return response;
  }

  async create(
    reasonFireOccurrence: ReasonFireOccurrence
  ): Promise<ReasonFireOccurrence> {
    const response =
      await this.reasonFireOccurrenceRepository.save(reasonFireOccurrence);

    if (!response) {
      throw new InternalServerErrorException(
        'Erro ao criar o motivo da ocorrência de incêndio'
      );
    }

    return response;
  }

  async update(
    id: string,
    reasonFireOccurrence: ReasonFireOccurrence
  ): Promise<ReasonFireOccurrence> {
    const userFound = await this.reasonFireOccurrenceRepository.findOne({
      where: { id }
    });

    if (!userFound) {
      throw new NotFoundException(
        'Motivo da ocorrência de incêndio não encontrada'
      );
    }

    await this.reasonFireOccurrenceRepository.update(id, reasonFireOccurrence);

    return reasonFireOccurrence;
  }

  async delete(id: string): Promise<string> {
    const ReasonFireOccurrence =
      await this.reasonFireOccurrenceRepository.findOne({
        where: { id }
      });

    if (!ReasonFireOccurrence) {
      throw new NotFoundException(
        'Motivo da ocorrência de incêndio não encontrada'
      );
    }

    ReasonFireOccurrence.deletedAt = new Date();

    await this.reasonFireOccurrenceRepository.save(ReasonFireOccurrence);

    return 'Motivo da ocorrência de incêndio excluída com sucesso';
  }
}
