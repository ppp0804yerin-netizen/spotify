import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronRight, GraduationCap, Sparkles, User, Users } from 'lucide-react';
import { PLANS } from '../data/mockData';
import { PageId } from '../types';

interface GNBProps {
  activePage: PageId;
  focusedPlanId?: string;
  loggedInUser?: string | null;
  onNavigate: (page: PageId) => void;
  onSelectPlanQuick: (planId: string) => void;
  onOpenLogin: () => void;
  onLogout?: () => void;
  onOpenTrial: () => void;
}

const NAV_ITEMS: { id: PageId; label: string; mobileLabel: string }[] = [
  { id: 'home', label: '홈', mobileLabel: '홈 (메인 쇼케이스)' },
  { id: 'features', label: '기능 체험', mobileLabel: '기능 체험 (스마트폰 랩)' },
  { id: 'chart', label: '실시간 차트', mobileLabel: '차트 50위 (출처·기준일 표기)' },
  { id: 'pricing', label: '요금제', mobileLabel: '요금제 비교 & 절약 계산' },
  { id: 'support', label: '지원 · 다운로드', mobileLabel: '지원 및 앱 다운로드' },
];

export const GNB: React.FC<GNBProps> = ({
  activePage,
  focusedPlanId,
  loggedInUser,
  onNavigate,
  onSelectPlanQuick,
  onOpenLogin,
  onLogout,
  onOpenTrial,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPricingMenuOpen, setIsPricingMenuOpen] = useState(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const openPricingMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    setIsPricingMenuOpen(true);
  };

  const scheduleClosePricingMenu = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setIsPricingMenuOpen(false);
    }, 140);
  };

  const handleNavClick = (page: PageId) => {
    setIsMobileMenuOpen(false);
    setIsPricingMenuOpen(false);
    onNavigate(page);
  };

  const handlePickPlan = (planId: string) => {
    setIsMobileMenuOpen(false);
    setIsPricingMenuOpen(false);
    onSelectPlanQuick(planId);
  };

  const renderPlanIcon = (planId: string) => {
    const cls = 'w-4 h-4 text-[#1ED760] shrink-0';
    if (planId === 'duo') return <Users className={cls} />;
    if (planId === 'student') return <GraduationCap className={cls} />;
    if (planId === 'basic') return <Sparkles className={cls} />;
    return <User className={cls} />;
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || activePage !== 'home'
          ? 'bg-[#121212]/90 backdrop-blur-md border-b border-white/10 py-3.5 shadow-2xl shadow-black/40'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between gap-3 sm:gap-6 md:gap-8">
        {/* Zone 1: Spotify Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-white font-bold tracking-tight text-xl md:text-2xl whitespace-nowrap shrink-0 group focus:outline-none cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full bg-[#1ED760] flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-md shadow-[#1ED760]/30">
            <svg
              className="w-5 h-5 text-black"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.625.625 0 0 1-.861.206c-2.361-1.442-5.334-1.769-8.835-.97a.625.625 0 1 1-.277-1.22c3.83-.872 7.126-.499 9.767 1.123a.625.625 0 0 1 .206.861zm1.226-2.723a.782.782 0 0 1-1.077.257c-2.7-1.66-6.817-2.138-10.013-1.168a.781.781 0 1 1-.455-1.494c3.655-1.11 8.204-.57 11.288 1.328a.782.782 0 0 1 .257 1.077zm.105-2.835C14.685 8.948 9.362 8.766 6.27 9.704a.937.937 0 1 1-.543-1.794c3.55-1.076 9.42-.871 13.169 1.353a.938.938 0 1 1-.98 1.603z" />
            </svg>
          </div>
          <span className="font-extrabold tracking-tight">Spotify</span>
          <span className="hidden lg:inline-block text-[11px] font-bold text-amber-300 bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 rounded-full">
            공식 아님
          </span>
        </button>

        {/* Zone 2: Page Switcher Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;

            if (item.id === 'pricing') {
              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={openPricingMenu}
                  onMouseLeave={scheduleClosePricingMenu}
                >
                  <button
                    type="button"
                    onClick={() => handleNavClick('pricing')}
                    aria-expanded={isPricingMenuOpen}
                    aria-haspopup="menu"
                    className={`relative py-1 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'text-[#1ED760] font-bold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isPricingMenuOpen ? 'rotate-180 text-[#1ED760]' : ''
                      }`}
                    />
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#1ED760]" />
                    )}
                  </button>

                  {/* Hover Dropdown Popup for Plan Selection */}
                  {isPricingMenuOpen && (
                    <div
                      role="menu"
                      aria-label="요금제 빠른 선택"
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50 w-76 animate-in fade-in slide-in-from-top-1 duration-150"
                    >
                      <div className="bg-[#181818]/98 backdrop-blur-xl border border-white/15 rounded-2xl p-2.5 shadow-2xl shadow-black/80">
                        <div className="flex items-center justify-between px-2.5 pt-1 pb-2 mb-1.5 border-b border-white/10">
                          <span className="text-[11px] font-bold text-[#1ED760]">
                            요금제 바로 선택 (1개월 무료)
                          </span>
                          <button
                            type="button"
                            onClick={() => handleNavClick('pricing')}
                            className="text-[11px] font-semibold text-white/60 hover:text-white flex items-center gap-0.5 cursor-pointer"
                          >
                            <span>전체 비교</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="space-y-1">
                          {PLANS.map((plan) => {
                            const isSelectedPlan =
                              activePage === 'pricing' && focusedPlanId === plan.id;
                            return (
                              <button
                                key={plan.id}
                                type="button"
                                role="menuitem"
                                onClick={() => handlePickPlan(plan.id)}
                                className={`w-full px-3 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                  isSelectedPlan
                                    ? 'bg-[#1ED760]/15 border-[#1ED760]/50 text-white'
                                    : 'bg-white/[0.02] hover:bg-white/[0.08] border-transparent hover:border-white/10 text-white/90'
                                }`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div className="w-8 h-8 rounded-lg bg-[#1ED760]/12 flex items-center justify-center shrink-0">
                                    {renderPlanIcon(plan.id)}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="text-xs font-extrabold text-white leading-snug flex items-center gap-1.5">
                                      <span>{plan.name}</span>
                                      <span className="text-[11px] font-medium text-white/45">
                                        {plan.nameKo}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-white/55 leading-snug break-keep">
                                      {plan.accounts}
                                    </div>
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  <div className="text-xs font-bold text-[#1ED760] tabular-nums">
                                    {plan.monthlyPrice.toLocaleString('ko-KR')}원
                                  </div>
                                  <div className="text-[11px] text-white/45">월간 기준</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#1ED760] font-bold'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-1 h-0.5 rounded-full bg-[#1ED760]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action CTA */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {loggedInUser ? (
            <button
              type="button"
              onClick={() => onLogout?.()}
              title="클릭하여 로그아웃"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-white/90 hover:text-[#1ED760] transition-colors whitespace-nowrap px-2.5 py-1.5 rounded-full bg-white/8 border border-white/10 cursor-pointer max-w-[160px]"
            >
              <User className="w-3.5 h-3.5 text-[#1ED760] shrink-0" />
              <span className="truncate">{loggedInUser}</span>
              <span className="text-[11px] text-white/50 shrink-0">로그아웃</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-block text-xs md:text-sm font-medium text-white/80 hover:text-white transition-colors whitespace-nowrap px-2 py-1 cursor-pointer"
            >
              로그인
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenTrial()}
            className="bg-[#1ED760] hover:bg-[#1fdf64] text-black font-bold text-xs md:text-sm px-3.5 sm:px-4 md:px-5 py-2.5 rounded-full transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg hover:shadow-[#1ED760]/30 sm:whitespace-nowrap leading-snug shrink-0 cursor-pointer"
          >
            프리미엄 1개월 무료
          </button>

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden text-white/80 hover:text-white p-1.5 cursor-pointer"
            aria-label="메뉴 열기"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-[#181818] border-b border-white/10 px-6 py-5 flex flex-col gap-3 animate-in slide-in-from-top duration-200">
          {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full text-left text-base font-medium transition-colors py-1.5 flex items-center justify-between cursor-pointer ${
                    isActive ? 'text-[#1ED760] font-bold' : 'text-white/90 hover:text-[#1ED760]'
                  }`}
                >
                  <span>{item.mobileLabel}</span>
                  {isActive && <span className="text-xs font-bold text-[#1ED760]">현재 페이지</span>}
                </button>

                {item.id === 'pricing' && (
                  <div className="mt-1.5 mb-1 grid grid-cols-2 gap-1.5 pl-2">
                    {PLANS.map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => handlePickPlan(plan.id)}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-[#1ED760]/15 border border-white/10 text-left transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-bold text-white">{plan.name}</div>
                        <div className="text-[11px] text-[#1ED760] tabular-nums">
                          {plan.monthlyPrice.toLocaleString('ko-KR')}원/월
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
            {loggedInUser ? (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onLogout?.();
                }}
                className="w-full bg-white/10 text-white font-bold py-2.5 rounded-full text-center hover:bg-white/15 transition-colors cursor-pointer text-sm"
              >
                {loggedInUser} · 로그아웃
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  onOpenLogin();
                }}
                className="w-full bg-white/10 text-white font-bold py-2.5 rounded-full text-center hover:bg-white/15 transition-colors cursor-pointer text-sm"
              >
                스포티파이 로그인
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onOpenTrial();
              }}
              className="w-full bg-[#1ED760] text-black font-bold py-3 rounded-full text-center hover:bg-[#1fdf64] transition-colors cursor-pointer"
            >
              1개월 무료 체험 시작하기
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
