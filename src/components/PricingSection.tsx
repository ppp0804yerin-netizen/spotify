import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  AudioWaveform,
  Award,
  Check,
  Download,
  GraduationCap,
  Sliders,
  User,
  Users,
  Wifi,
} from 'lucide-react';
import { PLANS } from '../data/mockData';
import { PageId, Plan } from '../types';

interface PricingSectionProps {
  focusedPlanId?: string;
  onSelectPlan: (planId: string) => void;
  onNavigate?: (page: PageId) => void;
}

type PersonaId = 'solo' | 'basic' | 'couple' | 'student';

const PERSONAS: {
  id: PersonaId;
  label: string;
  sublabel: string;
  planId: string;
  peopleCount: number;
  icon: 'user' | 'couple' | 'basic' | 'student';
}[] = [
  { id: 'solo', label: '무손실 1인 (개인)', sublabel: '24비트/44.1kHz + 저장', planId: 'individual', peopleCount: 1, icon: 'user' },
  { id: 'basic', label: '가성비 스트리밍 (1인)', sublabel: '광고 없음 · 저장 제외', planId: 'basic', peopleCount: 1, icon: 'basic' },
  { id: 'couple', label: '커플 / 룸메 (2인)', sublabel: '독립 계정 2개 + 무손실', planId: 'duo', peopleCount: 2, icon: 'couple' },
  { id: 'student', label: '대학생 인증 (1인)', sublabel: '45% 학생 특별 할인', planId: 'student', peopleCount: 1, icon: 'student' },
];

type CompetitorId = 'youtube' | 'melon' | 'apple' | 'genie';

const COMPETITORS: {
  id: CompetitorId;
  name: string;
  monthlyFee: number;
  note: string;
}[] = [
  { id: 'youtube', name: '유튜브 뮤직 / 프리미엄', monthlyFee: 14900, note: '월 14,900원 기준' },
  { id: 'melon', name: '멜론 스트리밍 클럽', monthlyFee: 11990, note: '월 11,990원 (VAT포함)' },
  { id: 'apple', name: '애플 뮤직 개인', monthlyFee: 8900, note: '월 8,900원 기준' },
  { id: 'genie', name: '지니 / 플로 무제한', monthlyFee: 11990, note: '월 11,990원 (VAT포함)' },
];

const UPGRADE_HIGHLIGHTS = [
  {
    icon: Sliders,
    title: '24비트/44.1kHz 무손실 + EQ',
    desc: '스튜디오급 무손실 오디오와 Original · Bass+ · Vocal · Spatial 3D 튜닝',
  },
  {
    icon: Wifi,
    title: '2,000+ 기기 완벽 지원',
    desc: 'CarPlay · Android Auto · 스마트워치 · 콘솔 간 0ms 핸드오프 재생',
  },
  {
    icon: Download,
    title: '오프라인 백업 & 저장',
    desc: '수천 곡 직접 저장은 물론 최근 감상곡 자동 오프라인 백업 지원',
  },
  {
    icon: AudioWaveform,
    title: 'AI DJ · 데이리스트 · 잼',
    desc: '시간대별 자동 믹스 데이리스트와 친구와의 실시간 잼(Jam) 감상',
  },
];

