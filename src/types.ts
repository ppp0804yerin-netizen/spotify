export interface Track {
  id: string;
  rank: number;
  title: string;
  artist: string;
  album: string;
  genre: string;
  bpm: number;
  scale: string;
  energy: number;
  bgGradient: string;
  accentColor: string;
  streams: string;
  coverUrl?: string;
  spotifyUri?: string;
}

export type PageId = 'home' | 'features' | 'chart' | 'pricing' | 'support';

export type EqPreset = 'flat' | 'bass' | 'vocal' | 'spatial';

export type QualityMode = 'standard' | 'lossless';

export interface Plan {
  id: string;
  name: string;
  nameKo: string;
  monthlyPrice: number;
  yearlyPrice: number;
  accounts: string;
  perPersonNote?: string;
  badge?: string;
  badgeType?: 'popular' | 'discount' | 'student';
  features: string[];
}

export type FeatureStepId = 1 | 2 | 3;

export interface FeatureStep {
  step: FeatureStepId;
  title: string;
  headline: string;
  description: string;
  quote: string;
  keyPoints: string[];
}

export interface LyricsLine {
  time: number | null;
  text: string;
}

export interface TrackLyrics {
  source: 'demo' | 'none';
  synced: boolean;
  lines: LyricsLine[];
  durationSec?: number;
  demoTitle?: string;
}
