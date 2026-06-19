import { ReasonFireOccurrence } from 'src/reason-fire-occurrence/reason-fire-occurrence.entity';

export class ReasonFireOccurrenceDTO {
  id: string;
  name: string;

  fromEntity(entity: ReasonFireOccurrence): ReasonFireOccurrenceDTO {
    const dto = new ReasonFireOccurrenceDTO();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}
