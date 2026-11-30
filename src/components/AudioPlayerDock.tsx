import React, { useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  MicVocal,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { EqPreset, QualityMode, Track } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface AudioPlayerDockProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  eqPreset: EqPreset;
  qualityMode: QualityMode;
  volume: number;
  isLyricsOpen: boolean;
  onToggleLyrics: () => void;
  onTogglePlay: () => void;
  onPrevTrack: () => void;
  onNextTrack: () => void;
  onSeek: (time: number) => void;
  onChangeEq: (preset: EqPreset) => void;
  onChangeQualityMode: (mode: QualityMode) => void;
  onChangeVolume: (vol: number) => void;
  onClose: () => void;
  onOpenTrial: () => void;
}

const EQ_OPTIONS: { id: EqPreset; label: string }[] = [
  { id: 'flat', label: 'Original' },
  { id: 'bass', label: 'Bass+' },
  { id: 'vocal', label: 'Vocal' },
  { id: 'spatial', label: 'Spatial 3D' },
];

export const AudioPlayerDock: React.FC<AudioPlayerDockProps> = ({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  eqPreset,
  qualityMode,
  volume,
  isLyricsOpen,
  onToggleLyrics,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  onSeek,
  onChangeEq,
  onChangeQualityMode,
  onChangeVolume,
  onClose,
  onOpenTrial,
}) => {
  const [freqBars, setFreqBars] = useState<number[]>([15, 25, 40, 60, 45, 30, 20, 10]);
  const [imgError, setImgError] = useState(false);
  const [prevVolume, setPrevVolume] = useState(0.8);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    setImgError(false);
  }, [currentTrack?.rank]);

  useEffect(() => {
    if (!isPlaying) {
      setFreqBars([8, 12, 16, 20, 16, 12, 8, 4]);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    const updateBars = () => {
      const data = audioEngine.getAnalyserData();
      if (data && data.length >= 8) {
        const sampled = [
          Math.max(12, (data[1] / 255) * 100),
          Math.max(16, (data[3] / 255) * 100),
          Math.max(22, (data[5] / 255) * 100),
          Math.max(30, (data[8] / 255) * 100),
          Math.max(25, (data[12] / 255) * 100),
          Math.max(18, (data[16] / 255) * 100),
          Math.max(14, (data[20] / 255) * 100),
          Math.max(10, (data[24] / 255) * 100),
        ];
        setFreqBars(sampled);
      }
      animationRef.current = requestAnimationFrame(updateBars);
    };

    animationRef.current = requestAnimationFrame(updateBars);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  if (!currentTrack) return null;

  const progressPercent = Math.min(100, (currentTime / (duration || 30)) * 100);

  const formatSec = (sec: number) => {
    const s = Math.floor(sec);
    return `0:${s < 10 ? '0' : ''}${s}`;
  };

  const handleBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * (duration || 30));
  };

  const handleToggleMute = () => {
    if (volume > 0) {
      setPrevVolume(volume);
      onChangeVolume(0);
    } else {
      onChangeVolume(prevVolume || 0.8);
    }
  };

  return (
    <aside
      aria-label="재생 중인 오디오 플레이어"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#181818]/95 backdrop-blur-xl border-t border-white/10 px-4 md:px-6 py-3 shadow-2xl transition-all duration-300 animate-in slide-in-from-bottom"
    >
      {/* Clickable Interactive Seek Progress Bar */}
      <div
        onClick={handleBarClick}
        role="slider"
        aria-label="재생 위치 이동"
        aria-valuemin={0}
        aria-valuemax={Math.round(duration || 30)}
        aria-valuenow={Math.round(currentTime)}
        tabIndex={0}
        className="absolute top-0 left-0 right-0 h-1.5 hover:h-2.5 bg-white/10 cursor-pointer transition-all group"
      >
        <div
          className="h-full bg-[#1ED760] transition-all duration-100 ease-linear shadow-[0_0_8px_#1ED760] relative"
          style={{ width: `${progressPercent}%` }}
        >
          <span className="w-3 h-3 rounded-full bg-white shadow-md absolute right-0 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: Track Information */}
        <button
          type="button"
          onClick={onToggleLyrics}
          className="flex items-center gap-3 min-w-0 flex-1 max-w-[230px] md:max-w-[260px] text-left cursor-pointer group"
        >
          <div
            className={`w-11 h-11 md:w-12 md:h-12 rounded-lg bg-gradient-to-br ${currentTrack.bgGradient} flex-shrink-0 flex items-center justify-center font-black text-white text-base shadow-md relative overflow-hidden ${
              isPlaying ? 'ring-2 ring-[#1ED760]/70' : ''
            }`}
          >
            {currentTrack.coverUrl && !imgError ? (
              <img
                src={currentTrack.coverUrl}
                alt={`${currentTrack.title} - ${currentTrack.artist} 앨범 커버`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              currentTrack.rank
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white group-hover:text-[#1ED760] transition-colors truncate flex items-center gap-1.5">
              <span className="truncate">{currentTrack.title}</span>
              <span className="text-[11px] text-[#1ED760] font-semibold shrink-0 hidden sm:inline tabular-nums">
                TOP {currentTrack.rank}
              </span>
            </div>
            <div className="text-xs text-white/60 truncate mt-0.5 tabular-nums">
              {currentTrack.artist} · {currentTrack.bpm} BPM · 사운드 데모
            </div>
          </div>
        </button>

        {/* Center: Playback Controls, Time & Real-Time Visualizer */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <div className="hidden lg:flex items-end gap-1 h-7 px-3 py-1 bg-black/40 rounded-lg border border-white/5">
            {freqBars.map((height, i) => (
              <span
                key={i}
                className="w-1 bg-[#1ED760] rounded-full transition-all duration-75"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={onPrevTrack}
              aria-label="이전 곡"
              className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-[#1ED760] text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform shadow-md hover:shadow-lg hover:shadow-[#1ED760]/30 cursor-pointer"
              aria-label={isPlaying ? '일시 정지' : '재생'}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-black fill-black" />
              ) : (
                <Play className="w-5 h-5 text-black fill-black translate-x-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextTrack}
              aria-label="다음 곡"
              className="text-white/70 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4 fill-current" />
            </button>
          </div>

          <div className="hidden sm:block text-xs font-mono text-white/70 tabular-nums whitespace-nowrap">
            {formatSec(currentTime)} <span className="text-white/30">/</span> {formatSec(duration)}
          </div>
        </div>

        {/* Right: Real-Time A/B Quality, EQ Presets, Volume, Lyrics & Close */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Live Sound Quality A/B Switch */}
          <div
            className="hidden md:flex items-center bg-black/45 p-1 rounded-lg border border-white/10"
            title="일반 128kbps 스트리밍 vs 24-bit 무손실 사운드 실시간 A/B 비교"
          >
            <AudioLines className="w-3.5 h-3.5 text-[#1ED760] mx-1.5 shrink-0" />
            <button
              type="button"
              onClick={() => onChangeQualityMode('standard')}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                qualityMode === 'standard'
                  ? 'bg-white/20 text-white'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              128k 일반
            </button>
            <button
              type="button"
              onClick={() => onChangeQualityMode('lossless')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                qualityMode === 'lossless'
                  ? 'bg-[#1ED760] text-black'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              24-bit 원음
            </button>
          </div>

          {/* Interactive Live EQ Mode Selector */}
          <div className="hidden xl:flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
            <Sliders className="w-3.5 h-3.5 text-[#1ED760] mx-1.5 shrink-0" />
            {EQ_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeEq(opt.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  eqPreset === opt.id
                    ? 'bg-[#1ED760] text-black'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Volume Control */}
          <div className="hidden lg:flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={volume === 0 ? '음소거 해제' : '음소거'}
              className="text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 text-white/50" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
              aria-label="음량 조절"
              className="w-16 accent-[#1ED760] cursor-pointer h-1"
            />
          </div>

          {/* Lyrics / Stage Toggle */}
          <button
            type="button"
            onClick={onToggleLyrics}
            aria-label={isLyricsOpen ? '가상 데모 가사 닫기' : '가상 데모 가사 보기'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
              isLyricsOpen
                ? 'bg-[#1ED760] text-black border-[#1ED760] shadow-md shadow-[#1ED760]/25'
                : 'bg-white/8 hover:bg-white/15 text-white border-white/15'
            }`}
          >
            <MicVocal className="w-3.5 h-3.5" />
            <span>가상 가사</span>
          </button>

          <button
            type="button"
            onClick={onOpenTrial}
            className="hidden 2xl:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/10 whitespace-nowrap cursor-pointer"
          >
            <span>전곡 감상</span>
            <span className="text-[#1ED760] font-black">1개월 0원</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="text-white/50 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="플레이어 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
