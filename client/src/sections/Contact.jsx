import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowUp, ArrowUpRight, LoaderCircle, Phone } from 'lucide-react'
import { Link } from 'react-router'
import { profile } from '../config/profile'
import { CV, Socials } from '../components/Controls'
import { api } from './Github'
const fields = { name: [2, 90], email: [3, 254], subject: [3, 140], message: [10, 4000] }
const draftOnly = import.meta.env.VITE_CONTACT_MODE === 'mailto'
const usesFormSubmit = import.meta.env.VITE_CONTACT_MODE === 'formsubmit'
export default function Contact() {
  const { t, i18n } = useTranslation()
  const [state, set] = useState(''),
    [errors, validate] = useState([]),
    [url, mail] = useState('mailto:' + profile.email)
  async function submit(event) {
    event.preventDefault()
    if (state === 'sending') return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const invalid = Object.keys(fields).filter(
      (k) => data[k].trim().length < fields[k][0] || !form.elements[k].validity.valid,
    )
    validate(invalid)
    if (invalid.length) {
      set('invalid')
      form.elements[invalid[0]].focus()
      return
    }
    const draft =
      'mailto:' +
      profile.email +
      '?subject=' +
      encodeURIComponent(data.subject) +
      '&body=' +
      encodeURIComponent(data.message + '\n\n' + data.name + ' · ' + data.email)
    mail(draft)
    if (draftOnly) {
      set('draft')
      window.location.href = draft
      return
    }
    set('sending')
    try {
      const response = await fetch(api + '/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept-Language': i18n.language },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(usesFormSubmit ? 55000 : 20000),
      })
      const result = await response.json()
      if (response.ok && result.code === 'sent') {
        set('sent')
        form.reset()
      } else {
        set(
          ['invalid', 'stored', 'limited', 'large', 'unavailable'].includes(result.code)
            ? result.code
            : 'failed',
        )
        validate(result.fields || [])
      }
    } catch {
      set('failed')
    }
  }
  return (
    <section id="contact" className="section frame">
      <h2 className="reveal">
        {t('contact')}
        <em>.</em>
      </h2>
      <div className="double">
        <div className="reveal">
          <a href={'mailto:' + profile.email} className="email">
            {profile.email} <ArrowUpRight />
          </a>
          <a className="phone" href={'tel:' + profile.phone.replaceAll(' ', '')}>
            <Phone size={19} aria-hidden="true" />
            <span dir="ltr">{profile.phone}</span>
          </a>
          <Socials />
          <CV />
        </div>
        <form
          noValidate
          onSubmit={submit}
          onInput={(event) => {
            if (state === 'invalid') validate(errors.filter((name) => name !== event.target.name))
            else if (state && state !== 'sending') {
              set('')
              validate([])
            }
          }}
        >
          <input
            name="website"
            className="trap"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />
          {Object.entries(fields).map(([k, [min, max]]) => {
            const Field = k === 'message' ? 'textarea' : 'input',
              error = errors.includes(k)
            return (
              <label key={k}>
                {t('fields.' + k)}
                <Field
                  name={k}
                  autoComplete={['email', 'name'].includes(k) ? k : 'off'}
                  required
                  readOnly={state === 'sending'}
                  minLength={min}
                  maxLength={max}
                  type={k === 'email' ? 'email' : undefined}
                  rows={4}
                  aria-invalid={error}
                  aria-describedby={error ? 'err-' + k : undefined}
                />
                {error && <small id={'err-' + k}>{t('errors.' + k)}</small>}
              </label>
            )
          })}
          {usesFormSubmit && <p className="delivery-note">{t('deliveryNote')}</p>}
          <button type="submit" className="btn primary magnetic" disabled={state === 'sending'}>
            {state === 'sending' ? (
              <>
                {t('sending')}
                <LoaderCircle className="animate-spin" />
              </>
            ) : (
              <>
                {t(draftOnly ? 'openEmail' : 'send')}
                <ArrowUpRight size={20} />
              </>
            )}
          </button>
          <div role="status">
            {state && state !== 'sending' && (
              <p>
                {t('status.' + state)}{' '}
                {state === 'draft' ? (
                  <a href={url}>{profile.email}</a>
                ) : (
                  state !== 'sent' && state !== 'invalid' && <a href={url}>{t('direct')} ↗</a>
                )}
              </p>
            )}
          </div>
        </form>
      </div>
      <footer>
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <Link to={'/' + i18n.language + '#home'}>
          {t('top')} <ArrowUp size={17} />
        </Link>
      </footer>
    </section>
  )
}
