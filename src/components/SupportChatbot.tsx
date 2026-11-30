import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Headphones,
  MessageCircleQuestion,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { PageId, Track } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface SupportChatbotProps {
  isOpen: boolean;
  hasPlayerDock: boolean;
  activePage: PageId;
  currentTrack: Track | null;
  pendingQuestion: string | null;
  onConsumePendingQuestion: () => void;
  onToggle: () => void;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
  onOpenLogin: () => void;
  onOpenTrial: () => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: '안녕하세요! Spotify 지원 AI 어시스턴트입니다.\n이 사이트의 요금제 비교, 참고 차트(기준일·출처), 사운드 데모와 가상 가사 사용법, 로그인 체험 기능 등 궁금한 점을 편하게 물어보세요.',
};

const QUICK_QUESTIONS = [
  '내게 맞는 요금제 추천해줘',
  '왜 실제 곡 대신 사운드 데모가 나오나요?',
  '차트 기준 날짜와 출처가 궁금해요',
  '아이디·비밀번호 찾기는 어디 있나요?',
  '24-bit 음질 비교와 EQ는 어떻게 쓰나요?',
];

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessage({ text, isUser }: { text: string; isUser: boolean }) {
  if (isUser) {
    return <span className="whitespace-pre-wrap break-keep">{text}</span>;
  }

  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 break-keep">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-1" />;
        }
        const isBullet = /^[-*•]\s+/.test(line);
        const cleanLine = isBullet ? line.replace(/^[-*•]\s+/, '') : line;

        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-[#1ED760] font-bold shrink-0">·</span>
              <span>{renderInlineBold(cleanLine)}</span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(cleanLine)}</p>;
      })}
    </div>
  );
}

