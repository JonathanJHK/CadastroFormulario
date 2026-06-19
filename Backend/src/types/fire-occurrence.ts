import { FireOccurrence } from 'src/fire-occurrence/fire-occurrence.entity';
import { SupplyDTO } from './supply';
import { IdentificationMethodologyDTO } from './identification-methodology';
import { ReasonFireOccurrenceDTO } from './reason-fire-occurrence';
import { CityDTO } from './city';

export class CreateFireOccurrenceDTO {
  responsibleName: string;
  companyName: string;
  occurred: boolean;
  month: number;
  year: number;
  numberOccurrences?: number;
  numberOccurrencesOwnArea?: number;
  hectaresBurnedOwnArea?: number;
  actedNeighborArea?: boolean;
  timesActedNeighborArea?: number;
  hectaresBurnedNeighborArea?: number;
  hectaresBurnedTotalArea?: number;
  totalNumberAreaBurnedDuringOccurrence?: number;
  cities?: string[];
  identificationMethodologies?: string[];
  reasonsOccurrenceOwnArea?: string[];
  reasonsOccurrenceThirdPartyArea?: string[];
  supplies?: string[];

  static toEntity(dto: CreateFireOccurrenceDTO): FireOccurrence {
    const entity = new FireOccurrence();
    entity.responsibleName = dto.responsibleName;
    entity.companyName = dto.companyName;
    entity.occurred = dto.occurred;
    entity.month = dto.month;
    entity.year = dto.year;
    if (dto.numberOccurrences) {
      entity.numberOccurrences = dto.numberOccurrences;
    }
    if (dto.numberOccurrencesOwnArea) {
      entity.numberOccurrencesOwnArea = dto.numberOccurrencesOwnArea;
    }
    if (dto.hectaresBurnedOwnArea) {
      entity.hectaresBurnedOwnArea = dto.hectaresBurnedOwnArea;
    }
    if (dto.actedNeighborArea) {
      entity.actedNeighborArea = dto.actedNeighborArea;
    }
    if (dto.timesActedNeighborArea) {
      entity.timesActedNeighborArea = dto.timesActedNeighborArea;
    }
    if (dto.hectaresBurnedNeighborArea) {
      entity.hectaresBurnedNeighborArea = dto.hectaresBurnedNeighborArea;
    }
    if (dto.hectaresBurnedOwnArea && dto.hectaresBurnedNeighborArea) {
      entity.hectaresBurnedTotalArea = dto.hectaresBurnedNeighborArea + dto.hectaresBurnedOwnArea;
    }
    if (dto.totalNumberAreaBurnedDuringOccurrence) {
      entity.totalNumberAreaBurnedDuringOccurrence =
        dto.totalNumberAreaBurnedDuringOccurrence;
    }
    return entity;
  }
}

export class FireOccurrenceDTO {
  responsibleName: string;
  companyName: string;
  occurred: boolean;
  month: number;
  year: number;
  numberOccurrences?: number;
  numberOccurrencesOwnArea?: number;
  hectaresBurnedOwnArea?: number;
  actedNeighborArea?: boolean;
  timesActedNeighborArea?: number;
  hectaresBurnedNeighborArea?: number;
  hectaresBurnedTotalArea?: number;
  totalNumberAreaBurnedDuringOccurrence?: number;
  cities?: CityDTO[];
  identificationMethodologies?: IdentificationMethodologyDTO[];
  reasonsOccurrenceOwnArea?: ReasonFireOccurrenceDTO[];
  reasonsOccurrenceThirdPartyArea?: ReasonFireOccurrenceDTO[];
  supplies?: SupplyDTO[];
  createdAt: Date;

  static fromEntity(entity: FireOccurrence): FireOccurrenceDTO {
    const dto = new FireOccurrenceDTO();
    dto.responsibleName = entity.responsibleName;
    dto.companyName = entity.companyName;
    dto.occurred = entity.occurred;
    dto.month = entity.month;
    dto.year = entity.year;
    dto.numberOccurrences = entity.numberOccurrences;
    dto.numberOccurrencesOwnArea = entity.numberOccurrencesOwnArea;
    dto.hectaresBurnedOwnArea = entity.hectaresBurnedOwnArea;
    dto.actedNeighborArea = entity.actedNeighborArea;
    dto.timesActedNeighborArea = entity.timesActedNeighborArea;
    dto.hectaresBurnedNeighborArea = entity.hectaresBurnedNeighborArea;
    dto.hectaresBurnedTotalArea = entity.hectaresBurnedTotalArea;
    dto.totalNumberAreaBurnedDuringOccurrence =
      entity.totalNumberAreaBurnedDuringOccurrence;
    dto.createdAt = entity.createdAt;

    if (entity.cityAffected) {
      dto.cities = entity.cityAffected.map((supply) => {
        const supplyDTO = new CityDTO();
        supplyDTO.id = supply.id;
        supplyDTO.name = supply.name;
        return supplyDTO;
      });
    }

    if (entity.supplyUsedCombat) {
      dto.supplies = entity.supplyUsedCombat.map((supply) => {
        const supplyDTO = new SupplyDTO();
        supplyDTO.id = supply.id;
        supplyDTO.name = supply.name;
        return supplyDTO;
      });
    }

    if (entity.fireIdentificationMethodology) {
      dto.identificationMethodologies =
        entity.fireIdentificationMethodology.map((supply) => {
          const supplyDTO = new IdentificationMethodologyDTO();
          supplyDTO.id = supply.id;
          supplyDTO.name = supply.name;
          return supplyDTO;
        });
    }

    if (entity.reasonOccurrenceOwnArea) {
      dto.reasonsOccurrenceOwnArea = entity.reasonOccurrenceOwnArea.map(
        (supply) => {
          const supplyDTO = new ReasonFireOccurrenceDTO();
          supplyDTO.id = supply.id;
          supplyDTO.name = supply.name;
          return supplyDTO;
        }
      );
    }

    if (entity.reasonOccurrenceThirdPartyArea) {
      dto.reasonsOccurrenceThirdPartyArea =
        entity.reasonOccurrenceThirdPartyArea.map((supply) => {
          const supplyDTO = new ReasonFireOccurrenceDTO();
          supplyDTO.id = supply.id;
          supplyDTO.name = supply.name;
          return supplyDTO;
        });
    }

    return dto;
  }
}

export class FireOccurrenceDashboardDTO {
  totalAnswered?: number;
  numberOccurrences?: number;
  numberOccurrencesOwnArea?: number;
  hectaresBurnedOwnArea?: number;
  actedNeighborArea?: boolean;
  timesActedNeighborArea?: number;
  hectaresBurnedNeighborArea?: number;
  hectaresBurnedTotalArea?: number;
  totalNumberAreaBurnedDuringOccurrence?: number;
  citiesAffected?: CityAffected[];
  suppliesUsed?: SupplyUsed[];
  identificationMethodologiesUsed?: IdentificationMethodologyUsed[];
  monthlyOccurrences: { month: number; total: number }[];
  ocorrencesByAreaType: { label: string; value: number }[];
  hectaresByAreaType: { label: string; hectares: number }[];
  hectaresByMonth: { month: number; hectaresOwnArea: number; hectaresNeighborArea: number }[];
}

export class CityAffected {
  name: string;
  times: number;
}

export class SupplyUsed {
  name: string;
  times: number;
}

export class IdentificationMethodologyUsed {
  name: string;
  times: number;
}
