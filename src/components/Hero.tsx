import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  AudioWaveform,
  Check,
  ChevronRight,
  CreditCard,
  Headphones,
  ListMusic,
  Pause,
  Play,
  Smartphone,
} from 'lucide-react';
import { CHART_METADATA, PLANS, TRENDING_TRACKS } from '../data/mockData';
import { PageId, Track } from '../types';
import { audioEngine } from '../utils/audioEngine';

interface HeroProps {
  onOpenTrial: () => void;
  onQuickPreview: () => void;
  onSelectTrack: (track: Track) => void;
  onNavigate: (page: PageId) => void;
  onSelectPlanQuick: (planId: string) => void;
  currentTrack: Track | null;
  isPlaying: boolean;
}

const ROLLING_WORDS = [
  '사운드트랙.',
  '플레이리스트.',
  'AI DJ.',
  '뮤직 스페이스.',
  '감성 믹스.',
];

const QUICK_PAGES: {
  id: PageId;
  step: string;
  title: string;
  desc: string;
  icon: 'chart' | 'lab' | 'pricing' | 'support';
}[] = [
  {
    id: 'chart',
    step: '01',
    title: '차트 참고 50위',
    desc: 'Top 50 출처·기준일 & 사운드 데모',
    icon: 'chart',
  },
  {
    id: 'features',
    step: '02',
    title: '핵심 기능 체험',
    desc: 'AI 믹서 · Connect · 오프라인 랩',
    icon: 'lab',
  },
  {
    id: 'pricing',
    step: '03',
    title: '요금제 & 절약 계산',
    desc: '맞춤 추천 · 타사 전환 절약 비교',
    icon: 'pricing',
  },
  {
    id: 'support',
    step: '04',
    title: '지원 · 앱 다운로드',
    desc: '기기 설치 · 고객지원 · 0원 시작',
    icon: 'support',
  },
];

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace('#', '');
  if (cleaned.length !== 6) return `rgba(30, 215, 96, ${alpha})`;
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenTrial,
  onQuickPreview,
  onSelectTrack,
  onNavigate,
  onSelectPlanQuick,
  currentTrack,
  isPlaying,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [wordIndex, setWordIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPricingCardHovered, setIsPricingCardHovered] = useState(false);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mousePos = useRef({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 });
  const isPlayingRef = useRef(isPlaying);
  const accentColorRef = useRef('#1ED760');

  const topThreeTracks = TRENDING_TRACKS.slice(0, 3);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    accentColorRef.current = currentTrack?.accentColor || '#1ED760';
  }, [currentTrack?.accentColor]);

  // Rolling typing effect
  useEffect(() => {
    const currentFullText = ROLLING_WORDS[wordIndex];
    const typingSpeed = isDeleting ? 45 : 90;

    let pauseTimer: ReturnType<typeof setTimeout> | null = null;
    const timer = setTimeout(() => {
      if (!isDeleting) {
        if (displayedText.length < currentFullText.length) {
          setDisplayedText(currentFullText.slice(0, displayedText.length + 1));
        } else {
          pauseTimer = setTimeout(() => setIsDeleting(true), 1800);
        }
      } else {
        if (displayedText.length > 0) {
          setDisplayedText(currentFullText.slice(0, displayedText.length - 1));
        } else {
          setIsDeleting(false);
          setWordIndex((prev) => (prev + 1) % ROLLING_WORDS.length);
        }
      }
    }, typingSpeed);

    return () => {
      clearTimeout(timer);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [displayedText, isDeleting, wordIndex]);

  // 3D Audio Waveform Canvas with Cursor Parallax + Track-Accent Reactivity
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let step = 0;
    let smoothedEnergy = 0;

    const handleResize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.parentElement?.clientWidth || window.innerWidth;
      const h = canvas.parentElement?.clientHeight || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mousePos.current.targetX = Math.max(0, Math.min(1, x));
      mousePos.current.targetY = Math.max(0, Math.min(1, y));
    };

    window.addEventListener('mousemove', handleMouseMove);

    const render = () => {
      const liveEnergy = isPlayingRef.current ? audioEngine.getNormalizedEnergy() : 0;
      smoothedEnergy += (liveEnergy - smoothedEnergy) * 0.15;
      step += 1 + smoothedEnergy * 1.4;

      mousePos.current.x += (mousePos.current.targetX - mousePos.current.x) * 0.06;
      mousePos.current.y += (mousePos.current.targetY - mousePos.current.y) * 0.06;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      const activeAccent = accentColorRef.current;
      const waves = [
        { color: hexToRgba(activeAccent, 0.44), stroke: hexToRgba(activeAccent, 0.9), speed: 0.015, amp: 55, freq: 0.007, yOffset: 0.58 },
        { color: 'rgba(16, 185, 129, 0.35)', stroke: 'rgba(16, 185, 129, 0.85)', speed: 0.022, amp: 75, freq: 0.005, yOffset: 0.62 },
        { color: 'rgba(6, 182, 212, 0.25)', stroke: 'rgba(6, 182, 212, 0.8)', speed: 0.011, amp: 45, freq: 0.009, yOffset: 0.66 },
        { color: 'rgba(30, 215, 96, 0.2)', stroke: 'rgba(30, 215, 96, 0.75)', speed: 0.028, amp: 90, freq: 0.004, yOffset: 0.54 },
      ];

      const bgGrad = ctx.createRadialGradient(
        width * mousePos.current.x,
        height * 0.45,
        50,
        width * 0.5,
        height * 0.5,
        width * 0.8
      );
      bgGrad.addColorStop(0, hexToRgba(activeAccent, 0.14 + smoothedEnergy * 0.18));
      bgGrad.addColorStop(0.5, 'rgba(18, 18, 18, 0.6)');
      bgGrad.addColorStop(1, 'rgba(18, 18, 18, 0.95)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      waves.forEach((w, waveIdx) => {
        const dynamicAmp = w.amp * (1 + smoothedEnergy * 0.8);
        ctx.beginPath();
        const baseCy = height * w.yOffset + (mousePos.current.y - 0.5) * 60;
        ctx.moveTo(0, height);

        for (let x = 0; x <= width; x += 12) {
          const mouseInfluence = (1 - Math.abs(x / width - mousePos.current.x)) * 40;
          const sine1 = Math.sin(x * w.freq + step * w.speed + waveIdx);
          const sine2 = Math.cos(x * w.freq * 1.8 - step * w.speed * 0.6);
          const sine3 = Math.sin(x * 0.02 + step * 0.05);

          const y =
            baseCy +
            (sine1 * dynamicAmp + sine2 * (dynamicAmp * 0.4) + sine3 * 6) +
            mouseInfluence;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, baseCy - dynamicAmp, 0, height);
        grad.addColorStop(0, w.color);
        grad.addColorStop(0.7, 'rgba(18, 18, 18, 0.85)');
        grad.addColorStop(1, 'rgba(18, 18, 18, 1)');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        for (let x = 0; x <= width; x += 12) {
          const mouseInfluence = (1 - Math.abs(x / width - mousePos.current.x)) * 40;
          const sine1 = Math.sin(x * w.freq + step * w.speed + waveIdx);
          const sine2 = Math.cos(x * w.freq * 1.8 - step * w.speed * 0.6);
          const sine3 = Math.sin(x * 0.02 + step * 0.05);

          const y =
            baseCy +
            (sine1 * dynamicAmp + sine2 * (dynamicAmp * 0.4) + sine3 * 6) +
            mouseInfluence;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.stroke;
        ctx.lineWidth = 1.5 + smoothedEnergy * 1.3;
        ctx.stroke();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const renderPageIcon = (icon: 'chart' | 'lab' | 'pricing' | 'support') => {
    const cls = 'w-4 h-4 text-[#1ED760] shrink-0';
    if (icon === 'chart') return <ListMusic className={cls} />;
    if (icon === 'lab') return <Smartphone className={cls} />;
    if (icon === 'pricing') return <CreditCard className={cls} />;
    return <Headphones className={cls} />;
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-24 pb-14 px-6">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-[140px] pointer-events-none transition-colors duration-700"
        style={{
          backgroundColor: hexToRgba(currentTrack?.accentColor || '#1ED760', 0.14),
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto text-center flex flex-col items-center w-full">
        {/* Clean Editorial Kicker */}
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs md:text-sm text-white/75 mb-5 leading-relaxed">
          <AudioWaveform className="w-4 h-4 text-[#1ED760] shrink-0" />
          <span>Spotify Korea UI Renewal Demo</span>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[11px] font-bold">
            Spotify 공식 아님
          </span>
          {isPlaying && currentTrack && (
            <>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-white font-medium break-keep max-w-[240px] sm:max-w-xs">
                데모 재생 중: {currentTrack.title}
              </span>
            </>
          )}
        </div>

        {/* Dynamic Rolling Typography Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-[1.15] mb-5 text-balance">
          당신을 완벽히 이해하는
          <br />
          단 하나의{' '}
          <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#1ED760] via-emerald-300 to-[#1ed7a5] underline decoration-[#1ED760]/30 underline-offset-8">
            {displayedText}
            <span className="inline-block w-1 h-[0.9em] bg-[#1ED760] ml-1 align-middle animate-pulse" />
          </span>
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-white/70 max-w-2xl mx-auto leading-relaxed mb-7 text-balance break-keep">
          음질 A/B 필터 비교와 3-Band EQ, 가상 싱크 데모까지.
          <br className="hidden sm:inline" />
          본 사이트는 <strong className="text-amber-300 font-semibold">Spotify 공식 아님</strong>(비공식 리뉴얼 데모)이며, 실제 음원 및 원문 가사 대신 무저작권 사운드 데모를 재생합니다.
        </p>

        {/* Action Cluster */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-3.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onOpenTrial()}
            className="w-full sm:w-auto px-7 md:px-9 py-3.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-sm md:text-base tracking-tight transition-all duration-300 transform hover:scale-105 active:scale-95 animate-pulse-glow shadow-2xl flex items-center justify-center gap-2 cursor-pointer sm:whitespace-nowrap leading-snug"
          >
            <span>1개월 무료 체험 시작하기</span>
            <ArrowRight className="w-4 h-4 text-black shrink-0" strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={onQuickPreview}
            className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/8 hover:bg-white/15 text-white font-semibold text-sm md:text-base border border-white/15 hover:border-[#1ED760]/50 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer sm:whitespace-nowrap leading-snug"
          >
            <Play className="w-4 h-4 text-[#1ED760] fill-[#1ED760] shrink-0" />
            <span>{isPlaying ? '실시간 사운드 반응 중' : '1위곡 사운드 데모 듣기'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('chart')}
            className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/5 hover:bg-white/12 text-white/90 font-semibold text-sm md:text-base border border-white/15 hover:border-[#1ED760]/50 transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer sm:whitespace-nowrap leading-snug"
          >
            <ListMusic className="w-4 h-4 text-[#1ED760] shrink-0" />
            <span>차트 50위 보기</span>
            <ChevronRight className="w-4 h-4 text-white/70 shrink-0" />
          </button>
        </div>

        {/* Above-the-fold TOP 3 Quick Live Switcher */}
        <div className="mt-7 w-full max-w-3xl bg-[#181818]/85 backdrop-blur-md border border-white/10 rounded-2xl p-2.5 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-0.5">
            <div className="text-[11px] font-bold text-white/60 tracking-wider flex items-center gap-1.5">
              <span>TOP 3 사운드 데모 ({CHART_METADATA.referenceDateShort} 차트 참고)</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('chart')}
              className="text-[11px] font-bold text-[#1ED760] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>전체 1~50위 차트 페이지로 이동</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {topThreeTracks.map((track) => {
              const isThisPlaying = isPlaying && currentTrack?.rank === track.rank;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer border ${
                    isThisPlaying
                      ? 'bg-[#1ED760]/15 border-[#1ED760]/50 text-white'
                      : 'bg-white/[0.03] hover:bg-white/[0.08] border-transparent text-white/80'
                  }`}
                >
                  <span className="text-[11px] font-black text-[#1ED760] tabular-nums shrink-0">
                    {track.rank}위
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-snug line-clamp-2">{track.title}</div>
                    <div className="text-[11px] text-white/50 leading-snug truncate">{track.artist}</div>
                  </div>
                  {isThisPlaying ? (
                    <Pause className="w-3.5 h-3.5 text-[#1ED760] fill-[#1ED760] shrink-0" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-white/60 fill-white/60 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Page Explorer Cards (No Scrolling Needed) */}
        <div className="mt-5 w-full max-w-4xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-left">
          {QUICK_PAGES.map((page) => {
            const isPricingCard = page.id === 'pricing';
            return (
              <div
                key={page.id}
                className="relative"
                onMouseEnter={() => {
                  if (isPricingCard) {
                    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
                    setIsPricingCardHovered(true);
                  }
                }}
                onMouseLeave={() => {
                  if (isPricingCard) {
                    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
                    hoverCloseTimer.current = setTimeout(() => setIsPricingCardHovered(false), 140);
                  }
                }}
              >
                {/* Hover Plan Selector Popup above 03. 요금제 Card */}
                {isPricingCard && isPricingCardHovered && (
                  <div className="hidden md:block absolute bottom-full left-1/2 -translate-x-1/2 pb-2.5 z-30 w-64 animate-in fade-in slide-in-from-bottom-1 duration-150">
                    <div className="bg-[#181818]/98 backdrop-blur-xl border border-[#1ED760]/35 rounded-2xl p-2 shadow-2xl shadow-black/80">
                      <div className="px-2 pt-1 pb-1.5 mb-1 border-b border-white/10 text-[11px] font-bold text-[#1ED760]">
                        요금제 바로 선택 (1개월 무료)
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {PLANS.map((plan) => (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsPricingCardHovered(false);
                              onSelectPlanQuick(plan.id);
                            }}
                            className="p-2 rounded-xl bg-white/[0.04] hover:bg-[#1ED760] text-white hover:text-black border border-white/8 hover:border-[#1ED760] transition-all text-left cursor-pointer group/plan"
                          >
                            <div className="text-xs font-extrabold leading-snug">{plan.name}</div>
                            <div className="text-[11px] text-white/60 group-hover/plan:text-black/80 tabular-nums leading-snug">
                              {plan.monthlyPrice.toLocaleString('ko-KR')}원/월
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate(page.id)}
                  className="w-full h-full group p-3.5 rounded-2xl bg-[#181818]/80 hover:bg-[#202a23] border border-white/10 hover:border-[#1ED760]/50 transition-all duration-200 flex items-start justify-between gap-2.5 cursor-pointer text-left"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      {renderPageIcon(page.icon)}
                      <span className="text-[11px] font-bold text-[#1ED760] tabular-nums">
                        {page.step}.
                      </span>
                      <span className="text-xs font-extrabold text-white group-hover:text-[#1ED760] transition-colors leading-snug">
                        {page.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-white/55 leading-snug break-keep">
                      {page.desc}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/35 group-hover:text-[#1ED760] group-hover:translate-x-0.5 transition-all shrink-0 mt-0.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Micro Trust Guarantee */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-y-2 gap-x-5 text-xs text-white/50">
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[#1ED760]" />
            언제든 클릭 한 번으로 해지
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[#1ED760]" />
            약정 없이 0원 시작
          </span>
          <span className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-[#1ED760]" />
            카카오페이 / 토스 / 네이버페이 지원
          </span>
        </div>
      </div>
    </section>
  );
};
