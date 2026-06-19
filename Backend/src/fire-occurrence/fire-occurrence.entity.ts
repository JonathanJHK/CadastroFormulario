import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn
} from 'typeorm';
import Auditable from 'src/config/auditable';
import { ReasonFireOccurrence } from 'src/reason-fire-occurrence/reason-fire-occurrence.entity';
import { Supply } from 'src/supply/supply.entity';
import { City } from 'src/city/city.entity';
import { IdentificationMethodology } from 'src/identification-methodology/identification-methodology.entity';

@Entity()
export class FireOccurrence extends Auditable {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  responsibleName: string;

  @Column()
  companyName: string;

  @Column()
  occurred: boolean;

  @Column()
  month: number;

  @Column()
  year: number;

  @Column({ nullable: true })
  numberOccurrences: number;

  @Column({ nullable: true })
  numberOccurrencesOwnArea: number;

  @Column({ nullable: true })
  hectaresBurnedOwnArea: number;

  @Column({ nullable: true })
  actedNeighborArea: boolean;

  @Column({ nullable: true })
  timesActedNeighborArea: number;

  @Column({ nullable: true })
  hectaresBurnedNeighborArea: number;

  @Column({ nullable: true })
  hectaresBurnedTotalArea: number;

  @ManyToMany(
    () => ReasonFireOccurrence,
    (reasonFireOccurrence) => reasonFireOccurrence.reasonOccurrenceOwnArea
  )
  @JoinTable({
    name: 'reason_occurrence_own_area',
    joinColumn: { name: 'fire_occurrence_id' },
    inverseJoinColumn: { name: 'reason_fire_occurrence_id' }
  })
  reasonOccurrenceOwnArea: ReasonFireOccurrence[];

  @ManyToMany(
    () => ReasonFireOccurrence,
    (reasonFireOccurrence) =>
      reasonFireOccurrence.reasonOccurrenceThirdPartyArea
  )
  @JoinTable({
    name: 'reason_occurrence_third_party_area',
    joinColumn: { name: 'fire_occurrence_id' },
    inverseJoinColumn: { name: 'reason_fire_occurrence_id' }
  })
  reasonOccurrenceThirdPartyArea: ReasonFireOccurrence[];

  @Column({ nullable: true })
  totalNumberAreaBurnedDuringOccurrence: number;

  @ManyToMany(() => Supply, (supply) => supply.fireOccurrence)
  @JoinTable({
    name: 'supplies_used_combat',
    joinColumn: { name: 'fire_occurrence_id' },
    inverseJoinColumn: { name: 'supply_id' }
  })
  supplyUsedCombat: Supply[];

  @ManyToMany(() => City, (city) => city.fireOccurrence)
  @JoinTable({
    name: 'cities_affected',
    joinColumn: { name: 'fire_occurrence_id' },
    inverseJoinColumn: { name: 'city_id' }
  })
  cityAffected: City[];

  @ManyToMany(
    () => IdentificationMethodology,
    (identificationMethodology) => identificationMethodology.fireOccurrence
  )
  @JoinTable({
    name: 'fire_identification_methodologies',
    joinColumn: { name: 'fire_occurrence_id' },
    inverseJoinColumn: { name: 'identification_methodology_id' }
  })
  fireIdentificationMethodology: IdentificationMethodology[];
}
