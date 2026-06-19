import {
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { City } from './city.entity';

@Injectable()
export class CityService {
  constructor(
    @InjectRepository(City)
    private cityRepository: Repository<City>
  ) {}

  async getAll(): Promise<City[]> {
    return await this.cityRepository.find();
  }

  async getById(id: string): Promise<City> {
    const response = await this.cityRepository.findOne({
      where: { id }
    });

    if (!response) {
      throw new NotFoundException('Cidade não encontrada');
    }
    return response;
  }

  async create(city: City): Promise<City> {
    const response = await this.cityRepository.save(city);

    if (!response) {
      throw new InternalServerErrorException('Erro ao criar a cidade');
    }

    return response;
  }

  async update(id: string, City: City): Promise<City> {
    const userFound = await this.cityRepository.findOne({
      where: { id }
    });

    if (!userFound) {
      throw new NotFoundException('Cidade não encontrada');
    }

    await this.cityRepository.update(id, City);

    return City;
  }

  async delete(id: string): Promise<string> {
    const City = await this.cityRepository.findOne({
      where: { id }
    });

    if (!City) {
      throw new NotFoundException('Cidade não encontrada');
    }

    City.deletedAt = new Date();

    await this.cityRepository.save(City);

    return 'Cidade excluída com sucesso';
  }
}
