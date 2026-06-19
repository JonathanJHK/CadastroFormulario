import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'repeatInterval'
})
export class RepeatIntervalPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '-';

    const num = parseInt(value, 10);
    const unit = value.replace(/[0-9]/g, '').toLowerCase();

    const unitMap: Record<string, string> = {
      s: 'segundo(s)',
      m: 'minuto(s)',
      h: 'hora(s)',
      d: 'dia(s)',
      w: 'semana(s)',
      M: 'mês(es)'
    };

    const label = unitMap[unit];
    if (!label || isNaN(num)) return value;

    return `A cada ${num} ${label}`;
  }
}
