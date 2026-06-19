import { City } from 'src/city/city.entity';

export class CityDTO {
  id: string;
  name: string;

  fromEntity(entity: City): CityDTO {
    const dto = new CityDTO();
    dto.id = entity.id;
    dto.name = entity.name;
    return dto;
  }
}
