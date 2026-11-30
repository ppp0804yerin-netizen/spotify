import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CreditCard,
  Headphones,
  KeyRound,
  ListMusic,
  MessageCircleQuestion,
} from 'lucide-react';
import { PageId } from '../types';

interface BottomCTAProps {
  onOpenTrial: () => void;
  onNavigate?: (page: PageId) => void;
  onOpenChatWithQuestion?: (question?: string) => void;
}

const SUPPORT_TOPICS: {
  title: string;
  desc: string;
  question: string;
  icon: 'plan' | 'account' | 'audio' | 'chart';
}[] = [
  {
    title: '요금제 & 절약 비교',
    desc: '개인·베이직·듀오·학생 플랜 차이 안내',
    question: '개인, 베이직, 듀오, 학생 요금제 차이와 나에게 맞는 플랜을 추천해줘.',
    icon: 'plan',
  },
  {
    title: '계정 · 아이디/비밀번호 찾기',
    desc: '로그인 모달 및 계정 찾기 체험 방법',
    question: '이 사이트에서 로그인과 아이디/비밀번호 찾기는 어떻게 이용하나요?',
    icon: 'account',
  },
  {
    title: '사운드 데모 & 음질 EQ',
    desc: 'Web Audio 데모 · A/B 필터 · 가상 가사',
    question: '왜 실제 곡 대신 사운드 데모와 가상 가사가 나오는지, 그리고 EQ·음질 비교 사용법을 알려줘.',
    icon: 'audio',
  },
  {
    title: '차트 기준일 & 출처 안내',
    desc: 'Top 50 참고 데이터 기준 날짜 및 출처',
    question: '실시간 차트 1~50위 데이터의 기준 날짜와 출처가 어디인가요?',
    icon: 'chart',
  },
];

export const BottomCTA: React.FC<BottomCTAProps> = ({
  onOpenTrial,
  onNavigate,
  onOpenChatWithQuestion,
}) => {
  const fullText = '음악이 필요한 모든 순간, 스포티파이가 함께합니다.';
  const [typedText, setTypedText] = useState('');

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index += 1;
      setTypedText(fullText.slice(0, index));
      if (index >= fullText.length) {
        clearInterval(interval);
      }
    }, 60);

    return () => clearInterval(interval);
  }, []);

  const renderTopicIcon = (icon: 'plan' | 'account' | 'audio' | 'chart') => {
    const cls = 'w-4 h-4 text-[#1ED760] shrink-0';
    if (icon === 'plan') return <CreditCard className={cls} />;
    if (icon === 'account') return <KeyRound className={cls} />;
    if (icon === 'audio') return <Headphones className={cls} />;
    return <ListMusic className={cls} />;
  };

  return (
    <section className="relative bg-[#121212] pt-28 pb-20 px-6 overflow-hidden text-center flex flex-col items-center justify-center">
      {onNavigate && (
        <div className="relative z-10 w-full max-w-7xl mx-auto px-0 md:px-4 flex flex-wrap items-center justify-between gap-3 mb-10 text-left">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/65 hover:text-[#1ED760] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>첫 페이지로 돌아가기</span>
          </button>
          <span className="text-xs text-white/45">페이지 04 · 지원 · AI 고객센터 · 앱 다운로드</span>
        </div>
      )}

      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-[#1ED760]/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
        {/* Subtle Brand Tag */}
        <span className="text-xs font-bold text-[#1ED760] tracking-widest uppercase mb-6 block">
          Support &amp; Experience
        </span>

        {/* Typing Effect Heading */}
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight mb-8 min-h-[3.5rem] md:min-h-[4.5rem] break-keep text-balance">
          {typedText}
          <span className="inline-block w-1.5 h-8 md:h-12 bg-[#1ED760] ml-1.5 align-middle animate-pulse" />
        </h2>

        <p className="text-white/60 text-base md:text-lg mb-10 max-w-xl leading-relaxed break-keep text-balance pl-[-5px]">
          지금 가입하고 첫 1개월간 광고 없이, 끊김 없이 전 세계의 모든 사운드를 무료로 경험해 보세요.
        </p>

        {/* Action Cluster */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenTrial}
            className="w-full sm:w-auto px-9 md:px-11 py-4 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-base md:text-lg tracking-tight transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-2xl hover:shadow-[0_0_35px_rgba(30,215,96,0.6)] cursor-pointer whitespace-nowrap"
          >
            무료로 시작하기
          </button>

          {onOpenChatWithQuestion && (
            <button
              type="button"
              onClick={() => onOpenChatWithQuestion()}
              className="w-full sm:w-auto px-7 py-4 rounded-full bg-white/8 hover:bg-white/15 border border-white/15 hover:border-[#1ED760]/50 text-white font-bold text-base transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <MessageCircleQuestion className="w-5 h-5 text-[#1ED760] shrink-0" />
              <span>AI 지원 챗봇에게 질문하기</span>
            </button>
          )}
        </div>

        <span className="text-xs text-white/45 mt-5 break-keep">
          Spotify 공식 아님 · 요금제 UI 체험 데모 (월 11,990원 개인 기준 안내 · 실제 결제 없음)
        </span>
      </div>

      {/* Spotify Support AI Help Hub */}
      {onOpenChatWithQuestion && (
        <div className="relative z-10 w-full max-w-5xl mx-auto mt-14 text-left bg-[#181818] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="text-xs font-bold text-[#1ED760] mb-1">
                Spotify 지원 AI 헬프 데스크 · Spotify 공식 아님
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                무엇을 도와드릴까요?
              </h3>
              <p className="text-xs sm:text-sm text-white/60 mt-1 break-keep">
                아래 주제를 클릭하면 AI 지원 챗봇이 바로 맞춤 답변을 안내해 드립니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChatWithQuestion()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black text-xs font-extrabold transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
            >
              <span>직접 질문 입력하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SUPPORT_TOPICS.map((topic) => (
              <button
                key={topic.title}
                type="button"
                onClick={() => onOpenChatWithQuestion(topic.question)}
                className="group p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-[#1ED760]/45 text-left transition-all flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#1ED760]/12 flex items-center justify-center shrink-0 mt-0.5">
                    {renderTopicIcon(topic.icon)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white group-hover:text-[#1ED760] transition-colors leading-snug break-keep">
                      {topic.title}
                    </div>
                    <div className="text-xs text-white/55 mt-1 leading-snug break-keep">
                      {topic.desc}
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/35 group-hover:text-[#1ED760] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
