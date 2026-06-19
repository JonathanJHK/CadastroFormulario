import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import Auditable from 'src/config/auditable';
import { FireOccurrence } from 'src/fire-occurrence/fire-occurrence.entity';

@Entity()
export class ReasonFireOccurrence extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToMany(
    () => FireOccurrence,
    (fireOccurrence) => fireOccurrence.reasonOccurrenceOwnArea
  )
  reasonOccurrenceOwnArea: FireOccurrence[];

  @ManyToMany(
    () => FireOccurrence,
    (fireOccurrence) => fireOccurrence.reasonOccurrenceThirdPartyArea
  )
  reasonOccurrenceThirdPartyArea: FireOccurrence[];
}
