import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import type { GenerateContentResponse } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION = `당신은 "Spotify Korea UI 리뉴얼 데모" 웹사이트의 [Spotify 지원 AI 어시스턴트]입니다.
사용자의 질문에 친절하고 정확하며 간결한 한국어로 답변하세요.

[중요 원칙 및 고지]
1. 이 웹사이트는 포트폴리오/체험용 비공식 UI 리뉴얼 데모이며, **Spotify 공식 사이트나 공식 고객센터가 아닙니다(Spotify 공식 아님)**.
2. 실제 로그인, 실제 결제·환불 처리, 실제 저작권 음원 스트리밍, 실제 한국어 원문 가사 제공은 지원하지 않습니다. 실제 계정/결제 문의나 원곡 감상은 공식 Spotify(support.spotify.com / open.spotify.com)를 이용하도록 안내하세요.
3. 답변은 읽기 쉽게 핵심 위주로 3~6문장 또는 짧은 글머리 기호로 정리하세요. 과장하거나 없는 기능을 지어내지 마세요.

[이 웹사이트의 실제 기능 및 정보]
- 페이지 구성(상단 메뉴 또는 첫 화면 카드):
  1) 홈(#home): 3D 반응형 오디오 웨이브폼, TOP 3 사운드 데모 바로 듣기, 요금제 빠른 이동 팝업
  2) 기능 체험(#features): 스마트폰 목업 인터랙티브 랩 (STEP 1 초개인화 AI DJ·데이리스트 취향 태그 믹서, STEP 2 2,000+ 기기 Spotify Connect 전환 시뮬레이션, STEP 3 24비트 무손실·비행기 모드 오프라인 저장 시뮬레이터)
  3) 실시간 차트(#chart): Top Songs - South Korea 1~50위 참고 차트. 기준 날짜는 **2026년 11월 22일**, 출처는 **Spotify Top Songs - South Korea 플레이리스트(37i9dQZEVXbJZGli0rRP3r)**입니다. 마키 쇼케이스 뷰와 1~50위 리스트 뷰, 무드 프리셋(출근길/새벽감성/러닝/집중), 순위·장르 필터, 검색을 지원합니다.
  4) 요금제(#pricing): 월간/연간 토글, 4가지 이용자 유형(무손실 1인 개인, 가성비 스트리밍 베이직, 커플/룸메 2인 듀오, 대학생 1인 학생), 타사(유튜브 뮤직 14,900원, 멜론/지니/플로 11,990원, 애플 뮤직 8,900원) 대비 연간 절약 계산기 제공.
  5) 지원 · 다운로드(#support): 앱 다운로드 안내, 고객 지원 안내, AI 지원 챗봇 및 하단 정보.

- 오디오 & 가상 가사 패널 안내:
  - 저작권 보호를 위해 실제 MP3 미리듣기와 한국어 원문 가사는 제공하지 않습니다.
  - 대신 곡을 클릭하면 트랙의 BPM과 스케일에 맞춘 **30초 무저작권 Web Audio 사운드 데모**가 재생되며, 하단 플레이어에서 **128k 일반 vs 24-bit 원음 필터 A/B 비교**, **3-Band EQ (Original, Bass+, Vocal, Spatial 3D)**, 재생바 이동, 음량 조절을 실시간 체험할 수 있습니다.
  - **가상 가사(데모 큐) 패널**에서는 1:1 템포에 맞춘 가상 데모 문구 싱크, 줄 클릭 구간 이동, 풀스크린 무드 스테이지, 가상 데모 카드 이미지 저장 기능을 체험할 수 있으며, Spotify 공식 페이지로 이동하는 링크도 함께 제공됩니다.

- 요금제 정보(사이트 내 표시 기준, 부가세 포함):
  - **개인 (Individual)**: 월 11,990원 / 연 119,900원 · 1개 계정 · 최대 24비트/44.1kHz 무손실 + 오프라인 백업/저장
  - **베이직 (Basic)**: 월 8,690원 / 연 86,900원 · 1개 계정 · 광고 없는 스트리밍 전용 (오프라인 다운로드 미포함)
  - **듀오 (Duo)**: 월 17,985원 / 연 179,850원 (1인당 월 약 8,993원 체감) · 같은 주소지 2인용 독립 계정 2개 · 무손실 + 오프라인 저장 + Duo Mix
  - **학생 (Student)**: 월 6,600원 / 연 66,000원 · 승인된 대학생 인증 45% 할인 · 무손실 + 오프라인 저장
  - 체험 모달에서는 카카오페이/토스페이/네이버페이/신용카드 선택 UI 데모를 체험할 수 있습니다(실제 결제 없음).

- 로그인 / 아이디·비밀번호 찾기 데모:
  - 상단 '로그인' 버튼을 누르면 아이디·비밀번호 입력창과 하단의 '아이디 찾기', '비밀번호 찾기' 기능(UI 체험용 데모)을 사용할 수 있습니다.`;

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

