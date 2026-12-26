import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, ShieldAlert, X } from 'lucide-react';

export interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
}

const TEMP_ADMIN_PASSWORD = '0000';
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 15;

export function AdminAuthModal({
  isOpen,
  onClose,
  onAuthenticated,
}: AdminAuthModalProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [lockSeconds, setLockSeconds] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const isVerifyingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const progressIntervalRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    isVerifyingRef.current = isVerifying;
  }, [isVerifying]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    setPassword('');
    setShowPassword(false);
    setErrorMsg(null);
    setIsVerifying(false);
    setLoadProgress(0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isVerifyingRef.current) onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      if (progressIntervalRef.current !== null) {
        window.clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
        completeTimerRef.current = null;
      }
    };
  }, [isOpen]);

  // Countdown timer when temporarily locked out
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setAttemptsLeft(MAX_ATTEMPTS);
          setErrorMsg(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [lockSeconds]);

  if (!isOpen) return null;

  function triggerShake() {
    setIsShaking(false);
    window.requestAnimationFrame(() => setIsShaking(true));
    window.setTimeout(() => setIsShaking(false), 400);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isVerifying || lockSeconds > 0) return;

    const trimmed = password.trim();
    if (!trimmed) {
      setErrorMsg('يرجى إدخال كلمة المرور أولاً.');
      triggerShake();
      return;
    }

    if (trimmed !== TEMP_ADMIN_PASSWORD) {
      const nextAttempts = attemptsLeft - 1;
      setAttemptsLeft(Math.max(0, nextAttempts));
      setPassword('');
      triggerShake();

      if (nextAttempts <= 0) {
        setLockSeconds(LOCKOUT_SECONDS);
        setErrorMsg(
          `تم استنفاد المحاولات المسموحة. يرجى الانتظار ${LOCKOUT_SECONDS} ثانية قبل إعادة المحاولة.`
        );
      } else {
        setErrorMsg(
          `كلمة المرور غير صحيحة — المحاولات المتبقية: ${nextAttempts} من ${MAX_ATTEMPTS}.`
        );
      }
      return;
    }

    // Valid password -> smooth loading bar transition with "يرجى الانتظار"
    setErrorMsg(null);
    setIsVerifying(true);
    setLoadProgress(12);

    let current = 12;
    progressIntervalRef.current = window.setInterval(() => {
      current = Math.min(100, current + 16);
      setLoadProgress(current);
      if (current >= 100 && progressIntervalRef.current !== null) {
        window.clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    }, 190);

    completeTimerRef.current = window.setTimeout(() => {
      onAuthenticated();
    }, 1450);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bram-admin-auth-title"
      dir="rtl"
      className="fixed inset-0 z-[160] flex items-center justify-center bg-[#141518]/65 p-4 backdrop-blur-2xl"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isVerifying) onClose();
      }}
    >
      <div
        className={`bram-admin-modal-enter relative w-full max-w-[430px] overflow-hidden rounded-3xl border-2 border-[#C89119]/65 bg-white shadow-[0_32px_80px_-20px_rgba(0,0,0,0.55)] ${
          isShaking ? 'bram-admin-shake' : ''
        }`}
        style={{ fontFamily: '"Cairo", system-ui, -apple-system, sans-serif' }}
      >
        {/* Top metallic bar */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-[linear-gradient(90deg,#A27008_0%,#E6BF5A_50%,#3A3B3F_100%)]"
        />

        {!isVerifying && (
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="absolute top-4 left-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D7D1C5] bg-[#FAF9F6] text-[#3A3B3F] transition-colors hover:border-[#8F6309] hover:text-[#8F6309]"
          >
            <X className="h-4.5 w-4.5" strokeWidth={2.4} />
          </button>
        )}

        <div className="px-6 pt-8 pb-7 text-center sm:px-8 sm:pt-9 sm:pb-8">
          <div className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#C89119] bg-[linear-gradient(180deg,#FBF3DC_0%,#F2DFAA_100%)] text-[#8F6309] shadow-[0_10px_24px_-12px_rgba(166,114,10,0.45)]">
            <Lock className="h-7 w-7" strokeWidth={2.2} />
          </div>

          {!isVerifying ? (
            <>
              <h2
                id="bram-admin-auth-title"
                className="mt-4 text-[22px] font-extrabold text-[#232427] sm:text-[24px]"
              >
                لوحة الإدارة
              </h2>
              <p className="mt-1.5 text-[13.5px] font-medium leading-relaxed text-[#55565C]">
                أدخل كلمة المرور للوصول إلى نظام إدارة برام للشقق الفندقية
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 text-start">
                <label
                  htmlFor="bram-admin-password"
                  className="mb-1.5 block text-[13px] font-bold text-[#232427]"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    ref={inputRef}
                    id="bram-admin-password"
                    type={showPassword ? 'text' : 'password'}
                    dir={password ? 'ltr' : 'rtl'}
                    value={password}
                    disabled={lockSeconds > 0}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg && lockSeconds === 0) setErrorMsg(null);
                    }}
                    placeholder="أدخل كلمة المرور"
                    autoComplete="current-password"
                    className={`h-[52px] w-full rounded-2xl border-2 bg-[#FAF9F6] px-12 text-center text-[#232427] placeholder:text-[14.5px] placeholder:font-bold placeholder:tracking-normal placeholder:text-[#8E8B83] focus:bg-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                      password
                        ? showPassword
                          ? 'text-[19px] font-extrabold tracking-[0.14em]'
                          : 'text-[20px] font-extrabold tracking-[0.28em]'
                        : 'text-[14.5px] font-bold tracking-normal'
                    } ${
                      errorMsg
                        ? 'border-[#C93B47] focus:border-[#C93B47]'
                        : 'border-[#C6C0B4] focus:border-[#8F6309]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                    className="absolute top-1/2 left-3 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#55565C] hover:bg-[#EAE5D9]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4.5 w-4.5" strokeWidth={2.2} />
                    ) : (
                      <Eye className="h-4.5 w-4.5" strokeWidth={2.2} />
                    )}
                  </button>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-3 flex items-start gap-2 rounded-xl border border-[#DF9AA0] bg-[#FDF0F1] px-3.5 py-2.5 text-[12.5px] font-bold leading-relaxed text-[#8F212B]"
                  >
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.3} />
                    <span>
                      {lockSeconds > 0
                        ? `تم قفل المحاولات مؤقتاً — يرجى الانتظار ${lockSeconds} ثانية.`
                        : errorMsg}
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={lockSeconds > 0}
                  className="mt-5 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center rounded-full border-2 border-[#8F6309] bg-[linear-gradient(180deg,#E6BF5A_0%,#C89119_55%,#A27008_100%)] px-6 py-2.5 text-[15px] font-extrabold text-[#1B1B1D] shadow-[0_8px_20px_-10px_rgba(166,114,10,0.48)] transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {lockSeconds > 0 ? `انتظر (${lockSeconds}ث)` : 'دخول إلى لوحة الإدارة'}
                </button>
              </form>

              <p className="mt-4 text-[11.5px] font-semibold text-[#7A7B82]">
                برام للشقق الفندقية · واجهة إدارية محمية
              </p>
            </>
          ) : (
            <div className="mt-5 flex flex-col items-center py-4">
              <h2
                id="bram-admin-auth-title"
                className="text-[21px] font-extrabold text-[#232427]"
              >
                يرجى الانتظار
                <span className="alsadara-loader-dots inline-flex w-6 justify-start ps-1 text-[#BD7F01]">
                  <span>.</span>
                  <span>.</span>
                  <span>.</span>
                </span>
              </h2>
              <p className="mt-1.5 text-[13.5px] font-medium text-[#55565C]">
                جاري التحقق وتجهيز لوحة الإدارة
              </p>

              <div className="mt-6 w-full rounded-full border-2 border-[#C89119]/55 bg-white p-[3px] shadow-[inset_0_2px_4px_rgba(35,36,39,0.08)]">
                <div className="relative h-[9px] w-full overflow-hidden rounded-full bg-[#ECE7DC]">
                  <div
                    className="alsadara-loader-bar relative ms-auto h-full overflow-hidden rounded-full transition-[width] duration-200 ease-out"
                    style={{ width: `${loadProgress}%` }}
                  >
                    <span className="alsadara-loader-shimmer absolute inset-0" />
                  </div>
                </div>
              </div>

              <span
                dir="ltr"
                className="mt-3 text-[12px] font-extrabold tracking-[0.14em] text-[#8F6309] tabular-nums"
              >
                {loadProgress}%
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminAuthModal;
