import Auditable from 'src/config/auditable';
import { FireOccurrence } from 'src/fire-occurrence/fire-occurrence.entity';
import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class City extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  @ManyToMany(
    () => FireOccurrence,
    (fireOccurrence) => fireOccurrence.cityAffected
  )
  fireOccurrence: FireOccurrence;
}