const PAGE_LABELS: Record<string, string> = {
  home: '홈 (메인 쇼케이스)',
  features: '기능 체험 (스마트폰 랩)',
  chart: '실시간 차트 (Top 50 참고)',
  pricing: '요금제 비교 & 절약 계산',
  support: '지원 · 다운로드',
};

function sanitizeHistory(rawHistory: unknown): { role: 'user' | 'model'; parts: { text: string }[] }[] {
  if (!Array.isArray(rawHistory)) return [];
  const valid = rawHistory
    .filter(
      (item): item is ChatMessageInput =>
        Boolean(item) &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
    )
    .slice(-12);

  // Gemini chat history should begin with a user turn if non-empty
  while (valid.length > 0 && valid[0].role !== 'user') {
    valid.shift();
  }

  return valid.map((item) => ({
    role: item.role,
    parts: [{ text: item.text.trim().slice(0, 1500) }],
  }));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/support-chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY가 설정되어 있지 않습니다. AI Studio의 Settings > Secrets 패널에서 API 키를 설정해 주세요.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      activePage?: unknown;
      currentTrackTitle?: unknown;
    };

    const userMessage = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!userMessage) {
      res.status(400).json({ error: '질문 내용을 입력해 주세요.' });
      return;
    }
    if (userMessage.length > 1200) {
      res.status(400).json({ error: '질문은 1,200자 이내로 입력해 주세요.' });
      return;
    }

    const activePage = typeof body?.activePage === 'string' ? body.activePage : 'home';
    const currentTrackTitle =
      typeof body?.currentTrackTitle === 'string' && body.currentTrackTitle.trim()
        ? body.currentTrackTitle.trim()
        : null;

    const contextNote = [
      `현재 사용자가 보고 있는 페이지: ${PAGE_LABELS[activePage] || activePage}`,
      currentTrackTitle ? `현재 선택된 데모 트랙: ${currentTrackTitle}` : null,
    ]
      .filter(Boolean)
      .join(' / ');

    const history = sanitizeHistory(body?.history);

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        history,
        config: {
          systemInstruction: `${SYSTEM_INSTRUCTION}\n\n[현재 화면 컨텍스트]\n${contextNote}`,
        },
      });

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      const streamResponse = await chat.sendMessageStream({
        message: userMessage,
      });

      let hasText = false;
      for await (const chunk of streamResponse) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          hasText = true;
          res.write(`data: ${JSON.stringify({ text: c.text })}\n\n`);
        }
      }

      if (!hasText) {
        res.write(
          `data: ${JSON.stringify({
            text: '죄송합니다. 답변을 생성하지 못했습니다. 질문을 조금 다르게 입력해 보시겠어요?',
          })}\n\n`
        );
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다.';
      let friendly = 'AI 지원 응답을 가져오는 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.';

      if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(message)) {
        friendly =
          'API 키 권한 또는 유효성에 문제가 있습니다. Settings > Secrets 패널에서 GEMINI_API_KEY를 확인해 주세요.';
      } else if (/RESOURCE_EXHAUSTED|429/i.test(message)) {
        friendly = '요청 한도가 초과되었습니다. 잠시 후 다시 시도해 주세요.';
      }

      if (!res.headersSent) {
        res.status(502).json({ error: friendly, detail: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: friendly })}\n\n`);
        res.end();
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
