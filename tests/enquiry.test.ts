import assert from 'node:assert/strict'
import { test } from 'node:test'
import { enquirySummary, validateEnquiry } from '../src/lib/enquiry.ts'
import type { Enquiry } from '../src/lib/enquiry.ts'

const valid: Enquiry = {
  name: 'Test Driver',
  email: 'driver@example.com',
  city: 'Dhaka',
  date: '2030-04-15',
  time: 'morning',
  notes: 'Please contact me about availability.',
}
test('enquiries reject invalid contact details, past dates and impossible dates', () => {
  assert.deepEqual(validateEnquiry(valid, '2030-04-14'), {})
  assert.ok(validateEnquiry({ ...valid, date: '2030-02-31' }, '2030-01-01').date)
  assert.ok(validateEnquiry({ ...valid, date: '2030-04-13' }, '2030-04-14').date)
  assert.ok(validateEnquiry({ ...valid, name: ' ', email: 'bad@', city: '' }, '2030-04-14').email)
  assert.ok(validateEnquiry({ ...valid, notes: 'x'.repeat(601) }, '2030-04-14').notes)
})
test('download includes contact details, configuration and an explicit unsent status', () => {
  const summary = enquirySummary(valid, { paint: 0, wheels: 'silver', cabin: 'cognac' })
  assert.match(summary, /NOT SENT/)
  assert.match(summary, /driver@example.com/)
  assert.match(summary, /Cognac/)
  assert.match(summary, /Portimao Blue/)
})
