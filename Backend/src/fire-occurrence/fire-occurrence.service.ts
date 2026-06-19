import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { FireOccurrence } from './fire-occurrence.entity';
import {
  CityAffected,
  CreateFireOccurrenceDTO,
  FireOccurrenceDashboardDTO,
  FireOccurrenceDTO,
  IdentificationMethodologyUsed,
  SupplyUsed
} from 'src/types/fire-occurrence';
import { CityService } from 'src/city/city.service';
import { City } from 'src/city/city.entity';
import { IdentificationMethodology } from 'src/identification-methodology/identification-methodology.entity';
import { ReasonFireOccurrence } from 'src/reason-fire-occurrence/reason-fire-occurrence.entity';
import { Supply } from 'src/supply/supply.entity';
import { IdentificationMethodologyService } from 'src/identification-methodology/identification-methodology.service';
import { ReasonFireOccurrenceService } from 'src/reason-fire-occurrence/reason-fire-occurrence.service';
import { SupplyService } from 'src/supply/supply.service';
import { UserService } from 'src/user/user.service';

@Injectable()
export class FireOccurrenceService {
  constructor(
    @InjectRepository(FireOccurrence)
    private fireOccurrenceRepository: Repository<FireOccurrence>,
    @Inject(CityService)
    private cityService: CityService,
    @Inject(IdentificationMethodologyService)
    private identificationMethodologyService: IdentificationMethodologyService,
    @Inject(ReasonFireOccurrenceService)
    private reasonFireOccurrenceService: ReasonFireOccurrenceService,
    @Inject(SupplyService)
    private supplyService: SupplyService,
    @Inject(UserService)
    private userService: UserService
  ) {}

  async getAll(
    company?: string,
    year?: number,
    month?: number
  ): Promise<FireOccurrenceDTO[]> {
    const fireOccurrences = await this.fireOccurrenceRepository.find({
      relations: [
        'cityAffected',
        'fireIdentificationMethodology',
        'reasonOccurrenceOwnArea',
        'reasonOccurrenceThirdPartyArea',
        'supplyUsedCombat'
      ],
      where: { companyName: company, year, month }
    });

    if (fireOccurrences.length === 0) {
      return [];
    }
    return fireOccurrences.map((fireOccurrence) =>
      FireOccurrenceDTO.fromEntity(fireOccurrence)
    );
  }

  async findAllPaginated(
    page: number,
    limit: number,
    company?: string,
    year?: number,
    month?: number
  ): Promise<{
    total: number;
    page: number;
    limit: number;
    data: FireOccurrenceDTO[];
  }> {
    const where: any = {};

    if (company) {
      where.companyName = company;
    }

    if (year) {
      where.year = year;
    }

    if (month) {
      where.month = month;
    }

    const [fireOccurrences, total] =
      await this.fireOccurrenceRepository.findAndCount({
        take: limit,
        skip: (page - 1) * limit,
        order: { createdAt: 'DESC' },
        relations: [
          'cityAffected',
          'fireIdentificationMethodology',
          'reasonOccurrenceOwnArea',
          'reasonOccurrenceThirdPartyArea',
          'supplyUsedCombat'
        ],
        where
      });

    const data = fireOccurrences.map((fireOccurrence) =>
      FireOccurrenceDTO.fromEntity(fireOccurrence)
    );

    return {
      total,
      page,
      limit,
      data
    };
  }

  async dashboard(
    company?: string,
    year?: number,
    month?: number
  ): Promise<FireOccurrenceDashboardDTO> {
    const fireOccurrences = await this.fireOccurrenceRepository.find({
      relations: [
        'cityAffected',
        'supplyUsedCombat',
        'fireIdentificationMethodology'
      ],
      where: { companyName: company, month, year }
    });

    const totalAnswered = fireOccurrences.length;

    let numberOccurrences = 0;
    let numberOccurrencesOwnArea = 0;
    let hectaresBurnedOwnArea = 0;
    let hectaresBurnedTotalArea = 0;
    let timesActedNeighborArea = 0;
    let hectaresBurnedNeighborArea = 0;
    let totalNumberAreaBurnedDuringOccurrence = 0;

    const monthlyOccurrencesMap = new Map<number, number>();
    const hectaresByMonthMap = new Map<
      number,
      { own: number; neighbor: number }
    >();

    for (const fireOccurrence of fireOccurrences) {
      if (fireOccurrence.deletedAt) continue;

      numberOccurrences += fireOccurrence.numberOccurrences;
      numberOccurrencesOwnArea += fireOccurrence.numberOccurrencesOwnArea;
      hectaresBurnedOwnArea += fireOccurrence.hectaresBurnedOwnArea;
      hectaresBurnedTotalArea += fireOccurrence.hectaresBurnedTotalArea;
      timesActedNeighborArea += fireOccurrence.timesActedNeighborArea;
      hectaresBurnedNeighborArea += fireOccurrence.hectaresBurnedNeighborArea;
      totalNumberAreaBurnedDuringOccurrence +=
        fireOccurrence.totalNumberAreaBurnedDuringOccurrence;

      // Acumular ocorrências por mês
      if (fireOccurrence.month) {
        monthlyOccurrencesMap.set(
          fireOccurrence.month,
          (monthlyOccurrencesMap.get(fireOccurrence.month) || 0) +
            fireOccurrence.numberOccurrences
        );

        // Acumular hectares por mês
        const currentHectares = hectaresByMonthMap.get(
          fireOccurrence.month
        ) || { own: 0, neighbor: 0 };
        hectaresByMonthMap.set(fireOccurrence.month, {
          own:
            currentHectares.own + (fireOccurrence.hectaresBurnedOwnArea || 0),
          neighbor:
            currentHectares.neighbor +
            (fireOccurrence.hectaresBurnedNeighborArea || 0)
        });
      }
    }

    const monthlyOccurrences = Array.from(monthlyOccurrencesMap.entries()).map(
      ([month, total]) => ({ month, total })
    );

    const hectaresByMonth = Array.from(hectaresByMonthMap.entries())
      .map(([month, hectares]) => ({
        month,
        hectaresOwnArea: hectares.own,
        hectaresNeighborArea: hectares.neighbor
      }))
      .sort((a, b) => a.month - b.month); // Garante que fique do mês 1 ao 12

    return {
      totalAnswered,
      numberOccurrences,
      numberOccurrencesOwnArea,
      hectaresBurnedOwnArea,
      hectaresBurnedTotalArea,
      hectaresBurnedNeighborArea,
      timesActedNeighborArea,
      totalNumberAreaBurnedDuringOccurrence,
      monthlyOccurrences,
      hectaresByMonth,
      ocorrencesByAreaType: [
        { label: 'Área Própria', value: numberOccurrencesOwnArea },
        {
          label: 'Área de Terceiros',
          value: Math.max(numberOccurrences - numberOccurrencesOwnArea, 0)
        }
      ],
      hectaresByAreaType: [
        { label: 'Área Própria', hectares: hectaresBurnedOwnArea },
        { label: 'Área de Terceiros', hectares: hectaresBurnedNeighborArea }
      ]
    };
  }

