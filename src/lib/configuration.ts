import { cabinFinishes, modelName, paints, specifications, wheelFinishes } from '../data/vehicle.ts'
import type { CabinFinish, WheelFinish } from '../data/vehicle.ts'

export interface Configuration {
  paint: number
  wheels: WheelFinish
  cabin: CabinFinish
}

export const STORAGE_KEY = 'bmw-m4.configuration.v1'
export const defaultConfiguration: Configuration = {
  paint: 0,
  wheels: 'silver',
  cabin: 'anthracite',
}

export function parseConfiguration(value: unknown): Configuration | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Record<string, unknown>
  if (candidate.version !== 1) return null
  const paint = paints.findIndex((item) => item.id === candidate.paint)
  const wheels = wheelFinishes.find((item) => item.id === candidate.wheels)
  // Older version-1 builds predate the cabin studio; retain their exterior choices.
  const cabin = cabinFinishes.find((item) => item.id === (candidate.cabin ?? 'anthracite'))
  return paint >= 0 && wheels && cabin ? { paint, wheels: wheels.id, cabin: cabin.id } : null
}

export function serializeConfiguration(configuration: Configuration) {
  return {
    version: 1,
    paint: paints[configuration.paint].id,
    wheels: configuration.wheels,
    cabin: configuration.cabin,
  }
}

export function configurationFromUrl(search: string): Configuration | null {
  const parameters = new URLSearchParams(search)
  if (!parameters.has('paint') && !parameters.has('wheels') && !parameters.has('cabin')) return null
  return parseConfiguration({
    version: 1,
    paint: parameters.get('paint') ?? paints[0].id,
    wheels: parameters.get('wheels') ?? 'silver',
    cabin: parameters.get('cabin') ?? 'anthracite',
  })
}

export function buildShareUrl(configuration: Configuration, href: string): string {
  const url = new URL(href)
  url.searchParams.set('paint', paints[configuration.paint].id)
  url.searchParams.set('wheels', configuration.wheels)
  url.searchParams.set('cabin', configuration.cabin)
  url.hash = 'configure'
  return url.toString()
}

export function buildSummary(configuration: Configuration): string {
  const paint = paints[configuration.paint]
  const wheels = wheelFinishes.find((item) => item.id === configuration.wheels)!
  return [
    `${modelName} — Your build`,
    '',
    `Exterior: ${paint.name} (${paint.label})`,
    `Wheel finish: ${wheels.name}`,
    `Concept cabin: ${cabinFinishes.find((item) => item.id === configuration.cabin)!.name}`,
    '',
    'SPECIFICATIONS',
    ...specifications.map(([label, value]) => `${label}: ${value}`),
    '',
    'Independent visual concept. Not an order, quotation or booking.',
    'Specifications and available finishes vary by market. Confirm details with an official BMW dealer.',
  ].join('\n')
}
