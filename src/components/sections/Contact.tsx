import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { CONTACT, PERSON } from '@/data/content'
import { asset } from '@/lib/asset'
import { EASE } from '@/lib/ease'
import { useClock } from '@/lib/hooks'
import { Rise } from '@/components/motion/Rise'
import { Settle } from '@/components/motion/Settle'
import { Swap } from '@/components/motion/Swap'
import { Button } from '@/components/ui/Button'
import { ArrowDown, ArrowNE, CheckIcon, DocIcon, GitHubIcon, LinkedInIcon, SendIcon } from '@/components/ui/Icons'

type Status = 'idle' | 'sending' | 'sent' | 'error'
const FIELDS = ['name', 'email', 'message'] as const
type Errors = Partial<Record<(typeof FIELDS)[number], string>>

export default function Contact() {
  const clock = useClock(PERSON.timezone, PERSON.timezoneLabel)
  const formRef = useRef<HTMLFormElement>(null)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Errors>({})

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const read = (k: string) => String(fd.get(k) ?? '').trim()
    const [name, email, need, message] = [read('name'), read('email'), read('need'), read('message')]

    const next: Errors = {}
    if (name.length < 2) next.name = 'Please add your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Please add a valid e-mail.'
    if (message.length < 10) next.message = 'A few words about the project help.'
    setErrors(next)
    const first = FIELDS.find((k) => next[k])
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    if (read('_honey')) {
      setStatus('sent')
      return
    }

    setStatus('sending')
    try {
      const r = await fetch(CONTACT.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, need, message, _subject: `${CONTACT.subject} — ${need}`, _replyto: email, _template: 'table' }),
      })
      const json = (await r.json().catch(() => ({}))) as { success?: string | boolean }
      if (!r.ok || String(json.success) === 'false') throw new Error('send failed')
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  const error = (k: (typeof FIELDS)[number]) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `c-${k}-err` : undefined })
  const note = (k: (typeof FIELDS)[number]) =>
    errors[k] && (
      <span id={`c-${k}-err`} className="error">
        {errors[k]}
      </span>
    )

  return (
    <section id="contact" className="section pt-0" aria-labelledby="contact-title">
      <div className="shell">
        <Settle className="card contact" amount={0.1}>
          <div className="contact-side">
            <p className="eyebrow self-start">Contact</p>
            <Rise as="h2" id="contact-title" text={CONTACT.heading} className="h-section mt-2" />
            <p className="lead mt-4 text-ink-soft">{CONTACT.lead}</p>
            <ul className="mt-7">
              <Row href={PERSON.linkedin} icon={<LinkedInIcon />} label="LinkedIn" value="rahul-rajput-828a71216" />
              <Row href={PERSON.github} icon={<GitHubIcon />} label="GitHub" value="RahulRajput025" />
              <Row href={asset(PERSON.resume)} download icon={<DocIcon />} label="Résumé" value="Download the PDF" />
            </ul>
            <p className="mono-label mt-auto pt-7">
              {PERSON.location}
              {clock ? ` · ${clock}` : ''}
            </p>
          </div>

          <form ref={formRef} onSubmit={onSubmit} noValidate className="contact-form relative" aria-describedby="contact-status">
            {status === 'sending' && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] w-1/3 rounded-full bg-accent [animation:wire_1.4s_var(--ease-in-out-smooth)_infinite]" />}
            <div className="grid gap-5 sm:grid-cols-2">
              <fieldset className="field sm:col-span-2">
                <legend className="mb-2">What do you need?</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {CONTACT.needs.map((n, i) => (
                    <label key={n} className="choice">
                      <input type="radio" name="need" value={n} defaultChecked={i === 0} />
                      <span>{n}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field">
                <label htmlFor="c-name">Name</label>
                <input id="c-name" name="name" type="text" autoComplete="name" required placeholder="Your name" {...error('name')} />
                {note('name')}
              </div>
              <div className="field">
                <label htmlFor="c-email">E-mail</label>
                <input id="c-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" {...error('email')} />
                {note('email')}
              </div>
              <div className="field sm:col-span-2">
                <label htmlFor="c-message">Message</label>
                <textarea id="c-message" name="message" required placeholder="What are we building, and by when?" {...error('message')} />
                {note('message')}
              </div>
              {/* honeypot — hidden from people, filled by bots */}
              <div className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden" aria-hidden="true">
                <label htmlFor="c-honey">Leave this empty</label>
                <input id="c-honey" name="_honey" type="text" tabIndex={-1} autoComplete="off" />
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <Button type="submit" icon={<SendIcon />} swap={false} disabled={status === 'sending' || status === 'sent'} className="disabled:opacity-70 max-sm:w-full">
                {status === 'sending' ? 'Sending…' : status === 'sent' ? 'Sent' : 'Send message'}
              </Button>
              <p id="contact-status" aria-live="polite" className={`text-[length:var(--step--1)] ${status === 'error' ? 'text-err' : 'text-ink-soft'}`}>
                <Swap value={status === 'sent' ? CONTACT.success : status === 'error' ? CONTACT.error : status === 'sending' ? 'Delivering…' : 'I reply by e-mail.'} />
              </p>
            </div>
            <AnimatePresence>
              {status === 'sent' && (
                <motion.span
                  className="absolute right-5 top-5 inline-flex h-12 w-12 items-center justify-center rounded-full bg-live text-ground"
                  initial={{ scale: 1.4, rotate: -10, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE.stamp }}
                  aria-hidden="true"
                >
                  <CheckIcon />
                </motion.span>
              )}
            </AnimatePresence>
          </form>
        </Settle>
      </div>
    </section>
  )
}

function Row({ href, icon, label, value, download }: { href: string; icon: ReactNode; label: string; value: string; download?: boolean }) {
  return (
    <li>
      <a
        href={href}
        {...(download ? { download: '' } : { target: '_blank', rel: 'noopener noreferrer' })}
        className="group flex min-h-16 items-center gap-4 border-b border-rule-strong/60 py-2.5 transition-colors duration-200 hover:text-accent focus-visible:text-accent"
      >
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-rule-strong bg-raise text-ink-soft transition-colors duration-300 group-hover:border-accent group-hover:text-accent">{icon}</span>
        <span className="min-w-0">
          <span className="block text-[length:var(--step--2)] text-ink-mute">{label}</span>
          <span className="block truncate font-semibold">{value}</span>
        </span>
        <span className="ml-auto text-ink-mute transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true">
          {download ? <ArrowDown width={18} height={18} /> : <ArrowNE width={18} height={18} />}
        </span>
      </a>
    </li>
  )
}