  async getById(id: string): Promise<FireOccurrenceDTO> {
    const response = await this.fireOccurrenceRepository.findOne({
      where: { id },
      relations: [
        'cityAffected',
        'fireIdentificationMethodology',
        'reasonOccurrenceOwnArea',
        'reasonOccurrenceThirdPartyArea',
        'supplyUsedCombat'
      ]
    });

    if (!response) {
      throw new NotFoundException('Ocorrência não encontrada');
    }
    return FireOccurrenceDTO.fromEntity(response);
  }

  async getCompaniesWithoutFireInCurrentMonth(): Promise<string[]> {
    const companies = await this.userService.getAllCompany();
    const fireOccurrences = await this.getAll();

    const companiesWithoutFireOccurrences = companies.filter((company) => {
      const fireOccurrence = fireOccurrences.find(
        (f) =>
          f.companyName === company &&
          f.year === new Date().getFullYear() &&
          f.month === new Date().getMonth() + 1
      );
      return !fireOccurrence;
    });

    return companiesWithoutFireOccurrences;
  }

  async create(
    createFireOccurrence: CreateFireOccurrenceDTO
  ): Promise<FireOccurrence> {
    const supplies: Supply[] = [];
    const reasonsOccurrenceThirdPartyArea: ReasonFireOccurrence[] = [];
    const reasonsOccurrenceOwnArea: ReasonFireOccurrence[] = [];
    const identificationMethodologies: IdentificationMethodology[] = [];
    const cities: City[] = [];

    const response = this.fireOccurrenceRepository.create(
      CreateFireOccurrenceDTO.toEntity(createFireOccurrence)
    );

    if (!response) {
      throw new InternalServerErrorException('Erro ao criar a ocorrência');
    }

    if (createFireOccurrence.cities) {
      for (const id of createFireOccurrence.cities) {
        cities.push(await this.cityService.getById(id));
      }
      response.cityAffected = cities;
    }

    if (createFireOccurrence.identificationMethodologies) {
      for (const id of createFireOccurrence.identificationMethodologies) {
        identificationMethodologies.push(
          await this.identificationMethodologyService.getById(id)
        );
      }
      response.fireIdentificationMethodology = identificationMethodologies;
    }

    if (createFireOccurrence.reasonsOccurrenceOwnArea) {
      for (const id of createFireOccurrence.reasonsOccurrenceOwnArea) {
        reasonsOccurrenceOwnArea.push(
          await this.reasonFireOccurrenceService.getById(id)
        );
      }
      response.reasonOccurrenceOwnArea = reasonsOccurrenceOwnArea;
    }

    if (createFireOccurrence.reasonsOccurrenceThirdPartyArea) {
      for (const id of createFireOccurrence.reasonsOccurrenceThirdPartyArea) {
        reasonsOccurrenceThirdPartyArea.push(
          await this.reasonFireOccurrenceService.getById(id)
        );
      }
      response.reasonOccurrenceThirdPartyArea = reasonsOccurrenceThirdPartyArea;
    }

    if (createFireOccurrence.supplies) {
      for (const id of createFireOccurrence.supplies) {
        supplies.push(await this.supplyService.getById(id));
      }
      response.supplyUsedCombat = supplies;
    }

    return this.fireOccurrenceRepository.save(response);
  }

  async update(
    id: string,
    fireOccurrence: FireOccurrence
  ): Promise<FireOccurrence> {
    const userFound = await this.fireOccurrenceRepository.findOne({
      where: { id }
    });

    if (!userFound) {
      throw new NotFoundException('Ocorrência não encontrada');
    }

    await this.fireOccurrenceRepository.update(id, fireOccurrence);

    return fireOccurrence;
  }

  async delete(id: string): Promise<string> {
    const fireOccurrence = await this.fireOccurrenceRepository.findOne({
      where: { id }
    });

    if (!fireOccurrence) {
      throw new NotFoundException('Ocorrência não encontrada');
    }

    fireOccurrence.deletedAt = new Date();

    await this.fireOccurrenceRepository.save(fireOccurrence);

    return 'Ocorrência excluída com sucesso';
  }
}