function planIdToPersona(planId?: string): PersonaId {
  if (planId === 'individual') return 'solo';
  if (planId === 'basic') return 'basic';
  if (planId === 'student') return 'student';
  return 'couple';
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  focusedPlanId,
  onSelectPlan,
  onNavigate,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>(() =>
    planIdToPersona(focusedPlanId)
  );
  const [competitor, setCompetitor] = useState<CompetitorId>('youtube');

  useEffect(() => {
    if (focusedPlanId) {
      setSelectedPersona(planIdToPersona(focusedPlanId));
    }
  }, [focusedPlanId]);

  const formatPrice = (price: number) => {
    return price.toLocaleString('ko-KR');
  };

  const activePersonaConfig = useMemo(
    () => PERSONAS.find((p) => p.id === selectedPersona) || PERSONAS[1],
    [selectedPersona]
  );

  const recommendedPlan = useMemo(
    () => PLANS.find((p) => p.id === activePersonaConfig.planId) || PLANS[0],
    [activePersonaConfig]
  );

  const effectiveMonthlyTotal =
    billingCycle === 'monthly'
      ? recommendedPlan.monthlyPrice
      : Math.round(recommendedPlan.yearlyPrice / 12);

  const effectivePerPerson = Math.round(effectiveMonthlyTotal / activePersonaConfig.peopleCount);
  const annualSavings = recommendedPlan.monthlyPrice * 12 - recommendedPlan.yearlyPrice;

  const activeCompetitor =
    COMPETITORS.find((c) => c.id === competitor) || COMPETITORS[0];
  const yearlySwitchSavings =
    (activeCompetitor.monthlyFee - effectivePerPerson) * 12 + effectivePerPerson;

  const renderPersonaIcon = (icon: 'user' | 'couple' | 'basic' | 'student', isActive: boolean) => {
    const cls = `w-4 h-4 ${isActive ? 'text-black' : 'text-[#1ED760]'}`;
    if (icon === 'user' || icon === 'basic') return <User className={cls} />;
    if (icon === 'couple') return <Users className={cls} />;
    return <GraduationCap className={cls} />;
  };

  return (
    <section
      id="pricing"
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
            <span className="text-xs text-white/45">페이지 03 · 프리미엄 요금제 & 절약 비교</span>
          </div>
        )}

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs uppercase font-bold tracking-wider text-[#1ED760] mb-3 block">
            Pricing & Membership
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-4 text-balance">
            나에게 딱 맞는 프리미엄 플랜
          </h2>
          <p className="text-white/60 text-base md:text-lg mb-8 text-balance">
            모든 플랜에서 광고 없는 고음질 스트리밍과 오프라인 다운로드를 즐길 수 있습니다. 지금 1개월 무료로 시작하세요.
          </p>

          {/* Monthly / Yearly Billing Toggle with Nudge Badge */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 p-1.5 rounded-3xl sm:rounded-full bg-[#181818] border border-white/10 shadow-lg relative max-w-full">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer leading-snug ${
                billingCycle === 'monthly'
                  ? 'bg-white text-black shadow-md'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              월간 결제
            </button>

            <button
              onClick={() => setBillingCycle('yearly')}
              className={`relative px-5 sm:px-6 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 flex flex-wrap items-center justify-center gap-2 cursor-pointer leading-snug ${
                billingCycle === 'yearly'
                  ? 'bg-[#1ED760] text-black shadow-lg shadow-[#1ED760]/30'
                  : 'text-white/70 hover:text-white'
              }`}
            >
              <span>연간 결제</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-black text-[#1ED760] font-black tracking-tight animate-pulse whitespace-nowrap">
                최대 2개월 무료
              </span>
            </button>
          </div>
        </div>

        {/* Upgrade Comparison Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {UPGRADE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl bg-[#181818] border border-white/8 p-4 flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-[#1ED760]/12 border border-[#1ED760]/25 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#1ED760]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white mb-1">{item.title}</div>
                  <p className="text-[11px] text-white/55 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Interactive Smart Plan Finder Simulator */}
        <div className="mb-12 rounded-3xl bg-[#181818] border border-white/10 p-5 md:p-6 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3">
                <Award className="w-4 h-4 text-[#1ED760] shrink-0" />
                <span className="text-xs font-bold text-white">
                  내 상황 맞춤 요금제 시뮬레이터
                </span>
                <span className="text-[11px] text-white/45 leading-snug">
                  사용 인원 및 환경을 선택하면 실질 1인당 요금을 계산합니다
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                {PERSONAS.map((persona) => {
                  const isActive = selectedPersona === persona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => setSelectedPersona(persona.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        isActive
                          ? 'bg-[#1ED760] text-black border-[#1ED760] shadow-lg shadow-[#1ED760]/20'
                          : 'bg-black/30 text-white border-white/10 hover:border-white/25 hover:bg-white/5'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          isActive ? 'bg-black/15' : 'bg-white/5'
                        }`}
                      >
                        {renderPersonaIcon(persona.icon, isActive)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold leading-snug break-keep">
                          {persona.label}
                        </div>
                        <div
                          className={`text-[11px] leading-snug break-keep mt-0.5 ${
                            isActive ? 'text-black/75 font-semibold' : 'text-white/50'
                          }`}
                        >
                          {persona.sublabel}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Real-time Cost Breakdown Result */}
            <div className="lg:w-80 shrink-0 rounded-2xl bg-black/45 border border-[#1ED760]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold text-[#1ED760]">
                  추천 플랜 · {recommendedPlan.name}
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-xs text-white/60">1인당 월</span>
                  <span className="text-2xl font-extrabold text-white font-mono tabular-nums">
                    {formatPrice(effectivePerPerson)}원
                  </span>
                </div>
                <div className="text-[11px] text-white/50 mt-0.5 tabular-nums leading-snug">
                  {activePersonaConfig.peopleCount > 1
                    ? `${activePersonaConfig.peopleCount}인 기준 · 연 ${formatPrice(annualSavings)}원 절약`
                    : `연간 결제 시 ${formatPrice(annualSavings)}원 절약`}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(recommendedPlan.id)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-xs whitespace-nowrap transition-transform hover:scale-105 cursor-pointer"
              >
                선택 시작
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {PLANS.map((plan: Plan) => {
            const isPopular = plan.badgeType === 'popular';
            const isDiscount = plan.badgeType === 'discount';
            const isSimulatorMatch = recommendedPlan.id === plan.id;
            const displayPrice =
              billingCycle === 'monthly'
                ? plan.monthlyPrice
                : Math.round(plan.yearlyPrice / 12);

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-7 flex flex-col justify-between transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl ${
                  isSimulatorMatch
                    ? 'bg-gradient-to-b from-[#1c2e22] via-[#181818] to-[#181818] border-2 border-[#1ED760] shadow-xl shadow-[#1ED760]/15 ring-1 ring-[#1ED760]'
                    : isPopular
                    ? 'bg-gradient-to-b from-[#18241c] via-[#181818] to-[#181818] border border-[#1ED760]/40 hover:border-[#1ED760]'
                    : 'bg-[#181818] border border-white/10 hover:border-white/25'
                }`}
              >
                {/* Header Badge */}
                {(isSimulatorMatch || plan.badge) && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-extrabold uppercase px-3.5 py-1 rounded-full shadow-md ${
                        isSimulatorMatch
                          ? 'bg-[#1ED760] text-black tracking-wider'
                          : isPopular
                          ? 'bg-[#1ED760] text-black tracking-wider'
                          : isDiscount
                          ? 'bg-amber-400 text-black tracking-wider'
                          : 'bg-indigo-500 text-white tracking-wider'
                      }`}
                    >
                      {isSimulatorMatch ? '맞춤 추천 플랜' : plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  {/* Plan Name & Target */}
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2 mt-1">
                    <h3 className="text-xl font-bold text-white tracking-tight">{plan.name}</h3>
                    <span className="text-xs text-white/50">{plan.nameKo}</span>
                  </div>

                  {/* Account Allocation Info */}
                  <div className="text-xs text-[#1ED760] font-semibold mb-5 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{plan.accounts}</span>
                  </div>

                  {/* Price Box */}
                  <div className="mb-4 pb-4 border-b border-white/10">
                    <div className="flex items-baseline gap-1">
                      <span className="text-xs text-white/60">월</span>
                      <span className="text-3xl font-extrabold text-white tracking-tight font-mono tabular-nums">
                        {formatPrice(displayPrice)}원
                      </span>
                    </div>
                    <div className="text-[11px] text-white/40 mt-1 tabular-nums">
                      {billingCycle === 'monthly' ? (
                        '부가세 포함 / 매월 자동 결제'
                      ) : (
                        <span className="text-emerald-400 font-medium">
                          연 {formatPrice(plan.yearlyPrice)}원 (2개월 무료 적용)
                        </span>
                      )}
                    </div>

                    {/* Per-Person Effective Cost */}
                    {plan.perPersonNote && (
                      <div className="mt-2.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-white/85 font-medium flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#1ED760] shrink-0" />
                        <span>{plan.perPersonNote}</span>
                      </div>
                    )}
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-3 mb-8 text-xs text-white/80 leading-relaxed">
                    {plan.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <Check className="w-3.5 h-3.5 text-[#1ED760] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card CTA Action */}
                <div>
                  <button
                    onClick={() => onSelectPlan(plan.id)}
                    className={`w-full py-3.5 rounded-full font-bold text-xs sm:text-sm transition-all duration-200 cursor-pointer ${
                      isSimulatorMatch || isPopular
                        ? 'bg-[#1ED760] hover:bg-[#1fdf64] text-black shadow-lg shadow-[#1ED760]/20 hover:scale-102'
                        : 'bg-white/10 hover:bg-white/20 text-white border border-white/10 hover:scale-102'
                    }`}
                  >
                    1개월 무료 체험 시작하기
                  </button>
                  <p className="text-[11px] text-center text-white/40 mt-2 leading-snug">
                    무료 체험 후 언제든 해지 가능
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Competitor Platform Comparison & 30-Second Playlist Migration */}
        <div className="mt-12 rounded-3xl bg-[#181818] border border-white/10 p-6 md:p-8 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1ED760] mb-2">
                <ArrowRightLeft className="w-4 h-4" />
                <span>타 스트리밍 플랫폼 전환 비교 & 30초 플레이리스트 이동</span>
              </div>
              <h3 className="text-xl md:text-2xl font-extrabold text-white mb-4">
                지금 쓰는 음원 앱에서 넘어오면 연간 얼마나 아낄까요?
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-5">
                {COMPETITORS.map((item) => {
                  const active = competitor === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCompetitor(item.id)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1ED760]/15 border-[#1ED760] text-white'
                          : 'bg-black/30 border-white/10 text-white/65 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-bold leading-snug break-keep">{item.name}</div>
                      <div className="text-[11px] text-white/45 mt-1 tabular-nums leading-snug">
                        {item.note}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 3-Step Seamless Migration Flow */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { step: '01', title: '기존 앱 계정 연결', desc: '멜론 · 유튜브 재생목록 불러오기' },
                  { step: '02', title: '30초 자동 매칭', desc: '1억 곡 DB 기반 좋아요 · 리스트 동기화' },
                  { step: '03', title: '첫 달 0원 감상', desc: 'AI DJ & 24-bit 사운드 즉시 시작' },
                ].map((m) => (
                  <div
                    key={m.step}
                    className="p-3 rounded-xl bg-black/30 border border-white/8"
                  >
                    <span className="text-[11px] font-black text-[#1ED760] tabular-nums">
                      STEP {m.step}
                    </span>
                    <div className="text-xs font-bold text-white mt-0.5 leading-snug">{m.title}</div>
                    <div className="text-[11px] text-white/50 mt-0.5 leading-relaxed">{m.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Calculated Annual Advantage Card */}
            <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#1d2e23] via-[#141414] to-[#111111] border border-[#1ED760]/35 p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs text-white/60 mb-1">
                  {activeCompetitor.name} → Spotify {recommendedPlan.name} 전환 시
                </div>
                <div className="text-3xl md:text-4xl font-extrabold text-white tracking-tight tabular-nums mt-1">
                  {yearlySwitchSavings > 0
                    ? `연 ${formatPrice(yearlySwitchSavings)}원`
                    : '첫 달 0원'}
                  <span className="text-base font-bold text-[#1ED760] ml-2">
                    {yearlySwitchSavings > 0 ? '실질 절약' : '무료 혜택'}
                  </span>
                </div>
                <p className="text-xs text-white/60 mt-2 leading-relaxed">
                  신규 1개월 무료 혜택({formatPrice(recommendedPlan.monthlyPrice)}원 상당)과{' '}
                  {activePersonaConfig.peopleCount > 1
                    ? `${recommendedPlan.name} 1인당 월 ${formatPrice(effectivePerPerson)}원 체감가`
                    : '연간 결제 최대 2개월 무료'}{' '}
                  기준 비교 결과입니다.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(recommendedPlan.id)}
                className="mt-5 w-full py-3.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-xs sm:text-sm transition-transform hover:scale-[1.02] cursor-pointer"
              >
                플레이리스트 그대로 1개월 무료 전환하기
              </button>
            </div>
          </div>
        </div>

        {/* Footnote about Basic/Duo/Student verification */}
        <div className="mt-10 text-center text-xs text-white/40 max-w-2xl mx-auto leading-relaxed">
          * 모든 요금은 대한민국 부가가치세(VAT)가 포함된 금액입니다.
          <br />
          * 듀오 요금제는 같은 주소지에 거주하는 2인을 위한 요금제이며, 학생 요금제는 승인된 대학 재학생 대상(연 1회 재인증)입니다.
          <br />
          * Premium 베이직은 오프라인 다운로드 기능이 제외된 스트리밍 전용 요금제입니다.
        </div>

        {onNavigate && (
          <div className="mt-14 pt-8 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('chart')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>이전: 실시간 차트</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('support')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black text-xs font-extrabold transition-colors cursor-pointer"
            >
              <span>다음 페이지: 지원 · 다운로드</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
