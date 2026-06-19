import {
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Supply } from './supply.entity';

@Injectable()
export class SupplyService {
  constructor(
    @InjectRepository(Supply)
    private supplyRepository: Repository<Supply>
  ) {}

  async getAll(): Promise<Supply[]> {
    return await this.supplyRepository.find();
  }

  async getById(id: string): Promise<Supply> {
    const response = await this.supplyRepository.findOne({
      where: { id }
    });

    if (!response) {
      throw new NotFoundException('Insumo não encontrada');
    }
    return response;
  }

  async create(supply: Supply): Promise<Supply> {
    const response = await this.supplyRepository.save(supply);

    if (!response) {
      throw new InternalServerErrorException('Erro ao criar o insumo');
    }

    return response;
  }

  async update(id: string, supply: Supply): Promise<Supply> {
    const userFound = await this.supplyRepository.findOne({
      where: { id }
    });

    if (!userFound) {
      throw new NotFoundException('Insumo não encontrado');
    }

    await this.supplyRepository.update(id, supply);

    return supply;
  }

  async delete(id: string): Promise<string> {
    const Supply = await this.supplyRepository.findOne({
      where: { id }
    });

    if (!Supply) {
      throw new NotFoundException('Insumo não encontrado');
    }

    Supply.deletedAt = new Date();

    await this.supplyRepository.save(Supply);

    return 'Insumo excluído com sucesso';
  }
}
