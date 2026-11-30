import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flame,
  Headphones,
  LayoutGrid,
  ListMusic,
  MicVocal,
  Moon,
  Play,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CHART_METADATA, TRENDING_TRACKS } from '../data/mockData';
import { PageId, Track } from '../types';

interface TrendingMarqueeProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
  onOpenTrial: () => void;
  onNavigate?: (page: PageId) => void;
}

type ViewMode = 'marquee' | 'list';
type GenreFilter = 'all' | 'dance' | 'hiphop' | 'indie';
type RankRange = 'all' | '1-10' | '11-30' | '31-50';
type MoodPreset = 'none' | 'commute' | 'dawn' | 'workout' | 'focus';

const MOOD_PRESETS: { id: MoodPreset; label: string; desc: string }[] = [
  { id: 'none', label: '전체 차트', desc: '1~50위' },
  { id: 'commute', label: '출근길 텐션업', desc: '124+ BPM' },
  { id: 'dawn', label: '새벽 감성 · 발라드', desc: 'Chill & Acoustic' },
  { id: 'workout', label: '러닝 · 워크아웃', desc: 'Energy 90+' },
  { id: 'focus', label: '집중 & 드라이브', desc: '110~130 BPM' },
];

export const TrendingMarquee: React.FC<TrendingMarqueeProps> = ({
  currentTrack,
  isPlaying,
  onPlayTrack,
  onOpenTrial,
  onNavigate,
}) => {
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});
  const [viewMode, setViewMode] = useState<ViewMode>('marquee');
  const [genreFilter, setGenreFilter] = useState<GenreFilter>('all');
  const [rankRange, setRankRange] = useState<RankRange>('all');
  const [moodPreset, setMoodPreset] = useState<MoodPreset>('none');
  const [searchQuery, setSearchQuery] = useState('');
  const [isExpandedAll, setIsExpandedAll] = useState(false);

  // Split all 50 tracks across dual marquee rows (Row 1: 1-25, Row 2: 26-50)
  const row1 = TRENDING_TRACKS.slice(0, 25);
  const row2 = TRENDING_TRACKS.slice(25, 50);

  const filteredTracks = useMemo(() => {
    return TRENDING_TRACKS.filter((track) => {
      if (rankRange === '1-10' && (track.rank < 1 || track.rank > 10)) return false;
      if (rankRange === '11-30' && (track.rank < 11 || track.rank > 30)) return false;
      if (rankRange === '31-50' && (track.rank < 31 || track.rank > 50)) return false;

      const g = track.genre.toLowerCase();
      if (moodPreset === 'commute' && track.bpm < 124) return false;
      if (
        moodPreset === 'dawn' &&
        !(
          g.includes('ballad') ||
          g.includes('r&b') ||
          g.includes('folk') ||
          track.bpm <= 105
        )
      ) {
        return false;
      }
      if (moodPreset === 'workout' && track.energy < 90) return false;
      if (moodPreset === 'focus' && (track.bpm < 110 || track.bpm > 130)) return false;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        track.album.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (genreFilter === 'all') return true;
      if (genreFilter === 'dance') {
        return g.includes('dance') || g.includes('pop') || g.includes('hyperpop') || g.includes('electronic');
      }
      if (genreFilter === 'hiphop') {
        return g.includes('hip-hop') || g.includes('trap') || g.includes('r&b') || g.includes('rap');
      }
      if (genreFilter === 'indie') {
        return g.includes('indie') || g.includes('rock') || g.includes('folk') || g.includes('ballad');
      }
      return true;
    });
  }, [genreFilter, moodPreset, rankRange, searchQuery]);

  const handleSelectMood = (preset: MoodPreset) => {
    setMoodPreset(preset);
    if (preset !== 'none') {
      setViewMode('list');
    }
  };

  const renderTrackCard = (track: Track) => {
    const isThisTrackSelected = currentTrack?.rank === track.rank;
    const isThisTrackPlaying = isPlaying && isThisTrackSelected;
    const showCoverImage = Boolean(track.coverUrl) && !failedImages[track.rank];

    return (
      <div
        key={track.id}
        onClick={() => onPlayTrack(track)}
        className={`group relative flex-shrink-0 w-64 md:w-72 bg-[#181818] hover:bg-[#222222] p-4 rounded-2xl border transition-all duration-300 cursor-pointer transform hover:-translate-y-1.5 hover:shadow-2xl ${
          isThisTrackPlaying
            ? 'border-[#1ED760] shadow-lg shadow-[#1ED760]/20 ring-1 ring-[#1ED760]'
            : 'border-white/5 hover:border-white/15'
        }`}
      >
        {/* Album Cover Art */}
        <div
          className={`relative w-full aspect-square rounded-xl overflow-hidden bg-gradient-to-br ${track.bgGradient} mb-3.5 flex items-center justify-center shadow-md`}
        >
          {showCoverImage ? (
            <>
              <img
                src={track.coverUrl}
                alt={`${track.title} - ${track.artist} 앨범 커버`}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [track.rank]: true }))
                }
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/30 pointer-events-none" />
            </>
          ) : (
            <>
              <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
              <div className="relative z-10 flex flex-col items-center justify-center p-4 text-center">
                <span className="text-3xl font-black text-white/90 tracking-tighter tabular-nums">
                  {track.rank}
                </span>
                <span className="text-[11px] font-bold text-white/80 uppercase tracking-wider mt-1 leading-snug break-keep">
                  {track.genre}
                </span>
                <span className="text-[11px] text-white/60 mt-0.5">{track.streams} streams</span>
              </div>
            </>
          )}

          {/* Rank Badge on Top Left */}
          <div className="absolute top-2.5 left-2.5 z-20 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[11px] font-black text-white flex items-center gap-1 border border-white/10 tabular-nums">
            <span className="text-[#1ED760]">TOP</span> {track.rank}
          </div>

          {/* Hover Play Button Overlay or Live Playing State */}
          <div
            className={`absolute inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center transition-opacity duration-200 z-20 ${
              isThisTrackPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
          >
            <div className="w-14 h-14 rounded-full bg-[#1ED760] text-black flex items-center justify-center shadow-xl transform transition-transform duration-200 group-hover:scale-110">
              {isThisTrackPlaying ? (
                <div className="flex items-center gap-1">
                  <span className="w-1 h-5 bg-black rounded-full animate-bounce" />
                  <span className="w-1 h-3 bg-black rounded-full animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1 h-4 bg-black rounded-full animate-bounce [animation-delay:0.3s]" />
                </div>
              ) : (
                <Play className="w-7 h-7 text-black fill-black translate-x-0.5" />
              )}
            </div>
          </div>

          {/* Live Playing Badge */}
          {isThisTrackPlaying && (
            <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 bg-black/85 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center justify-between text-[11px] text-[#1ED760] font-bold border border-[#1ED760]/30">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#1ED760] animate-ping" />
                사운드 데모 재생 중
              </span>
              <span>DEMO</span>
            </div>
          )}
        </div>

        {/* Track Metadata */}
        <div className="flex flex-col">
          <div className="text-sm font-bold text-white truncate group-hover:text-[#1ED760] transition-colors">
            {track.title}
          </div>
          <div className="text-xs text-white/60 truncate mt-0.5">{track.artist}</div>
          <div className="text-[11px] text-white/40 mt-1 flex items-center justify-between gap-2 tabular-nums">
            <span className="truncate">{track.album} · {track.bpm} BPM</span>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#1ED760]/80 font-semibold shrink-0">
              <MicVocal className="w-3 h-3" />
              데모 큐
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="trending"
      className="relative bg-[#121212] min-h-screen pt-28 pb-20 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 mb-10">
        {onNavigate && (
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white/65 hover:text-[#1ED760] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>첫 페이지로 돌아가기</span>
            </button>
            <span className="text-xs text-white/45">페이지 02 · Top Songs South Korea (1~50위)</span>
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase font-bold tracking-wider text-[#1ED760] mb-3">
              <span>Top 50 South Korea 참고 차트</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] normal-case tracking-normal">
                {CHART_METADATA.disclaimer}
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
              Top Songs - South Korea 차트
            </h2>
            <p className="text-white/65 text-sm md:text-base max-w-2xl leading-relaxed break-keep">
              공개 플레이리스트{' '}
              <a
                href={CHART_METADATA.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#1ED760] hover:underline font-semibold inline-flex items-center gap-1"
              >
                {CHART_METADATA.sourceName} (1~50위)
                <ExternalLink className="w-3.5 h-3.5 inline" />
              </a>
              를 참고해 구성한 비공식 데모 차트입니다. 저작권 보호를 위해 실제 곡 음원 및 가사 원문 대신 무저작권 Web Audio 사운드 데모와 가상 데모 문구를 제공합니다.
            </p>
          </div>

          {/* View Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl sm:rounded-full bg-[#181818] border border-white/10 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('marquee')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer sm:whitespace-nowrap leading-snug ${
                viewMode === 'marquee'
                  ? 'bg-[#1ED760] text-black'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span>마키 쇼케이스</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer sm:whitespace-nowrap leading-snug ${
                viewMode === 'list'
                  ? 'bg-[#1ED760] text-black'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <ListMusic className="w-3.5 h-3.5 shrink-0" />
              <span>전체 차트 (1~50위)</span>
            </button>
          </div>
        </div>

        {/* Chart Reference Date, Source & Unofficial Disclaimer Bar */}
        <div className="mt-6 px-4 py-3 rounded-2xl bg-[#181818] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs leading-snug">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-white/75">
            <span>
              <strong className="text-white font-bold">기준 날짜:</strong>{' '}
              <span className="text-[#1ED760] font-semibold tabular-nums">{CHART_METADATA.referenceDate}</span>
            </span>
            <span aria-hidden="true" className="text-white/25 hidden sm:inline">|</span>
            <span className="break-keep">
              <strong className="text-white font-bold">출처:</strong>{' '}
              <a
                href={CHART_METADATA.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-white/85 hover:text-[#1ED760] underline underline-offset-4"
              >
                {CHART_METADATA.sourceName} ({CHART_METADATA.sourceId})
              </a>
            </span>
          </div>
          <span className="text-[11px] font-bold text-amber-300 bg-amber-500/10 border border-amber-400/25 px-2.5 py-1 rounded-full shrink-0">
            Spotify 공식 아님 · 사운드 데모 제공
          </span>
        </div>

        {/* Situation & Mood Smart Curation Presets */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#181818] border border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {MOOD_PRESETS.map((preset) => {
              const isSelected = moodPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectMood(preset.id)}
                  className={`inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer leading-snug ${
                    isSelected
                      ? 'bg-[#1ED760] text-black shadow-md shadow-[#1ED760]/20'
                      : 'bg-white/[0.03] hover:bg-white/[0.08] text-white/75 hover:text-white'
                  }`}
                >
                  {preset.id === 'commute' && <Zap className="w-3.5 h-3.5 shrink-0" />}
                  {preset.id === 'dawn' && <Moon className="w-3.5 h-3.5 shrink-0" />}
                  {preset.id === 'workout' && <Flame className="w-3.5 h-3.5 shrink-0" />}
                  {preset.id === 'focus' && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                  <span>{preset.label}</span>
                  <span
                    className={`text-[11px] font-medium ${
                      isSelected ? 'text-black/70' : 'text-white/40'
                    }`}
                  >
                    {preset.desc}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredTracks.length > 0 && (
            <button
              type="button"
              onClick={() => onPlayTrack(filteredTracks[0])}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/8 hover:bg-[#1ED760] text-white hover:text-black text-xs font-bold transition-colors cursor-pointer sm:whitespace-nowrap leading-snug"
            >
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span>
                {moodPreset === 'none' ? '차트 1위 바로 듣기' : '이 무드 1번곡 바로 듣기'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Mode 1: Infinite Dual-Row Marquee (1-25 on Row 1, 26-50 on Row 2) */}
      {viewMode === 'marquee' ? (
        <>
          <div className="relative w-full overflow-hidden mb-6 group">
            <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-[#121212] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-[#121212] to-transparent z-10 pointer-events-none" />

            <div className="flex gap-5 animate-marquee-left group-hover:[animation-play-state:paused] w-max">
              {row1.map(renderTrackCard)}
              {row1.map((t) => renderTrackCard({ ...t, id: `${t.id}-dup1` }))}
              {row1.map((t) => renderTrackCard({ ...t, id: `${t.id}-dup2` }))}
            </div>
          </div>

          <div className="relative w-full overflow-hidden group">
            <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-[#121212] to-transparent z-10 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-[#121212] to-transparent z-10 pointer-events-none" />

            <div className="flex gap-5 animate-marquee-right group-hover:[animation-play-state:paused] w-max">
              {row2.map(renderTrackCard)}
              {row2.map((t) => renderTrackCard({ ...t, id: `${t.id}-dup1` }))}
              {row2.map((t) => renderTrackCard({ ...t, id: `${t.id}-dup2` }))}
            </div>
          </div>

          <div className="mt-8 flex justify-center px-6">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 hover:border-[#1ED760]/50 text-xs sm:text-sm font-bold text-white transition-all cursor-pointer"
            >
              <ListMusic className="w-4 h-4 text-[#1ED760]" />
              <span>1위 ~ 50위 전체 순위 한눈에 보기</span>
            </button>
          </div>
        </>
      ) : (
        /* Mode 2: Interactive Full 1-50 Chart Explorer with Rank Tiers, Genre Filter & Search */
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          {/* Filter, Rank Range & Search Toolbar */}
          <div className="flex flex-col gap-3 mb-6">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
              {/* Rank Range Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#181818] rounded-xl border border-white/10">
                {(
                  [
                    { id: 'all', label: '전체 1~50위' },
                    { id: '1-10', label: 'TOP 1~10위' },
                    { id: '11-30', label: '11~30위' },
                    { id: '31-50', label: '31~50위' },
                  ] as { id: RankRange; label: string }[]
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setRankRange(tier.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer leading-snug tabular-nums ${
                      rankRange === tier.id
                        ? 'bg-[#1ED760] text-black'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>

              {/* Genre Filter Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#181818] rounded-xl border border-white/10">
                {(
                  [
                    { id: 'all', label: '장르 전체' },
                    { id: 'dance', label: 'K-Pop / Dance' },
                    { id: 'hiphop', label: 'Hip-Hop / R&B' },
                    { id: 'indie', label: 'Indie / Ballad' },
                  ] as { id: GenreFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGenreFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer leading-snug ${
                      genreFilter === tab.id
                        ? 'bg-[#282828] text-white'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input & Counter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-xs text-white/50 tabular-nums">
                총 <span className="text-[#1ED760] font-bold">{TRENDING_TRACKS.length}곡</span> 중{' '}
                <span className="text-white font-semibold">{filteredTracks.length}곡</span> 표시 중
              </div>

              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="곡명, 아티스트, 앨범 검색..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#181818] border border-white/10 text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#1ED760]"
                />
              </div>
            </div>
          </div>

          {/* Chart Table Container */}
          <div className="bg-[#181818] rounded-2xl border border-white/10 overflow-hidden">
            {filteredTracks.length === 0 ? (
              <div className="py-12 text-center text-sm text-white/50">
                검색 조건에 일치하는 차트 트랙이 없습니다.
              </div>
            ) : (
              <div
                className={`divide-y divide-white/5 ${
                  isExpandedAll ? '' : 'max-h-[680px] overflow-y-auto'
                }`}
              >
                {filteredTracks.map((track) => {
                  const isTrackPlaying = isPlaying && currentTrack?.rank === track.rank;
                  const showCover = Boolean(track.coverUrl) && !failedImages[track.rank];

                  return (
                    <div
                      key={track.id}
                      onClick={() => onPlayTrack(track)}
                      className={`flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 hover:bg-white/[0.04] transition-colors cursor-pointer ${
                        isTrackPlaying ? 'bg-[#1ED760]/[0.08]' : ''
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0 flex-1">
                        {/* Rank */}
                        <span
                          className={`w-7 text-center text-sm font-extrabold tabular-nums shrink-0 ${
                            isTrackPlaying
                              ? 'text-[#1ED760]'
                              : track.rank <= 3
                              ? 'text-[#1ED760]'
                              : 'text-white/60'
                          }`}
                        >
                          {track.rank}
                        </span>

                        {/* Album Cover */}
                        <div
                          className={`w-11 h-11 rounded-lg bg-gradient-to-br ${track.bgGradient} overflow-hidden shrink-0 relative flex items-center justify-center`}
                        >
                          {showCover ? (
                            <img
                              src={track.coverUrl}
                              alt={track.title}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              onError={() =>
                                setFailedImages((prev) => ({ ...prev, [track.rank]: true }))
                              }
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-bold text-white">{track.rank}</span>
                          )}
                        </div>

                        {/* Title & Artist */}
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-sm font-bold leading-snug break-keep line-clamp-2 ${
                              isTrackPlaying ? 'text-[#1ED760]' : 'text-white'
                            }`}
                          >
                            {track.title}
                          </div>
                          <div className="text-xs text-white/60 leading-snug break-keep line-clamp-1 mt-0.5">
                            {track.artist} · {track.album}
                          </div>
                        </div>
                      </div>

                      {/* Audio Telemetry & Play Trigger */}
                      <div className="flex items-center gap-3 md:gap-6 shrink-0">
                        <div className="hidden md:flex items-center gap-3 text-xs text-white/50 tabular-nums">
                          <span>{track.genre}</span>
                          <span aria-hidden="true">·</span>
                          <span>{track.bpm} BPM</span>
                          <span aria-hidden="true">·</span>
                          <span>Key {track.scale}</span>
                        </div>

                        <div className="hidden sm:block text-xs text-white/60 font-mono tabular-nums w-16 text-right">
                          {track.streams}
                        </div>

                        <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-white/70 group-hover:text-[#1ED760]">
                          <MicVocal className="w-3 h-3 text-[#1ED760]" />
                          데모 큐
                        </span>

                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                            isTrackPlaying
                              ? 'bg-[#1ED760] text-black'
                              : 'bg-white/10 text-white hover:bg-[#1ED760] hover:text-black'
                          }`}
                        >
                          {isTrackPlaying ? (
                            <div className="flex items-center gap-0.5">
                              <span className="w-0.5 h-3.5 bg-black rounded-full animate-bounce" />
                              <span className="w-0.5 h-2 bg-black rounded-full animate-bounce [animation-delay:0.15s]" />
                              <span className="w-0.5 h-3 bg-black rounded-full animate-bounce [animation-delay:0.3s]" />
                            </div>
                          ) : (
                            <Play className="w-4 h-4 fill-current translate-x-0.5" />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {filteredTracks.length > 10 && (
              <div className="border-t border-white/10 bg-black/25 px-6 py-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => setIsExpandedAll((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-[#1ED760] transition-colors cursor-pointer"
                >
                  {isExpandedAll ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>스크롤 뷰로 접기</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>페이지에서 1~50위 전체 한 번에 펼치기 ({filteredTracks.length}곡)</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Conversion Nudge Floating Banner */}
      <div className="max-w-4xl mx-auto px-6 mt-12">
        <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-r from-[#181818] via-[#1f2822] to-[#181818] border border-[#1ED760]/30 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-[#1ED760]/10 border border-[#1ED760]/30 text-[#1ED760] flex items-center justify-center shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base md:text-lg font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                <span>실제 원곡 전곡과 공식 가사를 감상하고 싶으신가요?</span>
              </div>
              <p className="text-xs md:text-sm text-white/60 mt-1">
                본 페이지는 비공식 리뉴얼 데모(Spotify 공식 아님)이며, 실제 스트리밍 서비스는 공식 Spotify에서 이용할 수 있습니다.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenTrial}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-xs md:text-sm sm:whitespace-nowrap leading-snug transition-all duration-200 transform hover:scale-105 shadow-md shadow-[#1ED760]/20 shrink-0 cursor-pointer"
          >
            1개월 무료로 전곡 듣기
          </button>
        </div>

        {onNavigate && (
          <div className="mt-14 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('features')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>이전: 기능 체험</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black text-xs font-extrabold transition-colors cursor-pointer"
            >
              <span>다음 페이지: 요금제 비교</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
