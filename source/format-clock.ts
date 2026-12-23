const twoDigitFormatter = new Intl.NumberFormat('pt-BR', { minimumIntegerDigits: 2 });

export function formatClock({ hour, minute }: ClockTime): string {
  return `${twoDigitFormatter.format(hour)}:${twoDigitFormatter.format(minute)}`;
}

export function formatSpokenClock({ hour, minute }: ClockTime): string {
  return minute === 0 ? `${hour}h` : `${hour}h${twoDigitFormatter.format(minute)}`;
}

type ClockTime = { hour: number; minute: number };
