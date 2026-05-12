import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Русское склонение по числительному.
 * pluralize(1, 'запись', 'записи', 'записей') → 'запись'
 * pluralize(3, 'запись', 'записи', 'записей') → 'записи'
 * pluralize(11, 'запись', 'записи', 'записей') → 'записей'
 */
export function pluralize(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return few
  return many
}
