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
    <section className="safe-area-pad flex min-h-full w-full items-center justify-center bg-midnight transition-opacity duration-700">
      <div className="w-full max-w-sm rounded-2xl border border-gold/25 bg-white/[0.06] p-7 shadow-2xl backdrop-blur-md transition-opacity duration-700 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-gold/30 bg-gold/10 text-gold">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mb-2 text-xs font-normal tracking-[0.16em] text-gold uppercase">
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
            className="min-h-[44px] w-full rounded-xl border border-white/15 bg-midnight/60 px-4 py-3 text-center text-base tracking-wider text-ivory placeholder:tracking-normal placeholder:text-ivory/45 focus:border-gold/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
          />

          <button
            type="submit"
            disabled={checking}
            className="min-h-[44px] w-full cursor-pointer rounded-xl border border-gold/50 bg-gold/90 px-5 py-3 text-sm font-normal tracking-wide text-midnight transition-colors duration-300 hover:bg-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 disabled:cursor-not-allowed disabled:opacity-60"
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
