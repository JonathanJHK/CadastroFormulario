import { IdentificationMethodology } from 'src/identification-methodology/identification-methodology.entity';

export class IdentificationMethodologyDTO {
  id: string;
  name: string;

  fromEntity(entity: IdentificationMethodology): IdentificationMethodologyDTO {
    const dto = new IdentificationMethodologyDTO();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}
