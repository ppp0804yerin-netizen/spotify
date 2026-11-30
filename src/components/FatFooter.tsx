import React from 'react';
import { CHART_METADATA } from '../data/mockData';
import { PageId } from '../types';

interface FatFooterProps {
  onNavigate?: (page: PageId) => void;
}

export const FatFooter: React.FC<FatFooterProps> = ({ onNavigate }) => {
  const handlePageLink = (e: React.MouseEvent, page: PageId) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(page);
    }
  };

  return (
    <footer id="support" className="bg-[#0e0e0e] text-white/70 border-t border-white/10 pt-16 pb-12 px-6 md:px-10">
      <div className="max-w-7xl mx-auto">
        {/* Main 3-Column Fat Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Left Column (Span 5): Brand & 회사 소개 & 고객 지원 */}
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#1ED760] flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.625.625 0 0 1-.861.206c-2.361-1.442-5.334-1.769-8.835-.97a.625.625 0 1 1-.277-1.22c3.83-.872 7.126-.499 9.767 1.123a.625.625 0 0 1 .206.861zm1.226-2.723a.782.782 0 0 1-1.077.257c-2.7-1.66-6.817-2.138-10.013-1.168a.781.781 0 1 1-.455-1.494c3.655-1.11 8.204-.57 11.288 1.328a.782.782 0 0 1 .257 1.077zm.105-2.835C14.685 8.948 9.362 8.766 6.27 9.704a.937.937 0 1 1-.543-1.794c3.55-1.076 9.42-.871 13.169 1.353a.938.938 0 1 1-.98 1.603z" />
                </svg>
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">Spotify</span>
              <span className="text-xs text-white/50">Korea</span>
              <span className="text-[11px] font-bold text-amber-300 bg-amber-500/15 border border-amber-400/35 px-2 py-0.5 rounded-full">
                Spotify 공식 아님
              </span>
            </div>

            <p className="text-xs text-white/55 leading-relaxed max-w-sm break-keep">
              본 웹사이트는 UI/UX 리뉴얼 콘셉트 데모이며 <strong className="text-amber-300">Spotify 공식 사이트가 아닙니다.</strong> 실제 저작권 음원 및 원문 가사는 제공되지 않으며, 차트 메타데이터 출처는 {CHART_METADATA.sourceName}(기준일: {CHART_METADATA.referenceDate})입니다.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-4 pt-2">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">회사 소개</h4>
                <ul className="space-y-2 text-xs">
                  <li><button type="button" onClick={() => onNavigate?.('home')} className="hover:text-white transition-colors cursor-pointer">홈 (메인 쇼케이스)</button></li>
                  <li><button type="button" onClick={() => onNavigate?.('features')} className="hover:text-white transition-colors cursor-pointer">핵심 기능 체험</button></li>
                  <li><button type="button" onClick={() => onNavigate?.('chart')} className="hover:text-white transition-colors cursor-pointer">실시간 Top 50 차트</button></li>
                  <li><button type="button" onClick={() => onNavigate?.('pricing')} className="hover:text-white transition-colors cursor-pointer">프리미엄 요금제</button></li>
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">고객 지원</h4>
                <ul className="space-y-2 text-xs">
                  <li><a href="#support" onClick={(e) => handlePageLink(e, 'support')} className="hover:text-white transition-colors">고객지원 센터</a></li>
                  <li><a href="#pricing" onClick={(e) => handlePageLink(e, 'pricing')} className="hover:text-white transition-colors">무료 체험 가이드</a></li>
                  <li><a href="#pricing" onClick={(e) => handlePageLink(e, 'pricing')} className="hover:text-white transition-colors">결제 및 환불 안내</a></li>
                  <li><a href="#features" onClick={(e) => handlePageLink(e, 'features')} className="hover:text-white transition-colors">오프라인 재생 도움말</a></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Center Column (Span 3): 커뮤니티 */}
          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">커뮤니티</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#" className="hover:text-white transition-colors">아티스트 센터 (Spotify for Artists)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">개발자 포털 (Spotify Developer)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">광고 문의 (Spotify Advertising)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">투자자 관계 (Investors)</a></li>
              <li><a href="#" className="hover:text-white transition-colors">공급업체 지원</a></li>
            </ul>
          </div>

          {/* Right Column (Span 4): 소셜 미디어 및 앱 다운로드 뱃지 */}
          <div id="download" className="lg:col-span-4 space-y-6">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">소셜 미디어</h4>
              <div className="flex items-center gap-3">
                {/* Instagram */}
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label="인스타그램"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                {/* Twitter / X */}
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label="엑스 (트위터)"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                {/* Facebook */}
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-white transition-colors"
                  aria-label="페이스북"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.5 5H18V0h-3.808C10.595 0 9 1.583 9 4.615V8z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* App Download Badges */}
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">앱 다운로드</h4>
              <div className="flex flex-col sm:flex-row gap-3">
                {/* App Store Badge */}
                <a
                  href="#"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.62-.75 1.04-1.8 1.01-2.84-.89.04-1.98.6-2.61 1.34-.56.64-1.05 1.69-1.01 2.73.99.08 2-.48 2.61-1.23z" />
                  </svg>
                  <div className="text-left leading-snug">
                    <div className="text-[11px] text-white/50">Download on the</div>
                    <div className="text-xs font-bold text-white">App Store</div>
                  </div>
                </a>

                {/* Google Play Badge */}
                <a
                  href="#"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                >
                  <svg className="w-6 h-6 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M3.609 1.814L13.793 12 3.61 22.186a1.98 1.98 0 0 1-.22-.924V2.738c0-.34.08-.654.22-.924zm11.23 11.23l2.36 2.36-12.8 7.37 10.44-9.73zm2.36-2.088l2.96 1.705c.87.5.87 1.31 0 1.81l-2.96 1.705-2.53-2.53 2.53-2.69zm-2.36-2.088L4.399 2.438l12.8 7.37-2.36 2.36z" />
                  </svg>
                  <div className="text-left leading-snug">
                    <div className="text-[11px] text-white/50">GET IT ON</div>
                    <div className="text-xs font-bold text-white">Google Play</div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal, Privacy & Corporate Disclosure */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4">
            <a href="#pricing" onClick={(e) => handlePageLink(e, 'pricing')} className="hover:text-white transition-colors">Premium 개인</a>
            <span>·</span>
            <a href="#pricing" onClick={(e) => handlePageLink(e, 'pricing')} className="hover:text-white transition-colors">Premium 베이직</a>
            <span>·</span>
            <a href="#pricing" onClick={(e) => handlePageLink(e, 'pricing')} className="hover:text-white transition-colors">Premium 듀오</a>
            <span>·</span>
            <a href="#pricing" onClick={(e) => handlePageLink(e, 'pricing')} className="hover:text-white transition-colors">Premium 학생</a>
            <span>·</span>
            <a href="#support" onClick={(e) => handlePageLink(e, 'support')} className="hover:text-white transition-colors font-medium text-white/60">개인정보 처리방침</a>
            <span>·</span>
            <a href="#support" onClick={(e) => handlePageLink(e, 'support')} className="hover:text-white transition-colors">이용약관</a>
          </div>

          <div className="text-center lg:text-right break-keep leading-relaxed">
            Spotify 공식 아님 · 비공식 UI/UX 데모 (차트 기준일: {CHART_METADATA.referenceDate} · 출처: {CHART_METADATA.sourceName})
          </div>
        </div>
      </div>
    </footer>
  );
};
