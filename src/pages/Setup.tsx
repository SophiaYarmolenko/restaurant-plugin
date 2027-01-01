import { useState, useEffect } from 'react';
import { useRestaurant } from '../context/RestaurantContext';
import { operatorApi } from '../api';
import { getGoogleSignInUrl, exchangeCodeForTokens, isCallbackUrl, getCallbackCode } from '../auth';

type Step = 'sign-in' | 'email-input' | 'loading' | 'register' | 'thank-you-new' | 'thank-you-pending';

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', height: 48, padding: '0 14px',
  border: '1.5px solid rgba(35,37,58,.13)', borderRadius: 13,
  background: '#fff', fontSize: 15, fontWeight: 700, color: '#23253A', outline: 'none',
  transition: 'border-color .15s, box-shadow .15s',
};

const btnPrimary: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9,
  height: 52, borderRadius: 14, background: '#F4574D', color: '#fff',
  fontSize: 16, fontWeight: 800, border: 'none', cursor: 'pointer',
  boxShadow: '0 8px 20px rgba(244,87,77,.3)', width: '100%',
};

const btnGoogle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
  height: 52, borderRadius: 14, background: '#fff', color: '#23253A',
  fontSize: 16, fontWeight: 800, border: '1.5px solid rgba(35,37,58,.13)',
  cursor: 'pointer', width: '100%',
  boxShadow: '0 2px 10px rgba(35,37,58,.08)',
  transition: 'box-shadow .15s, border-color .15s',
};

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>
);

const ChevronRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 6 15 12 9 18"/></svg>
);

const CheckCircle = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#34A853" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="8 12 11 15 16 9"/>
  </svg>
);