export const SupportChatbot: React.FC<SupportChatbotProps> = ({
  isOpen,
  hasPlayerDock,
  activePage,
  currentTrack,
  pendingQuestion,
  onConsumePendingQuestion,
  onToggle,
  onClose,
  onNavigate,
  onOpenLogin,
  onOpenTrial,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 120);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isStreaming) return;

    setErrorText(null);
    setLastFailedQuestion(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantMsgId = `model-${Date.now() + 1}`;
    const placeholderAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'model',
      text: '',
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome' && m.text.trim().length > 0)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg, placeholderAssistantMsg]);
    setInputValue('');
    setIsStreaming(true);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/support-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          activePage,
          currentTrackTitle: currentTrack
            ? `${currentTrack.title} - ${currentTrack.artist}`
            : null,
        }),
      });

      if (!response.ok) {
        let serverError = 'AI 지원 응답을 불러오지 못했습니다.';
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson?.error) serverError = errJson.error;
        } catch {
          // ignore JSON parse failure
        }
        throw new Error(serverError);
      }

      if (!response.body) {
        throw new Error('응답 스트림을 읽을 수 없습니다.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const lines = evt.split('\n');
          for (const line of lines) {
            if (!line.startsWith('data:')) continue;
            const payloadRaw = line.slice(5).trim();
            if (!payloadRaw) continue;

            try {
              const payload = JSON.parse(payloadRaw) as {
                text?: string;
                error?: string;
                done?: boolean;
              };
              if (payload.error) {
                throw new Error(payload.error);
              }
              if (payload.text) {
                accumulated += payload.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMsgId ? { ...m, text: accumulated } : m
                  )
                );
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && parseErr.message && !parseErr.message.includes('JSON')) {
                throw parseErr;
              }
            }
          }
        }
      }

      if (!accumulated.trim()) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text: '응답이 비어 있습니다. 질문을 다시 입력해 주세요.',
                }
              : m
          )
        );
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const errMessage =
        err instanceof Error
          ? err.message
          : '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
      setErrorText(errMessage);
      setLastFailedQuestion(trimmed);
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingQuestion && !isStreaming) {
      const q = pendingQuestion;
      onConsumePendingQuestion();
      sendQuestion(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingQuestion]);

  const handleResetChat = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setErrorText(null);
    setLastFailedQuestion(null);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(inputValue);
  };

  const bottomOffsetClass = hasPlayerDock
    ? 'bottom-[78px] sm:bottom-[84px]'
    : 'bottom-4 sm:bottom-6';

  return (
    <>
      {/* Floating Support AI Trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Spotify 지원 AI 챗봇 열기"
          className={`fixed ${bottomOffsetClass} right-3 sm:right-6 z-40 inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[#181818]/95 hover:bg-[#222222] backdrop-blur-xl border border-white/15 hover:border-[#1ED760]/60 text-white shadow-2xl shadow-black/70 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer min-h-[44px]`}
        >
          <span className="w-7 h-7 rounded-full bg-[#1ED760] text-black flex items-center justify-center shrink-0">
            <MessageCircleQuestion className="w-4 h-4 stroke-[2.2]" />
          </span>
          <span className="text-xs font-extrabold whitespace-nowrap">Spotify 지원 AI</span>
        </button>
      )}

      {/* AI Support Chatbot Drawer */}
      {isOpen && (
        <section
          aria-label="Spotify 지원 AI 챗봇"
          className={`fixed ${bottomOffsetClass} right-3 sm:right-6 z-50 w-[calc(100vw-1.5rem)] sm:w-[400px] h-[min(70vh,560px)] rounded-3xl bg-[#161616]/98 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/80 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200`}
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-white/10 bg-black/35 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#1ED760] text-black flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold text-white truncate">
                    Spotify 지원 AI
                  </h3>
                  <span className="text-[11px] font-bold text-[#1ED760] shrink-0">
                    Beta
                  </span>
                </div>
                <p className="text-[11px] text-white/55 truncate">
                  Spotify 공식 아님 · 요금제·차트·기능 질문 응답
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title="새 대화 시작"
                aria-label="새 대화 시작"
                className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                title="지원 챗봇 닫기"
                aria-label="지원 챗봇 닫기"
                className="p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const isEmptyStreaming = !isUser && isStreaming && !msg.text;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#1ED760] text-black font-semibold rounded-tr-sm'
                        : 'bg-white/[0.06] border border-white/10 text-white/90 rounded-tl-sm'
                    }`}
                  >
                    {isEmptyStreaming ? (
                      <div className="flex items-center gap-1.5 text-white/65 py-0.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#1ED760] animate-spin" />
                        <span>답변을 작성하고 있습니다...</span>
                      </div>
                    ) : (
                      <FormattedMessage text={msg.text} isUser={isUser} />
                    )}
                  </div>
                </div>
              );
            })}

            {/* Suggested Quick Prompts (shown at start of conversation) */}
            {messages.length <= 2 && !isStreaming && (
              <div className="pt-1 space-y-2">
                <div className="text-[11px] font-bold text-white/50 px-1">
                  자주 묻는 질문 바로 물어보기
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendQuestion(q)}
                      className="text-left text-[11px] font-semibold text-white/85 hover:text-black bg-white/[0.05] hover:bg-[#1ED760] border border-white/10 hover:border-[#1ED760] px-3 py-1.5 rounded-xl transition-colors cursor-pointer leading-snug break-keep"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {errorText && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200 leading-relaxed space-y-2">
                <p className="break-keep">{errorText}</p>
                {lastFailedQuestion && (
                  <button
                    type="button"
                    onClick={() => sendQuestion(lastFailedQuestion)}
                    className="text-[11px] font-bold text-white bg-rose-500/25 hover:bg-rose-500/40 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    다시 시도하기
                  </button>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Contextual Shortcut Links */}
          <div className="px-3 py-2 border-t border-white/5 bg-black/25 flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/12 text-[11px] font-semibold text-white/75 hover:text-[#1ED760] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>요금제 보기</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('chart')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/12 text-[11px] font-semibold text-white/75 hover:text-[#1ED760] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>차트 50위</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('features')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/12 text-[11px] font-semibold text-white/75 hover:text-[#1ED760] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>기능 체험</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/12 text-[11px] font-semibold text-white/75 hover:text-[#1ED760] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>로그인</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onOpenTrial}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/12 text-[11px] font-semibold text-white/75 hover:text-[#1ED760] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>체험 안내</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>

          {/* Input Composer */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 border-t border-white/10 bg-black/45 space-y-2"
          >
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="궁금한 내용을 입력하세요..."
                maxLength={1200}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/15 text-xs sm:text-sm text-white placeholder-white/40 focus:outline-none focus:border-[#1ED760] transition-colors min-h-[42px]"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isStreaming}
                aria-label="질문 보내기"
                className="w-10 h-10 rounded-xl bg-[#1ED760] hover:bg-[#1fdf64] disabled:bg-white/10 disabled:text-white/30 text-black flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-white/45 text-center leading-snug break-keep">
              Spotify 공식 아님 · 실제 계정/결제 처리는 공식 Spotify 고객지원을 이용해 주세요.
            </p>
          </form>
        </section>
      )}
    </>
  );
};
