import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Smartphone, User, Fingerprint, ShieldCheck, ArrowRight, Phone, RefreshCw, ShoppingBag, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BiometricService } from '../services/BiometricService';
import GoogleSignInBtn from '../components/GoogleSignInBtn';

const Auth = () => {
    const { t } = useTranslation();
    const { login } = useAuth();
    const navigate = useNavigate();

    // Steps: 'PHONE', 'REGISTER', 'LOGIN_METHOD', 'OTP'
    const [step, setStep] = useState('PHONE');
    const [loading, setLoading] = useState(false);
    const [biometricAvailable, setBiometricAvailable] = useState(false);

    // Form Data
    const [phone, setPhone] = useState('');
    const [userDetails, setUserDetails] = useState({ name: '', role: 'buyer', email: '' });
    const [error, setError] = useState('');
    const [tempUser, setTempUser] = useState(null); // User found during lookup

    useEffect(() => {
        const checkBio = async () => {
            const avail = await BiometricService.isAvailable();
            setBiometricAvailable(avail);
        };
        checkBio();
    }, []);

    // --- Handlers ---

    const handlePhoneSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (phone.length < 10) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }

        setLoading(true);
        // Simulate network delay
        setTimeout(() => {
            const existingUser = BiometricService.getUser(phone);
            if (existingUser) {
                setTempUser(existingUser);
                setStep('LOGIN_METHOD');
            } else {
                setStep('REGISTER');
            }
            setLoading(false);
        }, 500);
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        if (!userDetails.name) {
            setError('Please enter your name.');
            return;
        }

        setLoading(true);

        try {
            const newUser = {
                id: crypto.randomUUID(),
                phone,
                ...userDetails
            };

            // Attempt Biometric Registration
            if (biometricAvailable) {
                // 1. Get options
                const { options, challenge } = await BiometricService.generateRegistrationOptions(newUser);

                // 2. Create credential (browser prompt)
                const credential = await navigator.credentials.create({ publicKey: options });

                // 3. Verify and Save
                await BiometricService.verifyRegistration(credential, newUser, challenge);

                // Success
                login(newUser);
                navigate('/');
            } else {
                console.warn("Biometrics not available, falling back to mock registration.");
                setError("Biometric sensor not found. Registered with basic account.");

                // Manual save for non-bio fallback:
                const users = JSON.parse(localStorage.getItem('webauthn_users') || '{}');
                users[phone] = newUser;
                localStorage.setItem('webauthn_users', JSON.stringify(users));

                // Slight delay to show error/warning before redirect
                setTimeout(() => {
                    login(newUser);
                    navigate('/');
                }, 2000);
                return; // Prevent final navigate call in finally or outside
            }

        } catch (err) {
            console.error(err);
            setError('Registration failed: ' + err.message);
            // Fallback to OTP option?
        } finally {
            setLoading(false);
        }
    };

    const handleBiometricLogin = async () => {
        setLoading(true);
        setError('');

        if (!biometricAvailable) {
            setError(t('auth.biometricUnavailable', 'Biometric sensor not detected on this device. Please use OTP.'));
            setLoading(false);
            return;
        }

        try {
            // 1. Get options
            const options = await BiometricService.generateAuthenticationOptions(phone);

            // 2. Get verification (browser prompt)
            const credential = await navigator.credentials.get({ publicKey: options });

            // 3. Verify
            const user = await BiometricService.verifyAuthentication(credential, phone);

            if (user) {
                login(user);
                navigate('/');
            } else {
                throw new Error('User not found');
            }
        } catch (err) {
            console.error(err);
            setError('Biometric authentication failed. Please try again or use OTP.');
            // Maybe auto-show OTP or stay here
        } finally {
            setLoading(false);
        }
    };

    const handleOtpLogin = (e) => {
        e.preventDefault();
        // Mock OTP check
        setLoading(true);
        setTimeout(() => {
            // In real app, verify OTP code. Here, valid.
            if (tempUser) {
                login(tempUser);
                navigate('/');
            } else {
                // Should ideally verify OTP then register... 
                // kept simple for this task.
                setError("OTP Login fallback incomplete in mock.");
            }
            setLoading(false);
        }, 1000);
    };

    const handleGoogleCredentialResponse = async (response) => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/google/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: response.credential,
                    role: userDetails.role // Send selected role for new users
                }),
            });

            const data = await res.json();

            if (data.success) {
                login(data.user, data.token);
                navigate('/');
            } else {
                throw new Error(data.message || 'Google Auth Failed');
            }
        } catch (err) {
            console.error(err);
            // Show the actual error message from backend if possible
            setError(err.message || 'Google Sign-In failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setStep('PHONE');
        setPhone('');
        setError('');
        setTempUser(null);
    };

    // --- Renders ---

    const renderPhoneStep = () => (
        <div className="phone-step-container">
            <h2 className="text-center">{t('auth.welcome', 'Welcome')}</h2>
            <p className="subtitle text-center">Choose your role & sign in</p>

            {/* Role Selector */}
            <div className="role-selector mb-4">
                <button
                    className={`role-btn ${userDetails.role === 'buyer' ? 'active' : ''}`}
                    onClick={() => setUserDetails({ ...userDetails, role: 'buyer' })}
                >
                    <ShoppingBag size={18} /> Customer
                </button>
                <button
                    className={`role-btn ${userDetails.role === 'seller' ? 'active' : ''}`}
                    onClick={() => setUserDetails({ ...userDetails, role: 'seller' })}
                >
                    <Store size={18} /> Farmer
                </button>
            </div>

            {/* Google Login */}
            <div className="mb-4">
                <GoogleSignInBtn onCredentialResponse={handleGoogleCredentialResponse} />
                <div className="divider text-center my-3">
                    <span className="text-muted small">OR USE PHONE</span>
                </div>
            </div>

            <form onSubmit={handlePhoneSubmit}>
                <div className="input-group">
                    <div className="phone-input-wrapper">
                        <span>+91</span>
                        <input
                            type="tel"
                            placeholder="98765 43210"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        />
                    </div>
                </div>

                <button className="btn btn-primary w-100 mt-2" disabled={loading}>
                    {loading ? 'Checking...' : 'Continue with Phone'} <ArrowRight size={18} />
                </button>
            </form>
        </div>
    );

    const renderLoginStep = () => (
        <div className="login-method-step">
            <h2 className="text-center">Welcome Back, {tempUser?.name}!</h2>
            <p className="subtitle text-center">Login securely to access your account</p>

            <button className="btn btn-biometric w-100 mb-3" onClick={handleBiometricLogin} disabled={loading}>
                <Fingerprint size={48} className="bio-icon" />
                <span>Login with Fingerprint/Face</span>
            </button>

            <button className="btn btn-outline w-100" onClick={() => setStep('OTP')} disabled={loading}>
                <Smartphone size={18} /> Login via OTP
            </button>

            <p className="text-center mt-3 simple-link" onClick={reset}>Not you? Change number</p>
        </div>
    );

    const renderRegisterStep = () => (
        <form onSubmit={handleRegister}>
            <h2 className="text-center">Create Account</h2>
            <p className="subtitle text-center">Complete your profile to join</p>

            <div className="role-selector mb-3">
                <button type="button" className={`role-btn ${userDetails.role === 'buyer' ? 'active' : ''}`} onClick={() => setUserDetails({ ...userDetails, role: 'buyer' })}>
                    Customer 🛒
                </button>
                <button type="button" className={`role-btn ${userDetails.role === 'seller' ? 'active' : ''}`} onClick={() => setUserDetails({ ...userDetails, role: 'seller' })}>
                    Farmer 🌾
                </button>
            </div>

            <div className="input-group">
                <label><User size={16} /> Full Name</label>
                <input
                    type="text"
                    placeholder="Enter your name"
                    value={userDetails.name}
                    onChange={(e) => setUserDetails({ ...userDetails, name: e.target.value })}
                    required
                />
            </div>

            {/* Optional Email */}
            <div className="input-group">
                <label>Email (Optional)</label>
                <input
                    type="email"
                    placeholder="email@example.com"
                    value={userDetails.email}
                    onChange={(e) => setUserDetails({ ...userDetails, email: e.target.value })}
                />
            </div>

            <button className="btn btn-primary w-100 mt-3" disabled={loading}>
                {loading ? 'Registering...' : 'Register & Setup Biometric'}
            </button>
            <p className="text-center mt-3 simple-link" onClick={reset}>Change number</p>
        </form>
    );

    const renderOtpStep = () => (
        <form onSubmit={handleOtpLogin}>
            <h2 className="text-center">Enter OTP</h2>
            <p className="subtitle text-center">We sent a code to +91 {phone}</p>

            <div className="input-group">
                <input
                    type="text"
                    placeholder="1234"
                    className="text-center otp-input"
                    maxLength={4}
                />
            </div>

            <button className="btn btn-primary w-100 mt-2">Verify OTP</button>
            <p className="text-center mt-3 simple-link" onClick={() => setStep('LOGIN_METHOD')}>Back to Login Options</p>
        </form>
    );

    return (
        <div className="auth-page flex-center">
            <div className="auth-card card">
                <div className="logo-area">🌿</div>

                {step === 'PHONE' && renderPhoneStep()}
                {step === 'REGISTER' && renderRegisterStep()}
                {step === 'LOGIN_METHOD' && renderLoginStep()}
                {step === 'OTP' && renderOtpStep()}

                {error && <p className="error-msg text-center mt-3">{error}</p>}
            </div>

            <style>{`
                .auth-page { min-height: 100vh; background: var(--bg-color); padding: 20px; }
                .auth-card { padding: 32px; width: 100%; max-width: 400px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
                .logo-area { font-size: 3rem; margin-bottom: 8px; text-align: center; }
                .auth-card h2 { margin-bottom: 8px; font-weight: 700; color: var(--text-main); }
                .subtitle { color: var(--text-secondary); margin-bottom: 24px; font-size: 0.95rem; }
                .text-center { text-align: center; }

                .input-group { margin-bottom: 16px; }
                .input-group label { display: block; margin-bottom: 6px; font-size: 0.85rem; color: var(--text-secondary); font-weight: 500; }
                .input-group input { width: 100%; padding: 12px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-color); color: var(--text-main); font-size: 1rem; outline: none; transition: border-color 0.2s; }
                .input-group input:focus { border-color: var(--primary-green); }

                .phone-input-wrapper { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-color); overflow: hidden; }
                .phone-input-wrapper span { padding: 12px 16px; background: var(--surface-color); border-right: 1px solid var(--border-color); color: var(--text-main); font-weight: 600; }
                .phone-input-wrapper input { border: none; }

                .btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: var(--radius-sm); border: none; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
                .btn-primary { background: var(--primary-green); color: white; }
                .btn-primary:active { transform: scale(0.98); }
                .btn-outline { background: transparent; border: 2px solid var(--border-color); color: var(--text-main); }
                .btn-biometric { background: var(--surface-color); border: 2px solid var(--primary-green); color: var(--primary-green); flex-direction: column; padding: 20px; gap: 12px; }
                .btn-biometric:hover { background: #e8f5e9; }
                .bio-icon { stroke-width: 1.5px; }

                .role-selector { display: flex; gap: 12px; }
                .role-btn { flex: 1; padding: 10px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-secondary); border-radius: var(--radius-sm); cursor: pointer; font-weight: 500; }
                .role-btn.active { background: var(--primary-green); color: white; border-color: var(--primary-green); }

                .w-100 { width: 100%; }
                .mb-3 { margin-bottom: 16px; }
                .mt-2 { margin-top: 12px; }
                .mt-3 { margin-top: 16px; }
                
                .error-msg { color: #f44336; font-size: 0.9rem; background: #ffebee; padding: 10px; border-radius: 8px; }
                .simple-link { color: var(--text-secondary); cursor: pointer; text-decoration: underline; font-size: 0.9rem; }
                .simple-link:hover { color: var(--primary-green); }
                
                .otp-input { letter-spacing: 8px; font-size: 1.5rem; font-weight: bold; }
            `}</style>
        </div>
    );
};

export default Auth;
