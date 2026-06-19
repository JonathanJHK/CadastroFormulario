import { Supply } from 'src/supply/supply.entity';

export class SupplyDTO {
  id: string;
  name: string;

  fromEntity(entity: Supply): SupplyDTO {
    const dto = new SupplyDTO();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}
