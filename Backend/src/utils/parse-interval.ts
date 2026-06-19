export function convertIntervalToCron(interval: string): string {
  const num = parseInt(interval, 10);
  const unit = interval.replace(/[0-9]/g, '');

  switch (unit) {
    case 's':
      return `*/${num} * * * * *`; // a cada N segundos
    case 'm':
      return `0 */${num} * * * *`; // a cada N minutos
    case 'h':
      return `0 0 */${num} * * *`; // a cada N horas
    case 'd':
      return `0 0 */${num} * *`; // a cada N dias
    case 'w':
      return `0 0 * * ${num % 7}`; // dia da semana (0=Domingo)
    case 'M':
      return `0 0 1 */${num} *`; // a cada N meses, no dia 1
    default:
      throw new Error('Invalid interval format');
  }
}
