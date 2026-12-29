export type SceneStage = 'hero' | 'gallery' | 'finale'

export interface MemoriesMeta {
  year: string
  heroTitle: string
  heroSubtitle: string
  partnerName?: string
  heroNote?: string
  passcodeHint: string
  passcodeHash: string
}

export interface AudioConfig {
  src: string
  volume: number
  loop: boolean
}

export interface MemoryItem {
  id: string
  image: string
  title: string
  date: string
  location: string
  note: string
}

export interface LetterData {
  greeting: string
  body: string[]
  closing: string
  signature: string
}

export interface IntroConfig {
  strikeHint: string
  lightHint: string
  candleLabels: string[]
}

export interface GatesConfig {
  starsHint: string
  starsQuickHint: string
  lanternHint: string
  lanternQuickHint: string
}

export interface MemoriesData {
  meta: MemoriesMeta
  intro?: IntroConfig
  gates?: GatesConfig
  audio: AudioConfig
  memories: MemoryItem[]
  letter: LetterData
}
