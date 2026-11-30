import React, { useEffect, useState } from 'react';
import { Check, Gift, X } from 'lucide-react';
import { PLANS } from '../data/mockData';

interface TrialModalProps {
  isOpen: boolean;
  initialPlanId?: string;
  onClose: () => void;
}

export const TrialModal: React.FC<TrialModalProps> = ({
  isOpen,
  initialPlanId = 'individual',
  onClose,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState(initialPlanId);
  const [email, setEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'kakaopay' | 'toss' | 'naverpay' | 'card'>('kakaopay');
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedPlanId(initialPlanId);
    }
  }, [initialPlanId, isOpen]);

  if (!isOpen) return null;

  const currentPlan = PLANS.find((p) => p.id === selectedPlanId) || PLANS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setErrorMessage('유효한 이메일 주소를 입력해 주세요.');
      return;
    }
    setErrorMessage('');
    setIsSuccess(true);
  };

  const handleReset = () => {
    setIsSuccess(false);
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={handleReset}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-lg bg-[#181818] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Decorative Top Accent Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1ED760] via-emerald-400 to-cyan-400" />

        {/* Close Button */}
        <button
          onClick={handleReset}
          className="absolute top-5 right-5 text-white/50 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        {!isSuccess ? (
          <div>
            {/* Modal Header */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1ED760]/10 border border-[#1ED760]/30 text-[#1ED760] text-xs font-bold mb-3">
                <Gift className="w-3.5 h-3.5" />
                <span>신규 회원 전용 1개월 무료</span>
              </div>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">
                Spotify Premium 시작하기
              </h3>
              <p className="text-xs sm:text-sm text-white/60 mt-1">
                첫 1개월간 비용이 전혀 청구되지 않으며, 체험 기간 중 언제든 해지할 수 있습니다.
              </p>
              <span className="mt-2 inline-block text-[11px] font-semibold text-amber-300/90 bg-amber-500/10 border border-amber-400/25 px-2.5 py-0.5 rounded-full">
                Spotify 공식 아님 · 요금제 UI 체험용 데모 (실제 결제 없음)
              </span>
            </div>

            {/* Plan Selector Carousel/Tabs */}
            <div className="mb-6">
              <label className="text-xs font-bold text-white/80 block mb-2">플랜 선택</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selectedPlanId === plan.id
                        ? 'border-[#1ED760] bg-[#1ED760]/10 ring-1 ring-[#1ED760]'
                        : 'border-white/10 bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-xs font-bold text-white leading-snug">{plan.name}</span>
                      {plan.badge && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-black text-[#1ED760] font-black shrink-0">
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-white/60 mt-0.5 tabular-nums">
                      {plan.monthlyPrice.toLocaleString()}원/월
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div>
                <label className="text-xs font-bold text-white/80 block mb-1.5">
                  Spotify 계정 이메일
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                  required
                />
                {errorMessage && (
                  <p className="text-xs text-rose-400 mt-1">{errorMessage}</p>
                )}
              </div>

              {/* Payment Method Selector (0 won now, verified for subscription) */}
              <div>
                <label className="text-xs font-bold text-white/80 block mb-1.5">
                  체험 인증 결제 수단 (지금 결제 0원)
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('kakaopay')}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                      paymentMethod === 'kakaopay'
                        ? 'border-[#FFE812] bg-[#FFE812]/20 text-yellow-300'
                        : 'border-white/10 bg-white/5 text-white/70'
                    }`}
                  >
                    카카오페이
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('toss')}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                      paymentMethod === 'toss'
                        ? 'border-[#0064FF] bg-[#0064FF]/20 text-blue-400'
                        : 'border-white/10 bg-white/5 text-white/70'
                    }`}
                  >
                    토스페이
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('naverpay')}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                      paymentMethod === 'naverpay'
                        ? 'border-[#03C75A] bg-[#03C75A]/20 text-emerald-400'
                        : 'border-white/10 bg-white/5 text-white/70'
                    }`}
                  >
                    네이버페이
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-white/40 bg-white/20 text-white'
                        : 'border-white/10 bg-white/5 text-white/70'
                    }`}
                  >
                    신용카드
                  </button>
                </div>
              </div>

              {/* Summary box */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-1.5 text-xs text-white/70">
                <div className="flex items-start justify-between gap-3">
                  <span className="shrink-0">선택 플랜</span>
                  <span className="font-bold text-white text-right leading-snug">{currentPlan.name} ({currentPlan.accounts})</span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="shrink-0">오늘 결제 금액</span>
                  <span className="font-extrabold text-[#1ED760] text-right">0원 (1개월 무료)</span>
                </div>
                <div className="flex items-start justify-between gap-3 text-[11px] text-white/40 pt-1 border-t border-white/5 tabular-nums">
                  <span className="shrink-0">1개월 후 자동 결제 금액</span>
                  <span className="text-right">월 {currentPlan.monthlyPrice.toLocaleString()}원 (부가세 포함)</span>
                </div>
              </div>

              {/* Transparent 3-Step Billing Timeline */}
              <div className="grid grid-cols-3 gap-2 text-center p-2.5 rounded-xl bg-black/35 border border-white/8">
                <div>
                  <div className="text-[11px] font-black text-[#1ED760] leading-snug">오늘</div>
                  <div className="text-[11px] font-semibold text-white mt-0.5 leading-snug">0원 즉시 시작</div>
                </div>
                <div className="border-x border-white/10 px-1">
                  <div className="text-[11px] font-black text-white/70 leading-snug">23일 차</div>
                  <div className="text-[11px] font-semibold text-white/80 mt-0.5 leading-snug">종료 사전 알림</div>
                </div>
                <div>
                  <div className="text-[11px] font-black text-white/70 leading-snug">1개월 후</div>
                  <div className="text-[11px] font-semibold text-white/80 mt-0.5 leading-snug">언제든 0원 해지</div>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="w-full py-4 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-sm sm:text-base tracking-tight transition-all duration-200 transform hover:scale-102 shadow-lg shadow-[#1ED760]/30 cursor-pointer mt-2"
              >
                1개월 무료 체험 시작하기 (0원)
              </button>
            </form>

            <div className="text-[11px] text-center text-white/40 mt-4 leading-relaxed">
              체험 기간 종료 전 이메일로 사전 알림을 발송하며 언제든 계정 페이지에서 위약금 없이 해지할 수 있습니다.
            </div>
          </div>
        ) : (
          /* Success Screen */
          <div className="text-center py-6 animate-in zoom-in-95 duration-300">
            <div className="w-16 h-16 rounded-full bg-[#1ED760]/20 text-[#1ED760] flex items-center justify-center mx-auto mb-4 border border-[#1ED760]/40">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <h3 className="text-2xl font-extrabold text-white mb-2">
              Spotify Premium에 오신 것을 환영합니다!
            </h3>
            <p className="text-xs sm:text-sm text-white/70 max-w-sm mx-auto mb-6">
              <span className="text-[#1ED760] font-bold">{email}</span> 계정으로 1개월 무료 프리미엄이 정상 활성화되었습니다.
            </p>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left text-xs space-y-2.5 mb-6">
              <div className="text-[#1ED760] font-bold flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>광고 없는 무제한 스트리밍</span>
              </div>
              <div className="text-[#1ED760] font-bold flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>최대 24비트/44.1kHz 무손실 오디오 & 오프라인 저장</span>
              </div>
              <div className="text-[#1ED760] font-bold flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>Discover Weekly 나만의 플레이리스트 생성 완료</span>
              </div>
            </div>

            <button
              onClick={handleReset}
              className="w-full py-3.5 rounded-full bg-[#1ED760] text-black font-bold text-sm hover:bg-[#1fdf64] transition-all cursor-pointer"
            >
              음악 감상 시작하기
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
