import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import Auditable from 'src/config/auditable';
import { FireOccurrence } from 'src/fire-occurrence/fire-occurrence.entity';

@Entity()
export class IdentificationMethodology extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToMany(
    () => FireOccurrence,
    (fireOccurrence) => fireOccurrence.supplyUsedCombat
  )
  fireOccurrence: FireOccurrence;
}
