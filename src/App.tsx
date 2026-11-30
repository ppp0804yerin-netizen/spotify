import React, { useState, useEffect, useCallback } from 'react';
import { GNB } from './components/GNB';
import { Hero } from './components/Hero';
import { CoreFeatures } from './components/CoreFeatures';
import { TrendingMarquee } from './components/TrendingMarquee';
import { PricingSection } from './components/PricingSection';
import { BottomCTA } from './components/BottomCTA';
import { FatFooter } from './components/FatFooter';
import { AudioPlayerDock } from './components/AudioPlayerDock';
import { LyricsPanel } from './components/LyricsPanel';
import { LoginModal } from './components/LoginModal';
import { TrialModal } from './components/TrialModal';
import { SupportChatbot } from './components/SupportChatbot';
import { TRENDING_TRACKS } from './data/mockData';
import { EqPreset, PageId, QualityMode, Track } from './types';
import { audioEngine } from './utils/audioEngine';

function getPageFromHash(): PageId {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace('#', '').trim();
  if (raw === 'features') return 'features';
  if (raw === 'chart' || raw === 'trending') return 'chart';
  if (raw === 'pricing') return 'pricing';
  if (raw === 'support' || raw === 'download') return 'support';
  return 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash);
  const [focusedPlanId, setFocusedPlanId] = useState<string>('duo');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState<string | null>(null);
  const [isTrialModalOpen, setIsTrialModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('individual');

  // Audio Playback State (persists across page switches)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(30);
  const [eqPreset, setEqPreset] = useState<EqPreset>('flat');
  const [qualityMode, setQualityMode] = useState<QualityMode>('lossless');
  const [volume, setVolume] = useState<number>(0.8);
  const [isLyricsOpen, setIsLyricsOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [pendingChatQuestion, setPendingChatQuestion] = useState<string | null>(null);

  const handleNavigate = useCallback((page: PageId) => {
    setActivePage(page);
    const nextHash = page === 'home' ? '#home' : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleSelectPlanQuick = useCallback(
    (planId: string) => {
      setFocusedPlanId(planId);
      handleNavigate('pricing');
    },
    [handleNavigate]
  );

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleOpenTrial = (planId = 'individual') => {
    setSelectedPlanId(planId);
    setIsTrialModalOpen(true);
  };

  const handlePlayTrack = useCallback((track: Track) => {
    const isNowPlaying = audioEngine.togglePlay(
      track,
      (time, dur) => {
        setCurrentTime(time);
        setDuration(dur);
      },
      () => {
        setIsPlaying(false);
      }
    );

    if (isNowPlaying) {
      setCurrentTrack(track);
      setIsPlaying(true);
      setCurrentTime(0);
      setIsChatOpen(false);
      setIsLyricsOpen(true);
    } else {
      setIsPlaying(false);
    }
  }, []);

  const handleQuickPreview = useCallback(() => {
    if (currentTrack) {
      handlePlayTrack(currentTrack);
      return;
    }
    const topTrack = TRENDING_TRACKS[0];
    if (topTrack) {
      handlePlayTrack(topTrack);
    }
  }, [currentTrack, handlePlayTrack]);

  const handleTogglePlay = useCallback(() => {
    if (!currentTrack) return;
    handlePlayTrack(currentTrack);
  }, [currentTrack, handlePlayTrack]);

  const handlePrevTrack = useCallback(() => {
    if (!currentTrack) return;
    const currentIndex = TRENDING_TRACKS.findIndex((t) => t.rank === currentTrack.rank);
    const prevIndex = currentIndex <= 0 ? TRENDING_TRACKS.length - 1 : currentIndex - 1;
    handlePlayTrack(TRENDING_TRACKS[prevIndex]);
  }, [currentTrack, handlePlayTrack]);

  const handleNextTrack = useCallback(() => {
    if (!currentTrack) return;
    const currentIndex = TRENDING_TRACKS.findIndex((t) => t.rank === currentTrack.rank);
    const nextIndex = (currentIndex + 1) % TRENDING_TRACKS.length;
    handlePlayTrack(TRENDING_TRACKS[nextIndex]);
  }, [currentTrack, handlePlayTrack]);

  const handleSeek = useCallback((time: number) => {
    audioEngine.seek(time);
    setCurrentTime(time);
  }, []);

  const handleSeekAndPlay = useCallback(
    (time: number) => {
      if (!currentTrack) return;
      audioEngine.seekAndPlay(
        currentTrack,
        time,
        (tickTime, dur) => {
          setCurrentTime(tickTime);
          setDuration(dur);
        },
        () => {
          setIsPlaying(false);
        }
      );
      setIsPlaying(true);
      setCurrentTime(time);
    },
    [currentTrack]
  );

  const handleChangeEq = useCallback((preset: EqPreset) => {
    setEqPreset(preset);
    audioEngine.setEqPreset(preset);
  }, []);

  const handleChangeQualityMode = useCallback((mode: QualityMode) => {
    setQualityMode(mode);
    audioEngine.setQualityMode(mode);
  }, []);

  const handleChangeVolume = useCallback((vol: number) => {
    setVolume(vol);
    audioEngine.setVolume(vol);
  }, []);

  const handleClosePlayer = useCallback(() => {
    audioEngine.stop();
    setIsPlaying(false);
    setCurrentTrack(null);
    setCurrentTime(0);
    setIsLyricsOpen(false);
  }, []);

  const handleOpenChatWithQuestion = useCallback((question?: string) => {
    setIsLyricsOpen(false);
    if (question) {
      setPendingChatQuestion(question);
    }
    setIsChatOpen(true);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      audioEngine.stop();
    };
  }, []);

  return (
    <div
      className={`min-h-screen bg-[#121212] text-white flex flex-col selection:bg-[#1ED760] selection:text-black ${
        currentTrack ? 'pb-20' : ''
      }`}
    >
      {/* Global Navigation Bar */}
      <GNB
        activePage={activePage}
        focusedPlanId={focusedPlanId}
        loggedInUser={loggedInUser}
        onNavigate={handleNavigate}
        onSelectPlanQuick={handleSelectPlanQuick}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={() => setLoggedInUser(null)}
        onOpenTrial={() => handleOpenTrial('individual')}
      />

      {/* Active Page View (No Vertical Scroll Required to Switch Sections) */}
      <main key={activePage} className="flex-1 animate-in fade-in duration-200">
        {activePage === 'home' && (
          <Hero
            onOpenTrial={() => handleOpenTrial('individual')}
            onQuickPreview={handleQuickPreview}
            onSelectTrack={handlePlayTrack}
            onNavigate={handleNavigate}
            onSelectPlanQuick={handleSelectPlanQuick}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
          />
        )}

        {activePage === 'features' && (
          <CoreFeatures
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'chart' && (
          <TrendingMarquee
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onOpenTrial={() => handleOpenTrial('individual')}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'pricing' && (
          <PricingSection
            focusedPlanId={focusedPlanId}
            onSelectPlan={(planId) => handleOpenTrial(planId)}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'support' && (
          <>
            <BottomCTA
              onOpenTrial={() => handleOpenTrial('individual')}
              onNavigate={handleNavigate}
              onOpenChatWithQuestion={handleOpenChatWithQuestion}
            />
            <FatFooter onNavigate={handleNavigate} />
          </>
        )}
      </main>

      {/* Floating Lyrics & Fullscreen Mood Stage Panel */}
      <LyricsPanel
        track={currentTrack}
        isOpen={isLyricsOpen}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        eqPreset={eqPreset}
        qualityMode={qualityMode}
        onTogglePlay={handleTogglePlay}
        onSeekAndPlay={handleSeekAndPlay}
        onPrevTrack={handlePrevTrack}
        onNextTrack={handleNextTrack}
        onChangeEq={handleChangeEq}
        onChangeQualityMode={handleChangeQualityMode}
        onClose={() => setIsLyricsOpen(false)}
        onOpenTrial={() => handleOpenTrial('individual')}
      />

      {/* Floating Bottom Pro Audio Player Dock with Seek, Quality A/B, EQ, Lyrics & Volume */}
      {currentTrack && (
        <AudioPlayerDock
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          eqPreset={eqPreset}
          qualityMode={qualityMode}
          volume={volume}
          isLyricsOpen={isLyricsOpen}
          onToggleLyrics={() => {
            setIsLyricsOpen((prev) => {
              const next = !prev;
              if (next) setIsChatOpen(false);
              return next;
            });
          }}
          onTogglePlay={handleTogglePlay}
          onPrevTrack={handlePrevTrack}
          onNextTrack={handleNextTrack}
          onSeek={handleSeek}
          onChangeEq={handleChangeEq}
          onChangeQualityMode={handleChangeQualityMode}
          onChangeVolume={handleChangeVolume}
          onClose={handleClosePlayer}
          onOpenTrial={() => handleOpenTrial('individual')}
        />
      )}

      {/* AI Support Chatbot Assistant */}
      <SupportChatbot
        isOpen={isChatOpen}
        hasPlayerDock={Boolean(currentTrack)}
        activePage={activePage}
        currentTrack={currentTrack}
        pendingQuestion={pendingChatQuestion}
        onConsumePendingQuestion={() => setPendingChatQuestion(null)}
        onToggle={() => {
          setIsChatOpen((prev) => {
            const next = !prev;
            if (next) setIsLyricsOpen(false);
            return next;
          });
        }}
        onClose={() => setIsChatOpen(false)}
        onNavigate={handleNavigate}
        onOpenLogin={() => {
          setIsChatOpen(false);
          setIsLoginModalOpen(true);
        }}
        onOpenTrial={() => {
          setIsChatOpen(false);
          handleOpenTrial('individual');
        }}
      />

      {/* Interactive Spotify Login & Find ID/Password Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(userId) => setLoggedInUser(userId)}
        onSwitchToTrial={() => handleOpenTrial('individual')}
      />

      {/* Interactive 1-Month Free Trial Subscription Modal */}
      <TrialModal
        isOpen={isTrialModalOpen}
        initialPlanId={selectedPlanId}
        onClose={() => setIsTrialModalOpen(false)}
      />
    </div>
  );
}
