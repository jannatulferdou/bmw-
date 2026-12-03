import { useRef, useState } from 'react'
import { Download, CalendarDays } from 'lucide-react'
import type { Configuration } from '../lib/configuration'
import { buildSummary } from '../lib/configuration'
import { enquirySummary, localDate, validateEnquiry } from '../lib/enquiry'
import type { Enquiry, EnquiryErrors } from '../lib/enquiry'
import { downloadText } from '../lib/download'
import { officialModelUrl } from '../data/vehicle'

const initialEnquiry: Enquiry = {
  name: '',
  email: '',
  city: '',
  date: '',
  time: 'morning',
  notes: '',
}

export function TestDriveEnquiry({ configuration }: { configuration: Configuration }) {
  const [enquiry, setEnquiry] = useState<Enquiry>(initialEnquiry)
  const [errors, setErrors] = useState<EnquiryErrors>({})
  const [review, setReview] = useState<{ enquiry: Enquiry; configuration: Configuration } | null>(
    null,
  )
  const [message, setMessage] = useState('')
  const reviewHeading = useRef<HTMLHeadingElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const setField = <K extends keyof Enquiry>(key: K, value: Enquiry[K]) => {
    setEnquiry((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: undefined }))
  }
  const describe = (key: keyof Enquiry) => (errors[key] ? `enquiry-${key}-error` : undefined)
  const error = (key: keyof Enquiry) =>
    errors[key] && (
      <span className="field-error" id={`enquiry-${key}-error`}>
        {errors[key]}
      </span>
    )

  return (
    <section id="test-drive" className="enquiry-section section-pad">
      <div className="enquiry-intro">
        <div className="eyebrow">
          <span className="blue-line" /> YOUR NEXT CHAPTER
        </div>
        <h2>
          THE ROAD
          <br />
          <span>IS CALLING.</span>
        </h2>
        <p>
          Take your build into the real world. Prepare a test-drive enquiry to share with your
          preferred dealer.
        </p>
        <div className="enquiry-explanation">
          <CalendarDays size={24} />
          <div>
            <h3>Your drive. Your schedule.</h3>
            <p>
              Choose a preferred day and time. Download the enquiry, then contact a dealer to
              confirm availability.
            </p>
          </div>
        </div>
        <a href={officialModelUrl} target="_blank" rel="noreferrer" className="text-link">
          Explore official BMW dealer options
        </a>
      </div>
      <div className="enquiry-card">
        {review ? (
          <div className="enquiry-review">
            <span className="eyebrow">REVIEW YOUR REQUEST</span>
            <h3 ref={reviewHeading} tabIndex={-1}>
              Your enquiry is ready.
            </h3>
            <p>
              Nothing has been sent or booked. Download this request and share it with your chosen
              dealer.
            </p>
            <dl>
              <div>
                <dt>Name</dt>
                <dd>{review.enquiry.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{review.enquiry.email}</dd>
              </div>
              <div>
                <dt>City</dt>
                <dd>{review.enquiry.city}</dd>
              </div>
              <div>
                <dt>Preferred visit</dt>
                <dd>
                  {review.enquiry.date} · {review.enquiry.time}
                </dd>
              </div>
            </dl>
            <details>
              <summary>View configuration and message</summary>
              <pre>{buildSummary(review.configuration)}</pre>
              <p>{review.enquiry.notes || 'No additional message.'}</p>
            </details>
            <div className="build-actions">
              <button
                className="primary-button"
                onClick={() => {
                  downloadText(
                    'bmw-m4-test-drive-enquiry.txt',
                    enquirySummary(review.enquiry, review.configuration),
                  )
                  setMessage('Enquiry downloaded. Contact your dealer to arrange the test drive.')
                }}
              >
                <Download size={18} /> Download enquiry
              </button>
              <button
                className="quiet-button"
                onClick={() => {
                  setReview(null)
                  setMessage('')
                  requestAnimationFrame(() => nameInput.current?.focus())
                }}
              >
                Edit enquiry
              </button>
            </div>
            <p role="status" className="form-message">
              {message}
            </p>
          </div>
        ) : (
          <form
            noValidate
            aria-label="Test-drive enquiry"
            onSubmit={(event) => {
              event.preventDefault()
              const validation = validateEnquiry(enquiry)
              setErrors(validation)
              const firstError = Object.keys(validation)[0]
              if (firstError) {
                ;(event.currentTarget.elements.namedItem(firstError) as HTMLElement | null)?.focus()
                return
              }
              setReview({ enquiry: { ...enquiry }, configuration: { ...configuration } })
              requestAnimationFrame(() => reviewHeading.current?.focus())
            }}
          >
            <h3>Plan a test drive</h3>
            <p className="fine-print">
              Prepare a request. Your details stay in this page and are not stored or transmitted.
            </p>
            <div className="enquiry-fields">
              <label>
                <span id="enquiry-name-label">Full name</span>
                <input
                  ref={nameInput}
                  name="name"
                  aria-labelledby="enquiry-name-label"
                  autoComplete="name"
                  required
                  maxLength={80}
                  value={enquiry.name}
                  onChange={(event) => setField('name', event.target.value)}
                  aria-invalid={!!errors.name}
                  aria-describedby={describe('name')}
                />
                {error('name')}
              </label>
              <label>
                <span id="enquiry-email-label">Email address</span>
                <input
                  name="email"
                  aria-labelledby="enquiry-email-label"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={enquiry.email}
                  onChange={(event) => setField('email', event.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={describe('email')}
                />
                {error('email')}
              </label>
              <label>
                <span id="enquiry-city-label">City</span>
                <input
                  name="city"
                  aria-labelledby="enquiry-city-label"
                  autoComplete="address-level2"
                  required
                  maxLength={100}
                  value={enquiry.city}
                  onChange={(event) => setField('city', event.target.value)}
                  aria-invalid={!!errors.city}
                  aria-describedby={describe('city')}
                />
                {error('city')}
              </label>
              <label>
                <span id="enquiry-date-label">Preferred date</span>
                <input
                  name="date"
                  aria-labelledby="enquiry-date-label"
                  type="date"
                  min={localDate()}
                  required
                  value={enquiry.date}
                  onChange={(event) => setField('date', event.target.value)}
                  aria-invalid={!!errors.date}
                  aria-describedby={describe('date')}
                />
                {error('date')}
              </label>
              <label>
                <span id="enquiry-time-label">Preferred time</span>
                <select
                  name="time"
                  aria-labelledby="enquiry-time-label"
                  value={enquiry.time}
                  onChange={(event) => setField('time', event.target.value as Enquiry['time'])}
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                </select>
              </label>
              <label className="full-field">
                Message <span className="optional-label">Optional</span>
                <textarea
                  name="notes"
                  rows={3}
                  maxLength={600}
                  value={enquiry.notes}
                  onChange={(event) => setField('notes', event.target.value)}
                  aria-invalid={!!errors.notes}
                  aria-describedby={describe('notes')}
                />
                {error('notes')}
              </label>
            </div>
            <button type="submit" className="primary-button">
              Review enquiry
            </button>
            <p className="fine-print">
              Your current paint, wheel and cabin choices will be included. A dealer must confirm
              your appointment.
            </p>
          </form>
        )}
      </div>
    </section>
  )
}
