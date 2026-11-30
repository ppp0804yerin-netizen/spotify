import { LyricsLine, Track, TrackLyrics } from '../types';

const demoLyricsCache = new Map<string, TrackLyrics>();

/**
 * 저작권 보호를 위해 실제 곡의 가사 원문이나 외부 가사 API(lrclib 등)를 불러오지 않습니다.
 * 대신 Web Audio 사운드 데모와 1:1 속도로 동기화되는 무저작권 가상 데모 문구/구간 큐를 제공합니다.
 */
function buildVirtualDemoLines(track: Track): LyricsLine[] {
  const bpm = track.bpm || 115;
  const barSec = (60 / bpm) * 4;
  const step = Math.max(2.2, Math.min(3.4, barSec * 1.15));

  const isUpbeat = bpm >= 120 || track.energy >= 85;
  const isChill =
    track.genre.toLowerCase().includes('ballad') ||
    track.genre.toLowerCase().includes('folk') ||
    track.genre.toLowerCase().includes('r&b') ||
    bpm <= 105;

  const moodPhrases = isUpbeat
    ? [
        `[${track.bpm} BPM] 경쾌한 신스 리듬으로 가상 데모가 시작됩니다`,
        '네온 빛 도시의 밤공기 사이로 비트 리듬이 울려 퍼져요',
        '이 문구는 저작권 보호를 위한 오리지널 가상 데모 문구입니다',
        '하단 플레이어에서 128k 일반과 24-bit 무손실 필터 차이를 비교해 보세요',
        '각 줄을 클릭하면 Web Audio 사운드 데모가 해당 구간으로 이동합니다',
        '3-Band EQ 프리셋(Bass+, Vocal, Spatial 3D)을 실시간으로 전환해 보세요',
        '밤하늘을 가르는 신스 아르페지오가 템포에 맞춰 이어집니다',
        '실제 원곡 음원과 한국어 가사 원문은 Spotify 공식 앱에서 확인하세요',
        '가상 가사 카드를 열어 원하는 1~3줄을 이미지로 저장할 수 있어요',
        '30초 데모가 끝나면 싱크 타임라인이 현재 위치에서 자연스럽게 멈춥니다',
      ]
    : isChill
    ? [
        `[${track.bpm} BPM] 잔잔한 코드 패드로 가상 데모가 시작됩니다`,
        '고요한 새벽 창가에 번지는 따뜻한 멜로디를 느껴보세요',
        '이 문구는 저작권 보호를 위한 오리지널 가상 데모 문구입니다',
        '하단 플레이어에서 128k 일반과 24-bit 무손실 필터 차이를 비교해 보세요',
        '각 줄을 클릭하면 Web Audio 사운드 데모가 해당 구간으로 이동합니다',
        'Vocal 또는 Spatial 3D 이퀄라이저로 공간감 변화를 체험해 보세요',
        '부드러운 베이스 라인과 코드 진행이 템포에 맞춰 흐릅니다',
        '실제 원곡 음원과 한국어 가사 원문은 Spotify 공식 앱에서 확인하세요',
        '가상 가사 카드를 열어 원하는 1~3줄을 이미지로 저장할 수 있어요',
        '30초 데모가 끝나면 싱크 타임라인이 현재 위치에서 자연스럽게 멈춥니다',
      ]
    : [
        `[${track.bpm} BPM] ${track.scale} 스케일 기반 사운드 데모가 시작됩니다`,
        '밸런스 잡힌 베이스와 멜로디 라인이 공간을 채워줍니다',
        '이 문구는 저작권 보호를 위한 오리지널 가상 데모 문구입니다',
        '하단 플레이어에서 128k 일반과 24-bit 무손실 필터 차이를 비교해 보세요',
        '각 줄을 클릭하면 Web Audio 사운드 데모가 해당 구간으로 이동합니다',
        '3-Band EQ 프리셋을 바꿔가며 음색 변화를 실시간으로 확인해 보세요',
        '트랙의 템포와 에너지 수치에 맞춰 신스 아르페지오가 연주됩니다',
        '실제 원곡 음원과 한국어 가사 원문은 Spotify 공식 앱에서 확인하세요',
        '가상 가사 카드를 열어 원하는 1~3줄을 이미지로 저장할 수 있어요',
        '30초 데모가 끝나면 싱크 타임라인이 현재 위치에서 자연스럽게 멈춥니다',
      ];

  return moodPhrases.map((text, idx) => ({
    time: Number((idx * step).toFixed(2)),
    text,
  }));
}

export async function fetchTrackLyrics(track: Track): Promise<TrackLyrics> {
  const cacheKey = track.spotifyUri || `${track.rank}-${track.title}`;
  const cached = demoLyricsCache.get(cacheKey);
  if (cached) return cached;

  const lines = buildVirtualDemoLines(track);
  const output: TrackLyrics = {
    source: 'demo',
    synced: true,
    lines,
    durationSec: 30,
    demoTitle: `${track.title} — 가상 데모 트랙`,
  };

  demoLyricsCache.set(cacheKey, output);
  return output;
}

export function getSpotifyTrackUrl(track: Track): string {
  if (track.spotifyUri && track.spotifyUri.startsWith('spotify:track:')) {
    const id = track.spotifyUri.replace('spotify:track:', '');
    return `https://open.spotify.com/track/${id}`;
  }
  return 'https://open.spotify.com/playlist/37i9dQZEVXbJZGli0rRP3r';
}
