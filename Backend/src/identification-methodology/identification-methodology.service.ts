import {
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { IdentificationMethodology } from './identification-methodology.entity';

@Injectable()
export class IdentificationMethodologyService {
  constructor(
    @InjectRepository(IdentificationMethodology)
    private identificationMethodologyRepository: Repository<IdentificationMethodology>
  ) {}

  async getAll(): Promise<IdentificationMethodology[]> {
    return await this.identificationMethodologyRepository.find();
  }

  async getById(id: string): Promise<IdentificationMethodology> {
    const response = await this.identificationMethodologyRepository.findOne({
      where: { id }
    });

    if (!response) {
      throw new NotFoundException(
        'Metodologia de identificação não encontrada'
      );
    }
    return response;
  }

  async create(
    identificationMethodology: IdentificationMethodology
  ): Promise<IdentificationMethodology> {
    const response = await this.identificationMethodologyRepository.save(
      identificationMethodology
    );

    if (!response) {
      throw new InternalServerErrorException('Erro ao criar a cidade');
    }

    return response;
  }

  async update(
    id: string,
    identificationMethodology: IdentificationMethodology
  ): Promise<IdentificationMethodology> {
    const userFound = await this.identificationMethodologyRepository.findOne({
      where: { id }
    });

    if (!userFound) {
      throw new NotFoundException(
        'Metodologia de identificação não encontrada'
      );
    }

    await this.identificationMethodologyRepository.update(
      id,
      identificationMethodology
    );

    return identificationMethodology;
  }

  async delete(id: string): Promise<string> {
    const IdentificationMethodology =
      await this.identificationMethodologyRepository.findOne({
        where: { id }
      });

    if (!IdentificationMethodology) {
      throw new NotFoundException(
        'Metodologia de identificação não encontrada'
      );
    }

    IdentificationMethodology.deletedAt = new Date();

    await this.identificationMethodologyRepository.save(
      IdentificationMethodology
    );

    return 'Metodologia de identificação excluída com sucesso';
  }
}
