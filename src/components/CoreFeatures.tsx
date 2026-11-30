import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AudioWaveform,
  Check,
  CheckCircle2,
  Download,
  Laptop,
  Pause,
  Plane,
  Play,
  Smartphone,
  Watch,
  Wifi,
} from 'lucide-react';
import { FEATURE_STEPS, TRENDING_TRACKS } from '../data/mockData';
import { FeatureStepId, PageId, Track } from '../types';

interface CoreFeaturesProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
  onNavigate?: (page: PageId) => void;
}

const TASTE_TAGS = [
  { id: 'kpop', label: '#K-Pop 트렌드', trackRank: 3, matchBonus: 0.4 },
  { id: 'dawn', label: '#새벽감성', trackRank: 13, matchBonus: 0.3 },
  { id: 'drive', label: '#드라이브 비트', trackRank: 1, matchBonus: 0.5 },
  { id: 'indie', label: '#인디록', trackRank: 12, matchBonus: 0.2 },
  { id: 'hyperpop', label: '#하이퍼팝', trackRank: 8, matchBonus: 0.3 },
];

type DeviceId = 'iphone' | 'macbook' | 'watch';

const CONNECT_DEVICES: {
  id: DeviceId;
  name: string;
  spec: string;
  icon: 'phone' | 'laptop' | 'watch';
}[] = [
  { id: 'iphone', name: 'iPhone 16 Pro', spec: '24-bit / 44.1kHz 무손실', icon: 'phone' },
  { id: 'macbook', name: 'MacBook Pro 16″', spec: 'Studio Spatial Audio', icon: 'laptop' },
  { id: 'watch', name: 'Apple Watch Ultra', spec: '오프라인 단독 스트리밍', icon: 'watch' },
];