export default function Setup() {
  const { setRestaurantId } = useRestaurant();
  const [step, setStep] = useState<Step>('sign-in');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({ ownerName: '', restaurantName: '', phone: '' });
  const [devId, setDevId] = useState('');

  // Handle OAuth callback on mount
  useEffect(() => {
    if (isCallbackUrl()) {
      const code = getCallbackCode();
      if (code) {
        setStep('loading');
        exchangeCodeForTokens(code)
          .then(async ({ email: userEmail }) => {
            setEmail(userEmail);
            // Clean up URL
            window.history.replaceState({}, '', '/');
            // Check operator status
            try {
              const status = await operatorApi.getStatus(userEmail);
              if (status.registered && status.active && status.restaurantId) {
                setRestaurantId(status.restaurantId);
              } else if (status.registered && !status.active) {
                setStep('thank-you-pending');
              } else {
                setStep('register');
              }
            } catch {
              setStep('register');
            }
          })
          .catch(() => {
            window.history.replaceState({}, '', '/');
            setError('Sign-in failed. Please try again.');
            setStep('sign-in');
          });
      }
    }
  }, []);

  const handleGoogleSignIn = () => {
    window.location.href = getGoogleSignInUrl();
  };

  const handleMockSignIn = () => {
    setStep('email-input');
    setError('');
  };

  const handleEmailContinue = async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setStep('loading');
    try {
      const status = await operatorApi.getStatus(email.trim());
      if (status.registered && status.active && status.restaurantId) {
        setRestaurantId(status.restaurantId);
      } else if (status.registered && !status.active) {
        setStep('thank-you-pending');
      } else {
        setStep('register');
      }
    } catch {
      setStep('register');
    }
  };

  const handleRegister = async () => {
    if (!form.ownerName.trim()) { setError('Please enter your name.'); return; }
    if (!form.restaurantName.trim()) { setError('Please enter your restaurant name.'); return; }
    if (!form.phone.trim()) { setError('Please enter a phone number.'); return; }
    setError('');
    setStep('loading');
    try {
      await operatorApi.register({
        ownerName: form.ownerName.trim(),
        restaurantName: form.restaurantName.trim(),
        phone: form.phone.trim(),
        email: email.trim(),
      });
      setStep('thank-you-new');
    } catch (e: unknown) {
      setStep('register');
      setError(e instanceof Error ? e.message : 'Registration failed. Please try again.');
    }
  };

  const startOver = () => {
    setStep('sign-in');
    setEmail('');
    setForm({ ownerName: '', restaurantName: '', phone: '' });
    setError('');
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#FAF1E8' }}>
      {/* Left panel -- branding */}
      <div style={{
        flex: '0 0 38%', minWidth: 0,
        background: 'linear-gradient(150deg,#F4574D,#F7906B)',
        padding: '48px 40px', display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between', gap: 40,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: '#fff', borderRadius: 14, padding: '9px 14px', boxShadow: '0 6px 18px rgba(35,37,58,.18)' }}>
            <span style={{ fontSize: 18, fontWeight: 900, color: '#23253A' }}>enjoy<span style={{ color: '#F4574D' }}>'</span>s</span>
          </div>
          <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: '1.6px', color: '#fff', background: 'rgba(255,255,255,.22)', padding: '6px 11px', borderRadius: 99 }}>BUSINESS</div>
        </div>
        <div style={{ maxWidth: 420 }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: '#fff', lineHeight: 1.06, letterSpacing: '-1px' }}>Reach thousands of hungry customers.</div>
          <div style={{ fontSize: '16.5px', fontWeight: 700, color: 'rgba(255,255,255,.88)', lineHeight: 1.4, marginTop: 14 }}>Set up your restaurant profile in minutes. Build your menu, run discounts, reward regulars.</div>
        </div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,.72)' }}>Already partnered with 240 places across Poland</div>
      </div>

      {/* Right panel -- form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 40px' }}>
        <div style={{ width: '100%', maxWidth: 392 }}>

          {error && (
            <div style={{
              marginBottom: 16, padding: '11px 14px', borderRadius: 14,
              background: 'rgba(244,87,77,.09)', border: '1px solid rgba(244,87,77,.25)',
              fontSize: 14, fontWeight: 800, color: '#F4574D',
            }}>{error}</div>
          )}

          {/* Step 1: Sign in with Google */}
          {step === 'sign-in' && (
            <>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Welcome</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6, lineHeight: 1.45 }}>
                Sign in to manage your restaurant on Enjoy's.
              </div>
              <button onClick={handleGoogleSignIn} style={{ ...btnGoogle, marginTop: 28 }}>
                <GoogleIcon />
                Sign in with Google
              </button>
              <div style={{ textAlign: 'center', fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.35)', marginTop: 16 }}>
                We'll check if your restaurant is already registered.
              </div>

              {/* Dev mode: connect with restaurant ID */}
              <div style={{ marginTop: 40, paddingTop: 20, borderTop: '1px solid rgba(35,37,58,.08)' }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, color: 'rgba(35,37,58,.3)', marginBottom: 8 }}>
                  Already have a restaurant ID?
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    value={devId}
                    onChange={e => setDevId(e.target.value)}
                    placeholder="paste restaurant ID"
                    style={{ ...inputStyle, flex: 1, height: 42, fontSize: 13 }}
                    onKeyDown={e => e.key === 'Enter' && devId.trim() && setRestaurantId(devId.trim())}
                  />
                  <button
                    onClick={() => devId.trim() && setRestaurantId(devId.trim())}
                    style={{
                      flex: 'none', height: 42, padding: '0 16px', borderRadius: 11,
                      background: '#23253A', color: '#fff', fontSize: 13, fontWeight: 800,
                      border: 'none', cursor: 'pointer',
                    }}
                  >Connect</button>
                </div>
              </div>
            </>
          )}

          {/* Step 1b: Mock email input (simulates Google sign-in) */}
          {step === 'email-input' && (
            <>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px' }}>Sign in</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6, lineHeight: 1.45 }}>
                Enter your email to continue.
              </div>
              <div style={{
                marginTop: 12, padding: '10px 14px', borderRadius: 12,
                background: 'rgba(66,133,244,.07)', border: '1px solid rgba(66,133,244,.18)',
                fontSize: 13, fontWeight: 700, color: 'rgba(35,37,58,.55)',
              }}>
                This simulates Google sign-in. A real Google OAuth flow will replace this input.
              </div>
              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>Email</div>
                <input
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  type="email"
                  style={inputStyle}
                  onKeyDown={e => e.key === 'Enter' && handleEmailContinue()}
                />
              </div>
              <button onClick={handleEmailContinue} style={{ ...btnPrimary, marginTop: 20 }}>
                Continue
                <ChevronRight />
              </button>
              <button onClick={startOver} style={{
                marginTop: 10, background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 14, fontWeight: 800, color: 'rgba(35,37,58,.4)', width: '100%',
                textAlign: 'center', padding: 8,
              }}>Back</button>
            </>
          )}

          {/* Loading */}
          {step === 'loading' && (
            <div style={{ textAlign: 'center', paddingTop: 40 }}>
              <div style={{
                width: 40, height: 40, margin: '0 auto',
                border: '4px solid rgba(244,87,77,.2)', borderTopColor: '#F4574D',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite',
              }} />
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'rgba(35,37,58,.5)', marginTop: 20 }}>
                Checking your account...
              </div>
            </div>
          )}

          {/* Step 2: Registration form */}
          {step === 'register' && (
            <>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10, padding: '11px 14px',
                borderRadius: 14, background: 'rgba(66,133,244,.07)', border: '1px solid rgba(66,133,244,.18)',
              }}>
                <div style={{ flex: 1, fontSize: 14, fontWeight: 800, color: '#23253A' }}>
                  Signed in as <span style={{ color: '#4285F4' }}>{email}</span>
                </div>
                <div onClick={startOver} style={{ fontSize: 13, fontWeight: 800, color: '#F4574D', cursor: 'pointer' }}>Change</div>
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, letterSpacing: '-.8px', marginTop: 20 }}>Register your restaurant</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'rgba(35,37,58,.5)', marginTop: 6, lineHeight: 1.45 }}>
                Tell us about yourself and your restaurant.
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>Your name</div>
                  <input
                    value={form.ownerName}
                    onChange={e => setForm({ ...form, ownerName: e.target.value })}
                    placeholder="Anna Kowalska"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>Restaurant name</div>
                  <input
                    value={form.restaurantName}
                    onChange={e => setForm({ ...form, restaurantName: e.target.value })}
                    placeholder="Biografia"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.4px', textTransform: 'uppercase' as const, marginBottom: 7 }}>Phone number</div>
                  <input
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="+48 123 456 789"
                    style={inputStyle}
                  />
                </div>
              </div>
              <button onClick={handleRegister} style={{ ...btnPrimary, marginTop: 20 }}>
                Submit
                <ChevronRight />
              </button>
            </>
          )}

          {/* Thank you -- just registered */}
          {step === 'thank-you-new' && (
            <div style={{ textAlign: 'center', paddingTop: 20 }}>
              <CheckCircle />
              <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-.6px', marginTop: 20, lineHeight: 1.15 }}>
                Thank you!
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'rgba(35,37,58,.55)', marginTop: 12, lineHeight: 1.5 }}>
                We will contact you soon to finish setting up your account.
              </div>
              <button onClick={startOver} style={{
                marginTop: 28, background: 'none', border: '1.5px solid rgba(35,37,58,.13)',
                borderRadius: 14, cursor: 'pointer', fontSize: 14, fontWeight: 800,
                color: 'rgba(35,37,58,.5)', padding: '12px 24px',
              }}>Back to sign in</button>
            </div>
          )}

          {/* Thank you -- registered but not active */}
          {step === 'thank-you-pending' && (
            <div style={{ textAlign: 'center', paddingTop: 20 }}>
              <CheckCircle />
              <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-.6px', marginTop: 20, lineHeight: 1.15 }}>
                Thank you!
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'rgba(35,37,58,.55)', marginTop: 12, lineHeight: 1.5 }}>
                We will contact you soon.
              </div>
              <button onClick={startOver} style={{
                marginTop: 28, background: 'none', border: '1.5px solid rgba(35,37,58,.13)',
                borderRadius: 14, cursor: 'pointer', fontSize: 14, fontWeight: 800,
                color: 'rgba(35,37,58,.5)', padding: '12px 24px',
              }}>Back to sign in</button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
