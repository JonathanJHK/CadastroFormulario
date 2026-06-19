export interface iDashboard {
  numberOccurrences: number;
  numberOccurrencesOwnArea: number;
  hectaresBurnedOwnArea: number;
  hectaresBurnedTotalArea: number;
  hectaresBurnedNeighborArea: number;
  timesActedNeighborArea: number;
  totalAnswered: number;
  monthlyOccurrences: { month: number; total: number }[];
  hectaresByMonth: { month: number; hectaresOwnArea: number; hectaresNeighborArea: number }[];
  ocorrencesByAreaType: { label: string; value: number }[];
  hectaresByAreaType: { label: string; hectares: number }[];
}