export const CoreFeatures: React.FC<CoreFeaturesProps> = ({
  currentTrack,
  isPlaying,
  onPlayTrack,
  onNavigate,
}) => {
  const [activeStep, setActiveStep] = useState<FeatureStepId>(1);
  const [selectedTags, setSelectedTags] = useState<string[]>(['kpop', 'drive']);
  const [activeDevice, setActiveDevice] = useState<DeviceId>('iphone');
  const [isAirplaneMode, setIsAirplaneMode] = useState<boolean>(true);
  const [downloadedIds, setDownloadedIds] = useState<string[]>(['liked', 'focus', 'topkr']);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const handleSelectStep = (step: FeatureStepId) => {
    setActiveStep(step);
  };

  const toggleTag = (id: string) => {
    setSelectedTags((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((t) => t !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const toggleDownload = (id: string) => {
    setDownloadedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const primaryTag = TASTE_TAGS.find((t) => t.id === selectedTags[selectedTags.length - 1]) || TASTE_TAGS[0];
  const recommendedTrack =
    TRENDING_TRACKS.find((t) => t.rank === primaryTag.trackRank) || TRENDING_TRACKS[0];
  const matchScore = Math.min(
    99.8,
    97.6 + selectedTags.reduce((acc, id) => acc + (TASTE_TAGS.find((t) => t.id === id)?.matchBonus || 0.2), 0)
  ).toFixed(1);

  const isRecommendedPlaying = isPlaying && currentTrack?.rank === recommendedTrack.rank;

  const currentStepData = FEATURE_STEPS.find((s) => s.step === activeStep) || FEATURE_STEPS[0];

  return (
    <section
      id="features"
      ref={containerRef}
      className="relative bg-[#121212] min-h-screen pt-28 pb-20"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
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
            <span className="text-xs text-white/45">페이지 01 · 핵심 기능 체험</span>
          </div>
        )}

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs uppercase font-bold tracking-wider text-[#1ED760] mb-3 block">
            Interactive Feature Lab
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 text-balance">
            당신의 일상에 스며드는 스포티파이만의 가치
          </h2>
          <p className="text-white/60 text-base md:text-lg">
            오른쪽 스마트폰 목업 안의 버튼과 기기를 직접 터치해 차세대 기능을 체험해 보세요.
          </p>

          {/* Interactive Step Navigation Bar */}
          <div className="mt-8 inline-flex flex-wrap justify-center p-1.5 rounded-2xl sm:rounded-full bg-[#181818] border border-white/10 shadow-inner gap-1.5">
            {FEATURE_STEPS.map((s) => {
              const isActive = activeStep === s.step;
              return (
                <button
                  key={s.step}
                  onClick={() => handleSelectStep(s.step)}
                  className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 cursor-pointer leading-snug sm:whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1ED760] text-black shadow-lg shadow-[#1ED760]/20'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      isActive ? 'bg-black text-[#1ED760]' : 'bg-white/10 text-white/80'
                    }`}
                  >
                    0{s.step}
                  </span>
                  <span>{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Descriptive Storytelling Card */}
          <div className="lg:col-span-6 flex flex-col justify-center order-2 lg:order-1">
            <div className="bg-[#181818] rounded-3xl p-8 md:p-10 border border-white/10 relative overflow-hidden transition-all duration-500 shadow-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#1ED760] mb-4">
                <AudioWaveform className="w-4 h-4" />
                <span>STEP 0{activeStep} · {currentStepData.title}</span>
              </div>

              <h3 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white mb-4 leading-tight text-balance">
                {currentStepData.headline}
              </h3>

              {/* Clean editorial callout */}
              <blockquote className="p-4 rounded-xl bg-white/[0.04] border border-white/10 text-white/90 font-medium text-sm md:text-base mb-6 leading-relaxed">
                &ldquo;{currentStepData.quote}&rdquo;
              </blockquote>

              <p className="text-white/70 text-sm md:text-base leading-relaxed mb-8">
                {currentStepData.description}
              </p>

              {/* Checklist points */}
              <div className="space-y-3 pt-6 border-t border-white/10">
                {currentStepData.keyPoints.map((point, i) => (
                  <div key={i} className="flex items-start gap-3 text-xs md:text-sm text-white/80">
                    <div className="w-5 h-5 rounded-full bg-[#1ED760]/10 text-[#1ED760] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    </div>
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              {/* Step Navigation Dots */}
              <div className="flex flex-wrap items-center justify-between gap-2 mt-8 pt-4">
                <div className="flex items-center gap-2">
                  {([1, 2, 3] as FeatureStepId[]).map((step) => (
                    <button
                      key={step}
                      onClick={() => handleSelectStep(step)}
                      aria-label={`스텝 ${step}으로 이동`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        activeStep === step ? 'w-8 bg-[#1ED760]' : 'w-2 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-white/40">
                  직접 목업 내부를 클릭해 보세요
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Smartphone Mockup */}
          <div className="lg:col-span-6 flex justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-[340px] md:max-w-[375px]">
              {/* Outer Phone Hardware Shell */}
              <div className="relative rounded-[50px] p-3.5 bg-gradient-to-b from-[#3a3a3c] via-[#1c1c1e] to-[#0a0a0a] shadow-2xl shadow-[#1ED760]/10 border border-white/20 ring-1 ring-black">
                <div className="absolute -left-1.5 top-28 w-1 h-9 bg-zinc-600 rounded-l-md" />
                <div className="absolute -left-1.5 top-40 w-1 h-12 bg-zinc-600 rounded-l-md" />
                <div className="absolute -right-1.5 top-32 w-1 h-14 bg-zinc-600 rounded-r-md" />

                {/* Inner Screen Surface */}
                <div className="relative rounded-[38px] bg-[#121212] overflow-hidden min-h-[600px] sm:min-h-[640px] flex flex-col border border-white/5 shadow-inner">
                  {/* Dynamic Island & Status Bar */}
                  <div className="pt-3 px-6 pb-2 flex items-center justify-between text-[11px] text-white/80 select-none">
                    <span className="font-semibold tracking-tight tabular-nums">9:41</span>
                    <div className="w-24 h-5 bg-black rounded-full flex items-center justify-end px-2 gap-1.5 shadow-md">
                      <AudioWaveform className="w-3 h-3 text-[#1ED760]" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {activeStep === 3 && isAirplaneMode ? (
                        <Plane className="w-3.5 h-3.5 text-amber-400" />
                      ) : (
                        <Wifi className="w-3.5 h-3.5 text-white/80" />
                      )}
                    </div>
                  </div>

                  {/* App Navigation inside phone */}
                  <div className="px-5 py-2.5 flex items-center justify-between border-b border-white/5">
                    <span className="text-xs font-bold text-white tracking-tight">Spotify Lab</span>
                    <div className="text-[11px] font-semibold text-[#1ED760]">
                      24-bit Hi-Fi
                    </div>
                  </div>

                  {/* Interactive Screen Content Based on Active Step */}
                  <div className="flex-1 px-5 py-3 flex flex-col justify-between gap-3 overflow-y-auto">
                    {/* STEP 1: Interactive AI Taste Mixer */}
                    {activeStep === 1 && (
                      <div className="flex-1 flex flex-col justify-between gap-3 animate-in fade-in duration-300">
                        <div>
                          <div className="text-[11px] text-[#1ED760] font-semibold tracking-wide uppercase mb-1">
                            Interactive AI Mixer
                          </div>
                          <div className="text-base font-extrabold text-white mb-2.5">
                            취향 태그를 눌러보세요
                          </div>

                          {/* Interactive Clickable Tag Cloud */}
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {TASTE_TAGS.map((tag) => {
                              const active = selectedTags.includes(tag.id);
                              return (
                                <button
                                  key={tag.id}
                                  type="button"
                                  onClick={() => toggleTag(tag.id)}
                                  className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer leading-snug ${
                                    active
                                      ? 'bg-[#1ED760] text-black border-[#1ED760] font-bold shadow-sm'
                                      : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10'
                                  }`}
                                >
                                  {tag.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Central Dynamic Discover Weekly Card */}
                        <div className="relative rounded-2xl p-4 bg-gradient-to-br from-[#212b25] via-[#181818] to-black border border-white/10 shadow-xl overflow-hidden">
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <div className="w-14 h-14 rounded-xl overflow-hidden bg-white/10 shrink-0 shadow-lg">
                              {recommendedTrack.coverUrl ? (
                                <img
                                  src={recommendedTrack.coverUrl}
                                  alt={recommendedTrack.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#1ED760] font-bold">
                                  #{recommendedTrack.rank}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <span className="text-[11px] text-white/50 block">취향 매치율</span>
                              <span className="text-lg font-extrabold text-[#1ED760] tabular-nums">
                                {matchScore}%
                              </span>
                            </div>
                          </div>
                          <div className="text-sm font-bold text-white leading-snug">
                            Discover Weekly
                          </div>
                          <div className="text-[11px] text-white/60 mb-3 leading-snug break-keep">
                            추천 트랙: {recommendedTrack.title} · {recommendedTrack.artist}
                          </div>
                          <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-[#1ED760] h-full rounded-full transition-all duration-500"
                              style={{ width: `${Math.min(100, Number(matchScore))}%` }}
                            />
                          </div>
                        </div>

                        {/* Playable Recommendation Row */}
                        <button
                          type="button"
                          onClick={() => onPlayTrack(recommendedTrack)}
                          className="w-full p-2.5 rounded-xl bg-white/8 hover:bg-white/12 border border-white/10 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#1ED760] text-black flex items-center justify-center shrink-0">
                              {isRecommendedPlaying ? (
                                <Pause className="w-4 h-4 fill-black" />
                              ) : (
                                <Play className="w-4 h-4 fill-black translate-x-0.5" />
                              )}
                            </div>
                            <div className="text-left min-w-0">
                              <div className="text-xs font-bold text-white leading-snug line-clamp-2 break-keep">
                                {recommendedTrack.title}
                              </div>
                              <div className="text-[11px] text-white/60 leading-snug break-keep">
                                {recommendedTrack.artist} · 30초 사운드 데모
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] text-[#1ED760] font-semibold shrink-0">
                            {isRecommendedPlaying ? '재생 중' : '바로 듣기'}
                          </span>
                        </button>
                      </div>
                    )}

                    {/* STEP 2: Interactive Spotify Connect Device Switcher */}
                    {activeStep === 2 && (
                      <div className="flex-1 flex flex-col justify-between gap-3 animate-in fade-in duration-300">
                        <div>
                          <div className="text-[11px] text-[#1ED760] font-semibold tracking-wide uppercase mb-1">
                            Spotify Connect
                          </div>
                          <div className="text-base font-extrabold text-white mb-1.5">
                            출력 기기를 선택하세요
                          </div>
                          <div className="text-[11px] text-white/60 mb-3">
                            클릭하면 딜레이 없이 해당 기기로 음악이 이어집니다.
                          </div>
                        </div>

                        {/* Interactive Device List */}
                        <div className="space-y-2.5">
                          {CONNECT_DEVICES.map((device) => {
                            const isCurrent = activeDevice === device.id;
                            return (
                              <button
                                key={device.id}
                                type="button"
                                onClick={() => setActiveDevice(device.id)}
                                className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer text-left ${
                                  isCurrent
                                    ? 'bg-[#1ED760]/12 border-[#1ED760]/60 shadow-lg shadow-[#1ED760]/10'
                                    : 'bg-white/5 border-white/10 hover:bg-white/10'
                                }`}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div
                                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                      isCurrent ? 'bg-[#1ED760] text-black' : 'bg-white/10 text-white'
                                    }`}
                                  >
                                    {device.icon === 'phone' && <Smartphone className="w-4 h-4" />}
                                    {device.icon === 'laptop' && <Laptop className="w-4 h-4" />}
                                    {device.icon === 'watch' && <Watch className="w-4 h-4" />}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-bold text-white leading-snug">
                                      {device.name}
                                    </div>
                                    <div
                                      className={`text-[11px] leading-snug break-keep ${
                                        isCurrent ? 'text-[#1ED760] font-semibold' : 'text-white/50'
                                      }`}
                                    >
                                      {isCurrent ? `재생 중 · ${device.spec}` : device.spec}
                                    </div>
                                  </div>
                                </div>
                                <span
                                  className={`text-[11px] px-2 py-0.5 rounded font-semibold shrink-0 ${
                                    isCurrent
                                      ? 'bg-[#1ED760] text-black'
                                      : 'bg-white/10 text-white/70'
                                  }`}
                                >
                                  {isCurrent ? '연결됨' : '전환'}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-[11px] text-white/75 flex flex-wrap items-center justify-between gap-1.5">
                          <span>활성 기기</span>
                          <span className="text-[#1ED760] font-bold">
                            {CONNECT_DEVICES.find((d) => d.id === activeDevice)?.name} · 0ms
                          </span>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: Interactive Offline Mode Simulator */}
                    {activeStep === 3 && (
                      <div className="flex-1 flex flex-col justify-between gap-3 animate-in fade-in duration-300">
                        <div>
                          <div className="text-[11px] text-[#1ED760] font-semibold tracking-wide uppercase mb-1">
                            Offline Mode
                          </div>
                          <div className="text-base font-extrabold text-white mb-2.5">
                            비행기 모드 시뮬레이터
                          </div>

                          {/* Interactive Airplane Toggle */}
                          <button
                            type="button"
                            onClick={() => setIsAirplaneMode((prev) => !prev)}
                            className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between mb-3 transition-all cursor-pointer ${
                              isAirplaneMode
                                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                                : 'bg-white/5 border-white/15 text-white/80'
                            }`}
                          >
                            <span className="flex items-center gap-2 text-[11px] font-semibold">
                              <Plane className="w-3.5 h-3.5" />
                              {isAirplaneMode ? '비행기 탑승 모드 켜짐' : '온라인 스트리밍 모드'}
                            </span>
                            <span
                              className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                                isAirplaneMode ? 'bg-[#1ED760] justify-end' : 'bg-white/20 justify-start'
                              }`}
                            >
                              <span className="w-4 h-4 rounded-full bg-black shadow-sm" />
                            </span>
                          </button>
                        </div>

                        {/* Interactive Downloaded Playlists */}
                        <div className="space-y-2">
                          {[
                            { id: 'liked', title: 'Liked Songs (1,420곡)', size: '1.2 GB' },
                            { id: 'focus', title: 'Deep Focus Lo-Fi', size: '380 MB' },
                            { id: 'topkr', title: 'Top Songs - South Korea', size: '240 MB' },
                          ].map((item) => {
                            const isSaved = downloadedIds.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleDownload(item.id)}
                                className="w-full p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-left transition-colors cursor-pointer"
                              >
                                <div className="min-w-0 pr-2">
                                  <div className="text-xs font-bold text-white leading-snug break-keep">
                                    {item.title}
                                  </div>
                                  <div
                                    className={`text-[11px] flex items-center gap-1 font-medium mt-0.5 leading-snug ${
                                      isSaved ? 'text-[#1ED760]' : 'text-white/40'
                                    }`}
                                  >
                                    {isSaved ? (
                                      <>
                                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                                        <span>저장 완료 · {item.size}</span>
                                      </>
                                    ) : (
                                      <>
                                        <Download className="w-3 h-3 shrink-0" />
                                        <span>탭하여 오프라인 저장</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                <span className="text-[11px] text-white/60 px-2 py-0.5 rounded bg-white/5 shrink-0">
                                  {isSaved ? '24-bit 무손실' : '저장'}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Status Bar */}
                        <div className="p-2.5 rounded-xl bg-[#181818] border border-white/10 flex flex-wrap items-center justify-between gap-1.5">
                          <div className="text-[11px] text-white/90 font-medium tabular-nums">
                            데이터 소모 {isAirplaneMode ? '0MB' : '실시간'}
                          </div>
                          <div className="text-[11px] text-[#1ED760] font-bold">
                            {isAirplaneMode ? '로컬 무중단 재생' : 'Wi-Fi 고음질'}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom iOS Home Indicator */}
                  <div className="pb-2 pt-1 flex justify-center">
                    <div className="w-28 h-1 bg-white/40 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="absolute -inset-4 bg-gradient-to-tr from-[#1ED760]/20 to-teal-500/10 rounded-[60px] blur-2xl -z-10 pointer-events-none" />
            </div>
          </div>
        </div>

        {onNavigate && (
          <div className="mt-16 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>홈으로</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chart')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black text-xs font-extrabold transition-colors cursor-pointer"
            >
              <span>다음 페이지: 실시간 차트 50위</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
