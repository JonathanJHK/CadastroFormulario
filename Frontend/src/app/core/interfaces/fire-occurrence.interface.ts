export interface iFormFireOccurrencePayload {
  formId?: string;
  responsibleName: string;
  companyName: string;
  occurred: boolean;
  month: string;
  year: string;
  numberOccurrencesOwnArea?: number;
  hectaresBurnedOwnArea?: number;
  actedNeighborArea?: boolean;
  timesActedNeighborArea?: number;
  hectaresBurnedNeighborArea?: number;
  reasonsOccurrenceOwnArea?: string;
  reasonsOccurrenceThirdPartyArea?: string;
  supplies?: string;
  cities?: string;
  identificationMethodologies?: string;
}

export interface iFireOccurrenceResponse {
  responsibleName: string;
  companyName: string;
  occurred: boolean;
  month: number;
  year: number;
  numberOccurrences: number;
  numberOccurrencesOwnArea: number;
  hectaresBurnedOwnArea: number;
  actedNeighborArea: boolean;
  timesActedNeighborArea: number;
  hectaresBurnedNeighborArea: number;
  hectaresBurnedTotalArea: number;
  cities: NamedEntity[];
  identificationMethodologies: NamedEntity[];
  reasonsOccurrenceOwnArea: NamedEntity[];
  reasonsOccurrenceThirdPartyArea: NamedEntity[];
  supplies: NamedEntity[];
  createdAt: string;
}

export interface NamedEntity {
  id: string;
  name: string;
}
