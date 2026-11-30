import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Eye, EyeOff, KeyRound, MailSearch, UserCheck, X } from 'lucide-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (userId: string) => void;
  onSwitchToTrial: () => void;
}

type ModalMode = 'login' | 'find-id' | 'find-pw';

function deriveDemoSpotifyId(contact: string): string {
  const trimmed = contact.trim();
  if (trimmed.includes('@')) {
    const local = trimmed.split('@')[0].replace(/[^a-zA-Z0-9._-]/g, '');
    if (local.length >= 3) {
      return `${local.slice(0, 2)}***${local.slice(-1)}@${trimmed.split('@')[1]}`;
    }
    return trimmed;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 4) {
    return `spotify_kr_${digits.slice(-4)}`;
  }
  return `spotify_${trimmed.slice(0, 4)}`;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  onSwitchToTrial,
}) => {
  const [mode, setMode] = useState<ModalMode>('login');

  // Login state
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');

  // Find ID state
  const [findIdContact, setFindIdContact] = useState('');
  const [foundIdResult, setFoundIdResult] = useState<string | null>(null);

  // Find Password state
  const [findPwTarget, setFindPwTarget] = useState('');
  const [isPwVerified, setIsPwVerified] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode('login');
      setErrorMessage('');
      setNoticeMessage('');
      setFoundIdResult(null);
      setIsPwVerified(false);
      setNewPassword('');
      setConfirmPassword('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const switchMode = (next: ModalMode) => {
    setMode(next);
    setErrorMessage('');
    setNoticeMessage('');
    setFoundIdResult(null);
    setIsPwVerified(false);
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleClose = () => {
    setErrorMessage('');
    setNoticeMessage('');
    setPassword('');
    onClose();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = userId.trim();
    if (cleanId.length < 2) {
      setErrorMessage('스포티파이 아이디 또는 이메일을 입력해 주세요.');
      return;
    }
    if (password.length < 4) {
      setErrorMessage('비밀번호를 4자 이상 입력해 주세요.');
      return;
    }
    setErrorMessage('');
    onLoginSuccess(cleanId);
    setPassword('');
    onClose();
  };

  const handleFindIdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = findIdContact.trim();
    if (clean.length < 4 || (!clean.includes('@') && clean.replace(/\D/g, '').length < 8)) {
      setErrorMessage('등록된 이메일 주소 또는 휴대폰 번호를 정확히 입력해 주세요.');
      return;
    }
    setErrorMessage('');
    setFoundIdResult(deriveDemoSpotifyId(clean));
  };

  const handleVerifyPwTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = findPwTarget.trim();
    if (clean.length < 2) {
      setErrorMessage('스포티파이 아이디 또는 가입 이메일을 입력해 주세요.');
      return;
    }
    setErrorMessage('');
    setIsPwVerified(true);
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMessage('새 비밀번호는 6자 이상으로 설정해 주세요.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('새 비밀번호가 일치하지 않습니다.');
      return;
    }
    setErrorMessage('');
    setUserId(findPwTarget.trim());
    setPassword('');
    setMode('login');
    setNoticeMessage('새 비밀번호가 설정되었습니다. 변경된 비밀번호로 로그인해 주세요.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Spotify 로그인"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={handleClose}
      />

      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md bg-[#181818] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 my-8 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Top Accent Strip */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1ED760] via-emerald-400 to-cyan-400" />

        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 text-white/50 hover:text-white p-2 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="닫기"
        >
          <X className="w-5 h-5" />
        </button>

        {/* MODE 1: LOGIN */}
        {mode === 'login' && (
          <div>
            <div className="mb-6 flex flex-col items-center text-center">
              <div className="w-11 h-11 rounded-full bg-[#1ED760] flex items-center justify-center mb-3 shadow-lg shadow-[#1ED760]/25">
                <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm4.586 14.424a.625.625 0 0 1-.861.206c-2.361-1.442-5.334-1.769-8.835-.97a.625.625 0 1 1-.277-1.22c3.83-.872 7.126-.499 9.767 1.123a.625.625 0 0 1 .206.861zm1.226-2.723a.782.782 0 0 1-1.077.257c-2.7-1.66-6.817-2.138-10.013-1.168a.781.781 0 1 1-.455-1.494c3.655-1.11 8.204-.57 11.288 1.328a.782.782 0 0 1 .257 1.077zm.105-2.835C14.685 8.948 9.362 8.766 6.27 9.704a.937.937 0 1 1-.543-1.794c3.55-1.076 9.42-.871 13.169 1.353a.938.938 0 1 1-.98 1.603z" />
                </svg>
              </div>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">
                Spotify에 로그인
              </h3>
              <p className="text-xs sm:text-sm text-white/60 mt-1">
                스포티파이 아이디와 비밀번호를 입력해 주세요.
              </p>
              <span className="mt-2 inline-block text-[11px] font-semibold text-amber-300/90 bg-amber-500/10 border border-amber-400/25 px-2.5 py-0.5 rounded-full">
                Spotify 공식 아님 · UI 체험용 데모 로그인
              </span>
            </div>

            {noticeMessage && (
              <div className="mb-4 p-3 rounded-xl bg-[#1ED760]/12 border border-[#1ED760]/35 text-xs text-[#1ED760] font-semibold flex items-start gap-2 leading-snug">
                <Check className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{noticeMessage}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="spotify-login-id" className="text-xs font-bold text-white/80 block mb-1.5">
                  스포티파이 아이디 또는 이메일
                </label>
                <input
                  id="spotify-login-id"
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="Spotify 아이디 또는 name@example.com"
                  autoComplete="username"
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                  required
                />
              </div>

              <div>
                <label htmlFor="spotify-login-pw" className="text-xs font-bold text-white/80 block mb-1.5">
                  비밀번호
                </label>
                <div className="relative">
                  <input
                    id="spotify-login-pw"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="비밀번호 입력"
                    autoComplete="current-password"
                    className="w-full pl-4 pr-11 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-400 font-medium leading-snug">{errorMessage}</p>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-sm sm:text-base tracking-tight transition-all duration-200 transform hover:scale-[1.02] shadow-lg shadow-[#1ED760]/25 cursor-pointer"
              >
                로그인하기
              </button>
            </form>

            {/* Small Find ID / Find Password Links */}
            <div className="mt-4 flex items-center justify-center gap-3 text-[11px] sm:text-xs text-white/60">
              <button
                type="button"
                onClick={() => switchMode('find-id')}
                className="hover:text-[#1ED760] hover:underline transition-colors cursor-pointer py-1"
              >
                아이디 찾기
              </button>
              <span aria-hidden="true" className="text-white/25">|</span>
              <button
                type="button"
                onClick={() => switchMode('find-pw')}
                className="hover:text-[#1ED760] hover:underline transition-colors cursor-pointer py-1"
              >
                비밀번호 찾기
              </button>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-white/50">
              <span>아직 Spotify 계정이 없으신가요? </span>
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onSwitchToTrial();
                }}
                className="text-white font-bold hover:text-[#1ED760] underline underline-offset-4 ml-1 cursor-pointer"
              >
                1개월 무료 가입하기
              </button>
            </div>
          </div>
        )}

        {/* MODE 2: FIND ID */}
        {mode === 'find-id' && (
          <div>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white/60 hover:text-[#1ED760] transition-colors mb-5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>로그인으로 돌아가기</span>
            </button>

            <div className="mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#1ED760]/12 border border-[#1ED760]/30 text-[#1ED760] flex items-center justify-center mb-3">
                <MailSearch className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                스포티파이 아이디 찾기
              </h3>
              <p className="text-xs sm:text-sm text-white/60 mt-1 leading-relaxed">
                가입 시 등록한 이메일 주소 또는 휴대폰 번호를 입력하면 연결된 아이디를 확인할 수 있습니다.
              </p>
            </div>

            {!foundIdResult ? (
              <form onSubmit={handleFindIdSubmit} className="space-y-4">
                <div>
                  <label htmlFor="find-id-contact" className="text-xs font-bold text-white/80 block mb-1.5">
                    이메일 또는 휴대폰 번호
                  </label>
                  <input
                    id="find-id-contact"
                    type="text"
                    value={findIdContact}
                    onChange={(e) => setFindIdContact(e.target.value)}
                    placeholder="name@example.com 또는 010-1234-5678"
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                    required
                  />
                </div>

                {errorMessage && (
                  <p className="text-xs text-rose-400 font-medium leading-snug">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-sm cursor-pointer transition-colors"
                >
                  아이디 확인하기
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#1ED760]/10 border border-[#1ED760]/35">
                  <div className="text-[11px] font-bold text-[#1ED760] mb-1 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" />
                    <span>입력하신 정보와 일치하는 Spotify 아이디</span>
                  </div>
                  <div className="text-base font-extrabold text-white break-all">
                    {foundIdResult}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setUserId(foundIdResult);
                      switchMode('login');
                    }}
                    className="flex-1 py-3 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-xs sm:text-sm cursor-pointer"
                  >
                    이 아이디로 로그인하기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFindPwTarget(foundIdResult);
                      switchMode('find-pw');
                    }}
                    className="py-3 px-4 rounded-full bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
                  >
                    비밀번호 찾기
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 3: FIND / RESET PASSWORD */}
        {mode === 'find-pw' && (
          <div>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white/60 hover:text-[#1ED760] transition-colors mb-5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>로그인으로 돌아가기</span>
            </button>

            <div className="mb-5">
              <div className="w-10 h-10 rounded-xl bg-[#1ED760]/12 border border-[#1ED760]/30 text-[#1ED760] flex items-center justify-center mb-3">
                <KeyRound className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-extrabold text-white tracking-tight">
                비밀번호 찾기 · 재설정
              </h3>
              <p className="text-xs sm:text-sm text-white/60 mt-1 leading-relaxed">
                {!isPwVerified
                  ? '비밀번호를 찾고자 하는 스포티파이 아이디 또는 가입 이메일을 입력해 주세요.'
                  : `${findPwTarget} 계정의 새 비밀번호를 입력해 주세요.`}
              </p>
            </div>

            {!isPwVerified ? (
              <form onSubmit={handleVerifyPwTarget} className="space-y-4">
                <div>
                  <label htmlFor="find-pw-target" className="text-xs font-bold text-white/80 block mb-1.5">
                    스포티파이 아이디 또는 이메일
                  </label>
                  <input
                    id="find-pw-target"
                    type="text"
                    value={findPwTarget}
                    onChange={(e) => setFindPwTarget(e.target.value)}
                    placeholder="Spotify 아이디 또는 name@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                    required
                  />
                </div>

                {errorMessage && (
                  <p className="text-xs text-rose-400 font-medium leading-snug">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-sm cursor-pointer transition-colors"
                >
                  본인 확인 후 비밀번호 재설정
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
                <div>
                  <label htmlFor="new-pw" className="text-xs font-bold text-white/80 block mb-1.5">
                    새 비밀번호 (6자 이상)
                  </label>
                  <div className="relative">
                    <input
                      id="new-pw"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="새 비밀번호 입력"
                      className="w-full pl-4 pr-11 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white p-1 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirm-pw" className="text-xs font-bold text-white/80 block mb-1.5">
                    새 비밀번호 확인
                  </label>
                  <input
                    id="confirm-pw"
                    type={showNewPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="새 비밀번호 다시 입력"
                    className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/35 text-sm focus:outline-none focus:border-[#1ED760] transition-colors"
                    required
                  />
                </div>

                {errorMessage && (
                  <p className="text-xs text-rose-400 font-medium leading-snug">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-[#1ED760] hover:bg-[#1fdf64] text-black font-extrabold text-sm cursor-pointer transition-colors"
                >
                  새 비밀번호로 변경하기
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
