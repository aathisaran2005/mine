import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import type { MemoriesMeta } from '../types'

interface PasscodeGateProps {
  meta: MemoriesMeta
  onUnlock: () => void
  onPrimeAudio?: () => void
  onCancelAudio?: () => void
  onStartAudio: () => void
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function PasscodeGate({ meta, onUnlock, onPrimeAudio, onCancelAudio, onStartAudio }: PasscodeGateProps) {
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (checking) return

    const trimmed = input.trim()
    if (!trimmed) {
      setError('Please enter the passcode.')
      return
    }

    setChecking(true)
    setError('')
    onPrimeAudio?.()

    try {
      const hash = await sha256Hex(trimmed)
      if (hash === meta.passcodeHash.toLowerCase()) {
        onStartAudio()
        onUnlock()
      } else {
        onCancelAudio?.()
        setError('That passcode does not match. Please try again.')
        setInput('')
      }
    } catch {
      onCancelAudio?.()
      setError('Unable to verify passcode in this browser.')
    } finally {
      setChecking(false)
    }
  }

  return (
    <section className="safe-area-pad flex min-h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_38%,rgba(28,32,56,0.55),#070913_68%)] transition-opacity duration-700">
      <div className="glass-smoked lux-enter w-full max-w-sm rounded-3xl p-7 sm:p-8">
        <div className="hairline-gold mb-6" aria-hidden="true" />
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/35 bg-gradient-to-b from-gold/18 to-gold/5 text-gold shadow-[inset_0_1px_0_rgba(255,248,225,0.28),0_8px_22px_rgba(0,0,0,0.4)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mb-2 text-xs font-normal tracking-[0.2em] text-gold uppercase">
            {meta.year}
          </p>
          <h1 className="font-serif text-3xl font-normal tracking-tight text-ivory">
            {meta.heroTitle}
          </h1>
          <p className="mt-2.5 text-sm text-ivory/75">{meta.passcodeHint}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5" noValidate>
          <label htmlFor="passcode-input" className="sr-only">
            Passcode
          </label>
          <input
            id="passcode-input"
            type="password"
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              if (error) setError('')
            }}
            placeholder="Enter passcode"
            autoComplete="off"
            autoFocus
            className="min-h-[48px] w-full rounded-xl border border-white/14 bg-[#050710]/80 px-4 py-3 text-center text-base tracking-[0.22em] text-ivory shadow-[inset_0_2px_10px_rgba(0,0,0,0.55)] placeholder:tracking-normal placeholder:text-ivory/40 focus:border-gold/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/35"
          />

          <button
            type="submit"
            disabled={checking}
            className="btn-champagne min-h-[48px] w-full cursor-pointer rounded-xl px-5 py-3 text-sm font-normal tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {checking ? 'Checking…' : 'Unlock'}
          </button>

          <p
            role="alert"
            aria-live="polite"
            className={`min-h-[1.25rem] text-center text-xs text-gold/90 transition-opacity duration-500 ${
              error ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {error || ' '}
          </p>
        </form>
      </div>
    </section>
  )
}
