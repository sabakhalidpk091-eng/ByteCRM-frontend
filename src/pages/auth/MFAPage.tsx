import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../../components/ui/Button';
import { Sparkles, ArrowLeft, ShieldAlert } from 'lucide-react';

export const MFAPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);

  // Retrieve temporary login credentials from router state
  const tempUser = location.state?.tempUser;
  const tempToken = location.state?.tempToken;

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cooldown, setCooldown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Safety Redirect: if no temp user credentials, force redirection back to sign in
  useEffect(() => {
    if (!tempUser || !tempToken) {
      navigate('/login', { replace: true });
    }
  }, [tempUser, tempToken, navigate]);

  // Countdown timer for Resend code button
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (cooldown > 0) {
      timer = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleChange = (index: number, value: string) => {
    // Only accept numeric entries
    const numValue = value.replace(/[^0-9]/g, '');
    if (!numValue) return;

    // Take only the last digit if pasted/multi-characters
    const singleDigit = numValue.slice(-1);
    const newOtp = [...otp];
    newOtp[index] = singleDigit;
    setOtp(newOtp);

    setErrorMsg('');

    // Advance focus to next input box if available
    if (index < 5 && singleDigit) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      const newOtp = [...otp];
      
      // If current field is occupied, clear it first
      if (otp[index]) {
        newOtp[index] = '';
        setOtp(newOtp);
        setErrorMsg('');
      } else if (index > 0) {
        // If current field is already empty, back up to previous field, clear, and focus
        newOtp[index - 1] = '';
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
        setErrorMsg('');
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (pasteData.length === 0) return;

    const newOtp = [...otp];
    // Spread pasted digits across the inputs
    for (let i = 0; i < 6; i++) {
      if (pasteData[i]) {
        newOtp[i] = pasteData[i];
      }
    }
    setOtp(newOtp);

    // Focus the last filled input or the last input overall
    const focusIndex = Math.min(pasteData.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };

  const handleResend = () => {
    if (!canResend) return;
    
    // Reset timer
    setCooldown(60);
    setCanResend(false);
    
    // Mock resend alert
    alert('A new multi-factor authorization code has been sent to your email.');
  };

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const fullCode = otp.join('');
    if (fullCode.length < 6) {
      setErrorMsg('Please supply all 6 verification digits.');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      // Mock code check logic. In dev, we accept code "123456" for demo testing
      await new Promise((resolve) => setTimeout(resolve, 1200));

      if (fullCode !== '123456') {
        throw new Error('Invalid authentication code. Hint: Use 123456.');
      }

      // Successful MFA confirmation -> Commit Auth to Zustand
      setAuth(tempUser, tempToken);
      
      // Navigate to home / dashboard
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setErrorMsg(err.message || 'MFA validation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  // Auto-verify once all 6 digits are completed
  useEffect(() => {
    if (otp.join('').length === 6) {
      handleVerify();
    }
  }, [otp]);

  if (!tempUser) return null;

  return (
    <div className="flex w-full min-h-screen bg-white">
      {/* Left panel - Brand Info (Split Layout) */}
      <div className="hidden lg:flex w-1/2 bg-orange-600 text-white flex-col justify-between p-12 relative overflow-hidden select-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.12),transparent)] pointer-events-none" />
        <div className="absolute top-[20%] left-[10%] w-[350px] h-[350px] bg-orange-500 rounded-full blur-[80px] opacity-60 pointer-events-none" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl bg-white text-orange-600 flex items-center justify-center font-bold text-2xl shadow-lg">
            B
          </div>
          <span className="font-heading font-bold text-2xl tracking-tight">
            Byte<span className="text-orange-200">CRM</span>
          </span>
        </div>

        <div className="max-w-md relative z-10 text-left space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/35 border border-white/10 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Introducing ByteCRM 2.0</span>
          </div>
          <h2 className="text-4xl xl:text-5xl font-heading font-extrabold leading-[1.15] tracking-tight">
            Security you can count on.
          </h2>
          <p className="text-orange-100 text-sm leading-relaxed max-w-sm">
            We require Multi-Factor Authentication to safeguard sensitive CRM accounts, leads, deals, and reports.
          </p>
        </div>

        <div className="relative z-10 text-left text-xs text-orange-200/80">
          <p>&copy; 2026 Bytewrites. All rights reserved.</p>
        </div>
      </div>

      {/* Right panel - Verification Code inputs */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-stone-50 lg:bg-white">
        <div className="w-full max-w-md bg-white border border-stone-200 lg:border-transparent p-8 lg:p-0 rounded-card shadow-sm lg:shadow-none text-left space-y-8 animate-in fade-in slide-in-from-bottom duration-250">
          
          {/* Back link */}
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-800 text-xs font-medium focus:outline-none focus:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Cancel and Sign In</span>
          </button>

          <div className="space-y-6">
            {/* Header titles */}
            <div className="space-y-2">
              <h3 className="font-heading text-2xl font-bold text-stone-900">
                Security verification
              </h3>
              <p className="text-sm text-stone-500 leading-relaxed">
                An authorization code was sent to <strong className="text-stone-800">{tempUser.email}</strong>. Please enter the 6-digit code below to confirm your identity.
              </p>
            </div>

            {/* Input boxes form */}
            <form onSubmit={handleVerify} className="space-y-6">
              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200/80 rounded-btn text-xs text-red-600 font-medium flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Developer notice */}
              <div className="p-3 bg-orange-50 border border-orange-200/40 rounded-btn text-xs text-orange-800">
                <strong>Developer Demo:</strong> Use code <strong className="underline">123456</strong> to verify successfully.
              </div>

              {/* 6 Grid inputs */}
              <div className="flex gap-2 justify-between">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    maxLength={1}
                    value={digit}
                    ref={(el) => { inputRefs.current[idx] = el; }}
                    onChange={(e) => handleChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onPaste={handlePaste}
                    className="w-12 h-12 text-center text-lg font-bold border border-stone-200 rounded-btn focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-stone-900 bg-white"
                  />
                ))}
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={isLoading}
              >
                Verify Code
              </Button>
            </form>

            {/* Resend trigger */}
            <div className="text-center text-xs select-none">
              <p className="text-stone-500">
                Didn't receive a security link?{' '}
                {canResend ? (
                  <button
                    onClick={handleResend}
                    className="text-orange-600 hover:text-orange-700 font-semibold focus:outline-none hover:underline"
                  >
                    Resend Code
                  </button>
                ) : (
                  <span className="text-stone-400 font-medium">
                    Resend in {cooldown}s
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
