import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Check,
  Copy,
  Download,
  ExternalLink,
  Maximize2,
  MicVocal,
  Minimize2,
  Pause,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  Sliders,
  Type,
  X,
} from 'lucide-react';
import { EqPreset, LyricsLine, QualityMode, Track, TrackLyrics } from '../types';
import { fetchTrackLyrics, getSpotifyTrackUrl } from '../utils/lyricsService';

interface LyricsPanelProps {
  track: Track | null;
  isOpen: boolean;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  eqPreset: EqPreset;
  qualityMode: QualityMode;
  onTogglePlay: () => void;
  onSeekAndPlay: (seconds: number) => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onChangeEq: (preset: EqPreset) => void;
  onChangeQualityMode: (mode: QualityMode) => void;
  onClose: () => void;
  onOpenTrial: () => void;
}

type FontSize = 'sm' | 'md' | 'lg';

const EQ_OPTIONS: { id: EqPreset; label: string }[] = [
  { id: 'flat', label: 'Original' },
  { id: 'bass', label: 'Bass+' },
  { id: 'vocal', label: 'Vocal' },
  { id: 'spatial', label: 'Spatial 3D' },
];

function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let current = '';

  for (const ch of chars) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export const LyricsPanel: React.FC<LyricsPanelProps> = ({
  track,
  isOpen,
  isPlaying,
  currentTime,
  duration,
  eqPreset,
  qualityMode,
  onTogglePlay,
  onSeekAndPlay,
  onPrevTrack,
  onNextTrack,
  onChangeEq,
  onChangeQualityMode,
  onClose,
  onOpenTrial,
}) => {
  const [lyrics, setLyrics] = useState<TrackLyrics | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [fontSize, setFontSize] = useState<FontSize>('md');
  const [isStageMode, setIsStageMode] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [selectedLineIdx, setSelectedLineIdx] = useState<number | null>(null);
  const [anchorSongTime, setAnchorSongTime] = useState<number>(0);
  const [anchorAudioTime, setAnchorAudioTime] = useState<number>(0);
  const [isCardStudioOpen, setIsCardStudioOpen] = useState(false);
  const [cardSelectedLines, setCardSelectedLines] = useState<number[]>([]);
  const [copiedCardText, setCopiedCardText] = useState(false);
  const [imgError, setImgError] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const activeLineRef = useRef<HTMLButtonElement | null>(null);
  const manualClickLockRef = useRef<number>(0);
  const lastSongTimeRef = useRef<number>(0);

  useEffect(() => {
    setImgError(false);
    setSelectedLineIdx(null);
    setAnchorSongTime(0);
    setAnchorAudioTime(0);
    lastSongTimeRef.current = 0;
    setIsCardStudioOpen(false);
    setCardSelectedLines([]);
    setCopiedCardText(false);
  }, [track?.rank]);

  useEffect(() => {
    if (!track || !isOpen) return;

    let cancelled = false;
    setIsLoading(true);
    setLyrics(null);
    setSelectedLineIdx(null);
    setAnchorSongTime(0);
    setAnchorAudioTime(0);
    lastSongTimeRef.current = 0;

    fetchTrackLyrics(track)
      .then((result) => {
        if (!cancelled) {
          setLyrics(result);
          if (result.lines.length > 0) {
            const firstIdx = Math.min(2, Math.max(0, Math.floor(result.lines.length * 0.2)));
            const picked = [firstIdx];
            if (firstIdx + 1 < result.lines.length) picked.push(firstIdx + 1);
            setCardSelectedLines(picked);
          }
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [track, isOpen]);

  const totalLyricsDuration = useMemo(() => {
    if (!lyrics || lyrics.lines.length === 0) return 180;
    if (lyrics.durationSec && lyrics.durationSec > 0) return lyrics.durationSec;
    const lastTimed = [...lyrics.lines].reverse().find((l) => l.time !== null);
    return lastTimed?.time ? lastTimed.time + 10 : 180;
  }, [lyrics]);

  // Natural 1:1 second-per-line estimate when plainLyrics has no LRC timestamps
  const avgSecPerLine = useMemo(() => {
    if (!lyrics || lyrics.lines.length === 0) return 3.8;
    const estimated = totalLyricsDuration / lyrics.lines.length;
    return Math.max(2.6, Math.min(5.2, estimated));
  }, [lyrics, totalLyricsDuration]);

  // Reset anchor cleanly if user manually scrubs back on the dock seekbar
  useEffect(() => {
    if (isPlaying && currentTime < anchorAudioTime - 0.5) {
      setAnchorSongTime(currentTime);
      setAnchorAudioTime(currentTime);
    }
  }, [isPlaying, currentTime, anchorAudioTime]);

  // Real-time 1:1 original song clock (freezes automatically when 30s preview stops)
  const effectiveSongTime = useMemo(() => {
    if (!isPlaying) {
      return lastSongTimeRef.current;
    }
    const elapsed = Math.max(0, currentTime - anchorAudioTime);
    const computed = anchorSongTime + elapsed;
    lastSongTimeRef.current = computed;
    return computed;
  }, [isPlaying, currentTime, anchorAudioTime, anchorSongTime]);

  // Map 1:1 real-time song position to the matching lyric line
  const playbackLineIndex = useMemo(() => {
    if (!lyrics || lyrics.lines.length === 0) return -1;
    if (!isPlaying && selectedLineIdx === null && effectiveSongTime <= 0) return -1;

    if (lyrics.synced) {
      let bestIdx = -1;
      for (let i = 0; i < lyrics.lines.length; i++) {
        const t = lyrics.lines[i].time;
        if (t !== null && t <= effectiveSongTime + 0.25) {
          bestIdx = i;
        }
      }
      return bestIdx >= 0 ? bestIdx : 0;
    }

    return Math.min(
      lyrics.lines.length - 1,
      Math.max(0, Math.floor(effectiveSongTime / avgSecPerLine))
    );
  }, [lyrics, isPlaying, selectedLineIdx, effectiveSongTime, avgSecPerLine]);

  const activeLineIndex =
    Date.now() < manualClickLockRef.current && selectedLineIdx !== null
      ? selectedLineIdx
      : playbackLineIndex >= 0
      ? playbackLineIndex
      : selectedLineIdx ?? -1;

  useEffect(() => {
    if (!isPlaying || !autoFollow || isCardStudioOpen || activeLineIndex < 0 || !activeLineRef.current) {
      return;
    }
    if (Date.now() < manualClickLockRef.current) return;
    activeLineRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [isPlaying, autoFollow, isCardStudioOpen, activeLineIndex]);

  const handleLineClick = (idx: number, line: LyricsLine) => {
    if (isCardStudioOpen) {
      setCardSelectedLines((prev) => {
        if (prev.includes(idx)) {
          return prev.length > 1 ? prev.filter((i) => i !== idx) : prev;
        }
        const next = [...prev, idx].sort((a, b) => a - b);
        return next.length > 3 ? next.slice(next.length - 3) : next;
      });
      return;
    }

    if (!lyrics || lyrics.lines.length === 0) return;

    const clickedSongTime =
      line.time !== null ? line.time : idx * avgSecPerLine;

    const ratio =
      line.time !== null && totalLyricsDuration > 0
        ? Math.max(0, Math.min(0.92, line.time / totalLyricsDuration))
        : Math.max(0, Math.min(0.92, idx / Math.max(1, lyrics.lines.length - 1)));

    const playableDuration = duration || 30;
    const targetSeconds = Math.max(
      0,
      Math.min(Math.max(0, playableDuration - 3), ratio * playableDuration)
    );

    manualClickLockRef.current = Date.now() + 800;
    lastSongTimeRef.current = clickedSongTime;
    setAnchorSongTime(clickedSongTime);
    setAnchorAudioTime(targetSeconds);
    setSelectedLineIdx(idx);
    onSeekAndPlay(targetSeconds);
  };

  if (!isOpen || !track) return null;

  const spotifyUrl = getSpotifyTrackUrl(track);

  const selectedLyricQuote =
    lyrics && cardSelectedLines.length > 0
      ? cardSelectedLines
          .map((idx) => lyrics.lines[idx]?.text)
          .filter(Boolean)
          .join('\n')
      : `${track.title} — ${track.artist}`;

  const handleCopyCardText = async () => {
    const copyPayload = `"${selectedLyricQuote}"\n— ${track.title} · ${track.artist} (가상 데모 카드 · Spotify 공식 아님)`;
    try {
      await navigator.clipboard.writeText(copyPayload);
      setCopiedCardText(true);
      setTimeout(() => setCopiedCardText(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadLyricCard = async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1125;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 900, 1125);
    bg.addColorStop(0, track.accentColor || '#1ED760');
    bg.addColorStop(0.55, '#141414');
    bg.addColorStop(1, '#090909');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1125);

    // Subtle dark overlay card surface
    ctx.fillStyle = 'rgba(12, 12, 12, 0.65)';
    ctx.beginPath();
    ctx.roundRect(56, 56, 788, 1013, 40);
    ctx.fill();

    // Header cover image or monogram box
    let drewCover = false;
    if (track.coverUrl) {
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () => reject();
          img.src = track.coverUrl!;
        });
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(108, 110, 132, 132, 20);
        ctx.clip();
        ctx.drawImage(img, 108, 110, 132, 132);
        ctx.restore();
        drewCover = true;
      } catch {
        drewCover = false;
      }
    }

    if (!drewCover) {
      ctx.fillStyle = track.accentColor || '#1ED760';
      ctx.beginPath();
      ctx.roundRect(108, 110, 132, 132, 20);
      ctx.fill();
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(`#${track.rank}`, 140, 190);
    }

    // Track Info
    ctx.fillStyle = '#1ED760';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`TOP ${track.rank} · SOUTH KOREA`, 270, 148);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(track.title.slice(0, 26), 270, 195);

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '26px sans-serif';
    ctx.fillText(track.artist.slice(0, 32), 270, 236);

    // Lyric Quote Lines
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 42px sans-serif';
    const rawLines = selectedLyricQuote.split('\n');
    let yCursor = 370;
    for (const raw of rawLines) {
      const wrapped = wrapCanvasText(ctx, raw, 680);
      for (const w of wrapped) {
        if (yCursor > 890) break;
        ctx.fillText(w, 108, yCursor);
        yCursor += 62;
      }
      yCursor += 18;
    }

    // Footer brand mark
    ctx.fillStyle = '#1ED760';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Spotify 공식 아님 · 가상 데모 카드', 108, 995);

    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '20px sans-serif';
    ctx.fillText(`${track.bpm} BPM · ${track.scale}`, 640, 995);

    const link = document.createElement('a');
    link.download = `demo-card-top${track.rank}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const fontSizeClass = isStageMode
    ? fontSize === 'sm'
      ? 'text-lg sm:text-xl leading-relaxed font-medium'
      : fontSize === 'lg'
      ? 'text-2xl sm:text-3xl leading-relaxed font-bold'
      : 'text-xl sm:text-2xl leading-relaxed font-semibold'
    : fontSize === 'sm'
    ? 'text-sm leading-relaxed'
    : fontSize === 'lg'
    ? 'text-lg sm:text-xl leading-relaxed font-semibold'
    : 'text-[15px] leading-relaxed font-medium';

  const cycleFontSize = () => {
    setFontSize((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  };

  return (
    <section
      aria-label={isStageMode ? '풀스크린 사운드 데모 스테이지 및 가상 가사' : '가상 데모 가사 보기'}
      className={
        isStageMode
          ? 'fixed inset-0 z-50 bg-[#0c0c0c]/98 backdrop-blur-3xl flex flex-col overflow-hidden animate-in fade-in duration-200'
          : 'fixed bottom-[74px] sm:bottom-20 right-3 sm:right-6 z-40 rounded-3xl bg-[#161616]/95 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden flex flex-col transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 w-[calc(100vw-1.5rem)] sm:w-[420px] h-[min(64vh,520px)]'
      }
    >
      {/* Dynamic Accent Backdrop */}
      <div
        className={`absolute rounded-full blur-3xl pointer-events-none transition-colors duration-700 ${
          isStageMode
            ? 'top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] opacity-25'
            : '-top-24 -right-24 w-64 h-64 opacity-25'
        }`}
        style={{ backgroundColor: track.accentColor || '#1ED760' }}
      />

      {/* Panel Header */}
      <div
        className={`relative z-10 border-b border-white/10 bg-black/30 flex items-center justify-between gap-3 ${
          isStageMode ? 'px-6 md:px-10 py-4' : 'px-5 pt-4 pb-3.5'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {!isStageMode && (
            <div
              className={`w-11 h-11 rounded-xl bg-gradient-to-br ${track.bgGradient} shrink-0 overflow-hidden flex items-center justify-center font-bold text-white shadow-md`}
            >
              {track.coverUrl && !imgError ? (
                <img
                  src={track.coverUrl}
                  alt={`${track.title} 앨범 커버`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                track.rank
              )}
            </div>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-black text-[#1ED760] px-1.5 py-0.5 rounded bg-[#1ED760]/12 border border-[#1ED760]/25 tabular-nums shrink-0">
                TOP {track.rank}
              </span>
              <h3 className="text-sm md:text-base font-bold text-white truncate">
                {track.title}
              </h3>
            </div>
            <div className="text-xs text-white/60 truncate mt-0.5 tabular-nums">
              {track.artist} · {track.bpm} BPM · Key {track.scale}
            </div>
          </div>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-1 shrink-0">
          {lyrics?.source === 'demo' && lyrics.lines.length > 0 && (
            <button
              type="button"
              onClick={() => setIsCardStudioOpen((prev) => !prev)}
              title="가상 데모 카드 만들기"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                isCardStudioOpen
                  ? 'bg-[#1ED760] text-black'
                  : 'bg-white/8 text-white/80 hover:text-white hover:bg-white/15'
              }`}
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">데모 카드</span>
            </button>
          )}
          <button
            type="button"
            onClick={cycleFontSize}
            title="데모 글자 크기 조절"
            aria-label="데모 글자 크기 조절"
            className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Type className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsStageMode((prev) => !prev)}
            title={isStageMode ? '기본 창으로 축소' : '풀스크린 무드 스테이지'}
            aria-label={isStageMode ? '기본 창으로 축소' : '풀스크린 무드 스테이지'}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isStageMode
                ? 'bg-[#1ED760]/15 text-[#1ED760]'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            {isStageMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noreferrer"
            title="Spotify에서 열기"
            aria-label="Spotify에서 열기"
            className="p-2 rounded-full text-white/60 hover:text-[#1ED760] hover:bg-white/10 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => {
              setIsStageMode(false);
              onClose();
            }}
            aria-label="가상 가사 창 닫기"
            className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area: Single Column (Floating) vs 2-Column Stage Mode */}
      <div
        className={`relative z-10 flex-1 overflow-hidden flex ${
          isStageMode ? 'flex-col lg:flex-row max-w-7xl w-full mx-auto px-6 md:px-10 py-6 gap-8' : 'flex-col'
        }`}
      >
        {/* Left Stage Column (Only in Fullscreen Mood Stage Mode) */}
        {isStageMode && (
          <div className="lg:w-[400px] shrink-0 flex flex-col justify-between bg-white/[0.03] border border-white/10 rounded-3xl p-6">
            <div>
              <div
                className={`w-full aspect-square max-w-[280px] mx-auto rounded-2xl bg-gradient-to-br ${track.bgGradient} overflow-hidden shadow-2xl mb-5 flex items-center justify-center ${
                  isPlaying ? 'ring-2 ring-[#1ED760]/60' : ''
                }`}
              >
                {track.coverUrl && !imgError ? (
                  <img
                    src={track.coverUrl}
                    alt={`${track.title} 앨범 커버`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-5xl font-black text-white">{track.rank}</span>
                )}
              </div>

              <div className="text-center mb-5">
                <h2 className="text-xl font-extrabold text-white leading-snug break-keep">{track.title}</h2>
                <p className="text-sm text-white/60 mt-1">{track.artist}</p>
              </div>

              {/* Quality A/B Comparison Inside Stage */}
              <div className="mb-4 p-3 rounded-2xl bg-black/40 border border-white/10">
                <div className="flex items-center justify-between text-[11px] text-white/60 mb-2">
                  <span className="flex items-center gap-1.5 font-semibold text-white">
                    <AudioLines className="w-3.5 h-3.5 text-[#1ED760]" />
                    실시간 음질 A/B 비교
                  </span>
                  <span className="text-[#1ED760] font-bold">
                    {qualityMode === 'lossless' ? '24-bit Hi-Fi' : '128kbps 일반'}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeQualityMode('standard')}
                    className={`py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      qualityMode === 'standard'
                        ? 'bg-white text-black'
                        : 'bg-white/5 text-white/65 hover:text-white'
                    }`}
                  >
                    128kbps 일반
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeQualityMode('lossless')}
                    className={`py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      qualityMode === 'lossless'
                        ? 'bg-[#1ED760] text-black'
                        : 'bg-white/5 text-white/65 hover:text-white'
                    }`}
                  >
                    24-bit 무손실
                  </button>
                </div>
              </div>

              {/* EQ Presets Inside Stage */}
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10">
                <div className="flex items-center gap-1.5 text-[11px] text-white font-semibold mb-2">
                  <Sliders className="w-3.5 h-3.5 text-[#1ED760]" />
                  <span>3-Band 사운드 EQ</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {EQ_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeEq(opt.id)}
                      className={`py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        eqPreset === opt.id
                          ? 'bg-[#1ED760] text-black'
                          : 'bg-white/5 text-white/65 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Stage Playback Transport */}
            <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="이전 곡"
                className="p-2 text-white/70 hover:text-white cursor-pointer"
              >
                <SkipBack className="w-5 h-5 fill-current" />
              </button>
              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? '일시 정지' : '재생'}
                className="w-12 h-12 rounded-full bg-[#1ED760] text-black flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shadow-lg shadow-[#1ED760]/30"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-black" />
                ) : (
                  <Play className="w-6 h-6 fill-black translate-x-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onNextTrack}
                aria-label="다음 곡"
                className="p-2 text-white/70 hover:text-white cursor-pointer"
              >
                <SkipForward className="w-5 h-5 fill-current" />
              </button>
            </div>
          </div>
        )}

        {/* Right / Main Column: Toolbar + Lyrics + Optional Lyric Card Studio */}
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Sub-toolbar */}
          <div className="px-5 py-2 border-b border-white/5 bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5 text-white/65 min-w-0 leading-snug">
              <MicVocal className="w-3.5 h-3.5 text-[#1ED760] shrink-0" />
              <span className="break-keep">
                {isLoading
                  ? '가상 데모 싱크 불러오는 중...'
                  : isCardStudioOpen
                  ? '데모 카드에 담을 1~3줄을 선택하세요'
                  : !isPlaying && currentTime >= (duration || 30) - 0.5
                  ? '30초 사운드 데모 종료'
                  : lyrics?.source === 'demo'
                  ? '가사 원문 미제공(저작권 보호) · 가상 데모 문구 싱크'
                  : '가상 데모 안내'}
              </span>
            </div>

            {lyrics?.source === 'demo' && lyrics.lines.length > 0 && !isCardStudioOpen && (
              <button
                type="button"
                onClick={() => setAutoFollow((prev) => !prev)}
                className={`px-2.5 py-0.5 rounded-full font-semibold transition-colors cursor-pointer shrink-0 ${
                  autoFollow
                    ? 'bg-[#1ED760] text-black'
                    : 'bg-white/8 text-white/65 hover:text-white'
                }`}
              >
                {autoFollow ? '자동 스크롤 ON' : '자동 스크롤 OFF'}
              </button>
            )}
          </div>

          {/* Copyright & Unofficial Notice Strip */}
          <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/25 flex flex-wrap items-center justify-between gap-2 text-[11px] leading-snug">
            <span className="text-amber-200/95 break-keep">
              <strong className="text-amber-300 font-bold">Spotify 공식 아님</strong> · 실제 음원 및 원문 가사 대신 Web Audio 사운드 데모와 가상 문구가 재생됩니다.
            </span>
            <a
              href={spotifyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#1ED760] font-bold hover:underline shrink-0"
            >
              <span>Spotify에서 원곡·가사 보기</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Lyric Share Card Preview Strip when Card Studio is open */}
          {isCardStudioOpen && lyrics?.source === 'demo' && (
            <div className="mx-4 mt-3 p-4 rounded-2xl border border-white/15 bg-gradient-to-br from-[#1b2920] via-[#151515] to-[#0c0c0c] shadow-lg shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="text-[11px] font-bold text-[#1ED760]">
                  가상 데모 카드 미리보기 ({cardSelectedLines.length}/3줄 선택)
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyCardText}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white cursor-pointer"
                  >
                    {copiedCardText ? (
                      <>
                        <Check className="w-3 h-3 text-[#1ED760]" />
                        <span>복사됨</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>텍스트 복사</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadLyricCard}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-[11px] font-extrabold text-black cursor-pointer"
                  >
                    <Download className="w-3 h-3" />
                    <span>카드 저장</span>
                  </button>
                </div>
              </div>
              <p className="text-sm font-bold text-white whitespace-pre-line leading-relaxed break-keep">
                {selectedLyricQuote}
              </p>
              <div className="text-[11px] text-white/50 mt-2">
                {track.title} · {track.artist}
              </div>
            </div>
          )}

          {/* Scrollable Clickable Lyrics Content */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5"
          >
            {isLoading ? (
              <div className="space-y-3 py-4 px-2 animate-pulse">
                <div className="h-4 bg-white/10 rounded w-3/4" />
                <div className="h-4 bg-white/10 rounded w-5/6" />
                <div className="h-4 bg-white/10 rounded w-2/3" />
                <div className="h-4 bg-white/5 rounded w-4/5 mt-4" />
                <div className="h-4 bg-white/5 rounded w-3/5" />
                <div className="h-4 bg-white/5 rounded w-5/6" />
              </div>
            ) : lyrics?.source === 'demo' && lyrics.lines.length > 0 ? (
              <div className="space-y-1 pb-4">
                {lyrics.lines.map((line, idx) => {
                  const isCardPicked = isCardStudioOpen && cardSelectedLines.includes(idx);
                  const isHighlighted = !isCardStudioOpen && idx === activeLineIndex;
                  return (
                    <button
                      key={`${idx}-${line.text.slice(0, 12)}`}
                      type="button"
                      ref={isHighlighted ? activeLineRef : undefined}
                      onClick={() => handleLineClick(idx, line)}
                      className={`group w-full text-left flex items-start gap-2.5 rounded-xl px-3 py-2 transition-all duration-200 cursor-pointer ${
                        isCardPicked
                          ? 'bg-[#1ED760]/20 text-white ring-1 ring-[#1ED760]'
                          : isHighlighted
                          ? 'bg-[#1ED760]/15 text-[#1ED760] ring-1 ring-[#1ED760]/35'
                          : 'text-white/80 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span className="w-12 shrink-0 pt-1 flex items-center gap-1 text-[11px] font-mono tabular-nums">
                        {isCardStudioOpen ? (
                          <Check
                            className={`w-3 h-3 shrink-0 ${
                              isCardPicked ? 'text-[#1ED760]' : 'text-white/25'
                            }`}
                          />
                        ) : (
                          <Play
                            className={`w-2.5 h-2.5 shrink-0 transition-opacity ${
                              isHighlighted
                                ? 'opacity-100 text-[#1ED760] fill-[#1ED760]'
                                : 'opacity-0 group-hover:opacity-100 text-[#1ED760] fill-[#1ED760]'
                            }`}
                          />
                        )}
                        <span className={isHighlighted ? 'text-[#1ED760]' : 'text-white/35'}>
                          {line.time !== null ? formatTimestamp(line.time) : `${idx + 1}`}
                        </span>
                      </span>

                      <span className={`${fontSizeClass} break-keep flex-1 text-left`}>{line.text}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center px-3 py-6">
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[#1ED760] mb-3">
                  <MicVocal className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-white mb-1.5">
                  가상 데모 정보를 불러올 수 없습니다
                </div>
                <p className="text-xs text-white/55 leading-relaxed max-w-xs mb-5">
                  실제 원곡 음원과 한국어 가사 원문은 공식 Spotify 앱에서 확인하실 수 있습니다.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={spotifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black text-xs font-extrabold transition-colors"
                  >
                    <span>Spotify에서 원곡 보기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={onNextTrack}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <span>다음 트랙 데모 보기</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Mini Action Bar (Compact Mode) */}
          {!isStageMode && (
            <div className="px-5 py-3 border-t border-white/10 bg-black/40 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={onTogglePlay}
                className="inline-flex items-center gap-2 text-xs font-bold text-white hover:text-[#1ED760] transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 text-[#1ED760] fill-[#1ED760]" />
                    <span>30초 사운드 데모 일시정지</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 text-[#1ED760] fill-[#1ED760]" />
                    <span>30초 사운드 데모 재생</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onOpenTrial}
                className="text-[11px] font-bold text-[#1ED760] hover:underline cursor-pointer"
              >
                요금제 안내 보기 →
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
