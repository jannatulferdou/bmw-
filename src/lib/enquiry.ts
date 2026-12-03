import { buildSummary } from './configuration.ts'
import type { Configuration } from './configuration.ts'

export interface Enquiry {
  name: string
  email: string
  city: string
  date: string
  time: 'morning' | 'afternoon'
  notes: string
}
export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>

export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function validateEnquiry(value: Enquiry, today = localDate()): EnquiryErrors {
  const errors: EnquiryErrors = {}
  if (value.name.trim().length < 2 || value.name.length > 80)
    errors.name = 'Enter your name (2–80 characters).'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim()) || value.email.length > 254)
    errors.email = 'Enter a valid email address.'
  if (value.city.trim().length < 2 || value.city.length > 100)
    errors.city = 'Enter your city (2–100 characters).'
  const parsed = new Date(`${value.date}T12:00:00`)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    !Number.isFinite(parsed.getTime()) ||
    localDate(parsed) !== value.date ||
    value.date < today
  )
    errors.date = 'Choose today or a future date.'
  if (!['morning', 'afternoon'].includes(value.time)) errors.time = 'Choose a preferred time.'
  if (value.notes.length > 600) errors.notes = 'Keep your message within 600 characters.'
  return errors
}

export function enquirySummary(enquiry: Enquiry, configuration: Configuration): string {
  return [
    'TEST-DRIVE ENQUIRY — NOT SENT',
    'Send this request to your chosen dealer. Availability must be confirmed by the dealer.',
    '',
    `Name: ${enquiry.name.trim()}`,
    `Email: ${enquiry.email.trim()}`,
    `City: ${enquiry.city.trim()}`,
    `Preferred date: ${enquiry.date}`,
    `Preferred time: ${enquiry.time}`,
    `Notes: ${enquiry.notes.trim() || 'None'}`,
    '',
    buildSummary(configuration),
  ].join('\n')
}
