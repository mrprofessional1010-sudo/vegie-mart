
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Fingerprint, ShoppingBag, Store, Eye, Shield } from 'lucide-react';
import { BiometricService } from '../services/BiometricService';
import GoogleSignInBtn from '../components/GoogleSignInBtn';
import { useTranslation } from 'react-i18next';

const Auth = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const { t: _t } = useTranslation(); // Prefix with underscore to indicate intentionally unused

    // Steps: 'LOGIN', 'REGISTER', 'MANDATORY_BIOMETRIC_SETUP', 'BIOMETRIC_LOGIN'
    const [step, setStep] = useState('LOGIN');
    const [loading, setLoading] = useState(false);
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricTypes, setBiometricTypes] = useState([]);
    const [requiresBiometric, setRequiresBiometric] = useState(false);

    // Form Data
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        name: '',
        role: 'buyer'
    });
    const [error, setError] = useState('');
    const [tempUser, setTempUser] = useState(null); // Used for interim state before full login

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    useEffect(() => {
        const checkBio = async () => {
            if (window.location.hostname !== 'localhost' && window.location.protocol !== 'https:') {
                console.warn("Biometrics require HTTPS");
                setError("Biometric authentication requires HTTPS. Please use a secure connection.");
                return;
            }
            const avail = await BiometricService.isAvailable();
            setBiometricAvailable(avail);

            if (avail) {
                const types = await BiometricService.getBiometricTypes();
                setBiometricTypes(types);
                setRequiresBiometric(true); // Make biometric mandatory if available
            } else {
                setError("Biometric authentication is not available on this device. Please use a device with fingerprint or face recognition support.");
            }
        };
        checkBio();
    }, []);

    // --- Handlers ---

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validate form data
        if (!formData.email || !formData.password || !formData.name) {
            setError('Please fill in all required fields');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters long');
            setLoading(false);
            return;
        }

        // Check if biometric is required and available
        if (!biometricAvailable) {
            setError('Biometric authentication is required for account creation. Please use a device with fingerprint or face recognition support.');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (data.success) {
                // Always require biometric setup for new accounts
                setTempUser({ user: data.user, token: data.token });
                setStep('MANDATORY_BIOMETRIC_SETUP');
            } else {
                setError(data.message || 'Registration failed');
            }
        } catch (err) {
            setError(err.message || 'Network Error');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validate form data
        if (!formData.email || !formData.password) {
            setError('Please enter both email and password');
            setLoading(false);
            return;
        }

        try {
            // First, check if user has biometric credentials
            const hasBiometric = await BiometricService.hasBiometricCredentials(formData.email);
            
            if (!hasBiometric) {
                setError('This account requires biometric authentication. Please contact support or create a new account.');
                setLoading(false);
                return;
            }

            // If user has biometric credentials, require biometric login
            setStep('BIOMETRIC_LOGIN');
            setLoading(false);
        } catch (err) {
            setError(err.message || 'Login verification failed');
            setLoading(false);
        }
    };

    const handleBiometricLogin = async () => {
        if (!formData.email) {
            setError('Please enter your email first to identify account.');
            return;
        }
        setLoading(true);
        setError('');

        try {
            // Perform biometric authentication
            const { user, token } = await BiometricService.loginBiometric(formData.email);
            
            // Verify email matches (additional security check)
            if (user.email !== formData.email) {
                throw new Error('Email verification failed');
            }
            
            login(user, token);
            navigate('/');
        } catch (err) {
            setError(err.message || 'Biometric Login Failed');
        } finally {
            setLoading(false);
        }
    };

    const handleCompleteBiometricLogin = async () => {
        setLoading(true);
        setError('');

        try {
            // First verify password for multi-factor authentication
            const passwordRes = await fetch(`${API_URL}/api/auth/verify-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    email: formData.email, 
                    password: formData.password 
                })
            });
            
            const passwordData = await passwordRes.json();
            if (!passwordData.success) {
                throw new Error('Email and password verification failed');
            }

            // Then perform biometric authentication
            const { user, token } = await BiometricService.loginBiometric(formData.email);
            
            login(user, token);
            navigate('/');
        } catch (err) {
            setError('Multi-factor authentication failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleMandatoryBiometricSetup = async () => {
        setLoading(true);
        try {
            const result = await BiometricService.registerBiometric(tempUser.token);
            if (result.success) {
                // Update user object to reflect registered creds
                const updatedUser = { ...tempUser.user, biometricCredentials: [{ credentialId: 'new' }] };
                login(updatedUser, tempUser.token);
                navigate('/');
            } else {
                setError('Biometric registration failed. Account creation cannot be completed without biometric setup.');
            }
        } catch (err) {
            setError('Biometric setup failed: ' + err.message + '. Account creation requires biometric authentication.');
        } finally {
            setLoading(false);
        }
    };

    const handleBiometricSetup = async () => {
        setLoading(true);
        try {
            const result = await BiometricService.registerBiometric(tempUser.token);
            if (result.success) {
                // Update user object to reflect registered creds
                const updatedUser = { ...tempUser.user, biometricCredentials: [{ credentialId: 'new' }] }; // Mock update or fetch fresh
                login(updatedUser, tempUser.token);
                navigate('/');
            } else {
                setError('Biometric registration failed.');
            }
        } catch (err) {
            setError('Biometric setup failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    // Handle Google Sign-In with mandatory biometric setup
    const handleGoogleSignIn = async (credentialResponse) => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_URL}/api/auth/google/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    token: credentialResponse.credential,
                    role: formData.role || 'buyer'
                }),
            });

            const data = await response.json();

            if (data.success) {
                // Google users also need biometric setup
                if (biometricAvailable && (!data.user.biometricCredentials || data.user.biometricCredentials.length === 0)) {
                    setTempUser({ user: data.user, token: data.token });
                    setStep('MANDATORY_BIOMETRIC_SETUP');
                } else if (data.user.biometricCredentials && data.user.biometricCredentials.length > 0) {
                    // Existing Google user with biometrics - require biometric verification
                    setFormData({ ...formData, email: data.user.email });
                    setStep('BIOMETRIC_LOGIN');
                } else {
                    // This shouldn't happen in the new system, but handle gracefully
                    setError('This account requires biometric authentication setup. Please contact support.');
                }
            } else {
                setError(data.message || 'Google sign-in failed');
            }
        } catch (err) {
            setError('Google sign-in failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    // --- Renders ---

    const renderLogin = () => (
        <div className="login-step">
            <h2 className="text-center">Welcome Back</h2>
            <p className="subtitle text-center">Login to your account</p>

            <div className="role-selector mb-3">
                <button type="button" className={`role-btn ${formData.role === 'buyer' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'buyer' })}>
                    <ShoppingBag size={18} /> Customer
                </button>
                <button type="button" className={`role-btn ${formData.role === 'seller' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'seller' })}>
                    <Store size={18} /> Farmer
                </button>
            </div>

            <form onSubmit={handleLogin}>
                <div className="input-group">
                    <label>Email</label>
                    <div className="input-wrapper">
                        <Mail size={18} className="input-icon" />
                        <input name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" />
                    </div>
                </div>

                <div className="input-group">
                    <label>Password</label>
                    <div className="input-wrapper">
                        <Lock size={18} className="input-icon" />
                        <input name="password" type="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" />
                    </div>
                </div>

                <button className="btn btn-primary w-100 mt-2" disabled={loading}>
                    {loading ? 'Logging in...' : 'Sign In'}
                </button>
            </form>

            {biometricAvailable && (
                <div className="mt-3">
                    <div className="biometric-info-box">
                        <Shield size={20} />
                        <p><strong>Enhanced Security:</strong> This app requires biometric authentication. 
                        After entering your credentials, you'll need to complete biometric verification.</p>
                    </div>
                </div>
            )}

            <p className="text-center mt-3 simple-link" onClick={() => setStep('REGISTER')}>
                New here? Create account
            </p>

            <div className="divider">
                <span>or continue with</span>
            </div>

            <div className="social-auth">
                <GoogleSignInBtn onCredentialResponse={handleGoogleSignIn} />
            </div>
        </div>
    );

    const renderRegister = () => (
        <form onSubmit={handleRegister} className="register-step">
            <h2 className="text-center">Create Account</h2>
            <p className="subtitle text-center">Join our farm community</p>

            <div className="role-selector mb-3">
                <button type="button" className={`role-btn ${formData.role === 'buyer' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'buyer' })}>
                    <ShoppingBag size={18} /> Customer
                </button>
                <button type="button" className={`role-btn ${formData.role === 'seller' ? 'active' : ''}`} onClick={() => setFormData({ ...formData, role: 'seller' })}>
                    <Store size={18} /> Farmer
                </button>
            </div>

            <div className="input-group">
                <label>Full Name</label>
                <div className="input-wrapper">
                    <User size={18} className="input-icon" />
                    <input name="name" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
                </div>
            </div>

            <div className="input-group">
                <label>Email</label>
                <div className="input-wrapper">
                    <Mail size={18} className="input-icon" />
                    <input name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" />
                </div>
            </div>

            <div className="input-group">
                <label>Password</label>
                <div className="input-wrapper">
                    <Lock size={18} className="input-icon" />
                    <input name="password" type="password" value={formData.password} onChange={handleChange} required placeholder="Create a password" />
                </div>
            </div>

            <button className="btn btn-primary w-100 mt-3" disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
            <p className="text-center mt-3 simple-link" onClick={() => setStep('LOGIN')}>
                Already have an account? Login
            </p>

            <div className="divider">
                <span>or continue with</span>
            </div>

            <div className="social-auth">
                <GoogleSignInBtn onCredentialResponse={handleGoogleSignIn} />
            </div>
        </form>
    );

    const renderBiometricLogin = () => (
        <div className="biometric-login-step text-center">
            <div className="bio-icon-lg mb-3">
                <Eye size={32} />
                <Fingerprint size={32} />
            </div>
            <h2>Biometric Verification Required</h2>
            <p className="subtitle">
                Complete biometric authentication to access your account: <strong>{formData.email}</strong>
            </p>
            
            <div className="security-info mb-3">
                <Shield size={16} />
                <span>Multi-factor authentication ensures your account security</span>
            </div>

            <button className="btn btn-primary w-100 mb-3" onClick={handleCompleteBiometricLogin} disabled={loading}>
                {loading ? 'Verifying...' : `Authenticate with ${biometricTypes.join(' / ')}`}
            </button>

            <button className="btn btn-outline w-100" onClick={() => setStep('LOGIN')}>
                Back to Login
            </button>
        </div>
    );

    const renderMandatoryBiometricSetup = () => (
        <div className="mandatory-bio-setup-step text-center">
            <div className="bio-icon-lg mb-3">
                <Shield size={48} color="var(--primary-green)" />
            </div>
            <h2>Security Setup Required</h2>
            <p className="subtitle">
                For your security, biometric authentication is mandatory for all accounts. 
                Please set up {biometricTypes.join(' or ')} authentication to complete your registration.
            </p>

            <div className="security-features mb-3">
                <div className="feature-item">
                    <Fingerprint size={16} />
                    <span>Secure biometric authentication</span>
                </div>
                <div className="feature-item">
                    <Eye size={16} />
                    <span>Face recognition support</span>
                </div>
                <div className="feature-item">
                    <Shield size={16} />
                    <span>Enhanced account protection</span>
                </div>
            </div>

            <button className="btn btn-primary w-100 mb-3" onClick={handleMandatoryBiometricSetup} disabled={loading}>
                {loading ? 'Setting up...' : `Set Up ${biometricTypes[0] || 'Biometric'} Authentication`}
            </button>

            <p className="text-xs text-center text-muted">
                Biometric authentication is required to complete account creation
            </p>
        </div>
    );

    const renderBiometricSetup = () => (
        <div className="bio-setup-step text-center">
            <div className="bio-icon-lg mb-3">
                <Fingerprint size={64} color="var(--primary-green)" />
            </div>
            <h2>Secure your account</h2>
            <p className="subtitle">
                Enable {biometricTypes.length > 0
                    ? biometricTypes.join(' or ')
                    : 'biometric'
                } authentication for faster and more secure access.
            </p>

            <button className="btn btn-primary w-100 mb-3" onClick={handleBiometricSetup} disabled={loading}>
                {loading ? 'Setting up...' : `Enable ${biometricTypes[0] || 'Biometric'} Login`}
            </button>

            <p className="text-xs text-center text-muted">
                Biometric authentication is required and cannot be skipped
            </p>
        </div>
    );

    return (
        <div className="auth-page flex-center">
            <div className="auth-card card">
                <div className="logo-area">🌿</div>

                {step === 'LOGIN' && renderLogin()}
                {step === 'REGISTER' && renderRegister()}
                {step === 'MANDATORY_BIOMETRIC_SETUP' && renderMandatoryBiometricSetup()}
                {step === 'BIOMETRIC_LOGIN' && renderBiometricLogin()}
                {step === 'SETUP_BIOMETRIC' && renderBiometricSetup()}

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
                .input-wrapper { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-color); overflow: hidden; padding: 0 12px; }
                .input-icon { color: var(--text-secondary); margin-right: 8px; }
                .input-wrapper input { width: 100%; padding: 12px 0; border: none; background: transparent; color: var(--text-main); font-size: 1rem; outline: none; }
                .input-wrapper:focus-within { border-color: var(--primary-green); }

                .btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px; border-radius: var(--radius-sm); border: none; font-size: 1rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }
                .btn-primary { background: var(--primary-green); color: white; }
                .btn-primary:active { transform: scale(0.98); }
                .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }
                .btn-outline { background: transparent; border: 2px solid var(--border-color); color: var(--text-main); }
                .btn-biometric { background: var(--surface-color); border: 2px solid var(--primary-green); color: var(--primary-green); }
                .btn-biometric:hover { background: #e8f5e9; }

                .role-selector { display: flex; gap: 12px; }
                .role-btn { flex: 1; padding: 10px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-secondary); border-radius: var(--radius-sm); cursor: pointer; font-weight: 500; display: flex; align-items: center; justify-content: center; gap: 8px; }
                .role-btn.active { background: var(--primary-green); color: white; border-color: var(--primary-green); }

                .w-100 { width: 100%; }
                .mb-3 { margin-bottom: 16px; }
                .mt-2 { margin-top: 12px; }
                .mt-3 { margin-top: 16px; }
                .text-sm { font-size: 0.875rem; }
                .text-xs { font-size: 0.75rem; }
                .text-muted { color: var(--text-secondary); }
                
                .error-msg { color: #f44336; font-size: 0.9rem; background: #ffebee; padding: 10px; border-radius: 8px; }
                .simple-link { color: var(--text-secondary); cursor: pointer; text-decoration: underline; font-size: 0.9rem; }
                .simple-link:hover { color: var(--primary-green); }

                .bio-icon-lg { background: #e8f5e9; width: 80px; height: 80px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto; gap: 8px; }

                .biometric-info-box {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    padding: 12px;
                    background: #e3f2fd;
                    border: 1px solid #2196f3;
                    border-radius: 8px;
                    color: #1565c0;
                    font-size: 0.875rem;
                    margin-top: 12px;
                }

                .security-info {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    padding: 10px;
                    background: #f3e5f5;
                    border-radius: 6px;
                    color: #7b1fa2;
                    font-size: 0.875rem;
                }

                .security-features {
                    text-align: left;
                    background: #f9f9f9;
                    padding: 16px;
                    border-radius: 8px;
                    border-left: 4px solid var(--primary-green);
                }

                .feature-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 8px;
                    color: var(--text-secondary);
                    font-size: 0.875rem;
                }

                .feature-item:last-child {
                    margin-bottom: 0;
                }

                .divider { position: relative; text-align: center; margin: 20px 0; }
                .divider::before { content: ''; position: absolute; top: 50%; left: 0; right: 0; height: 1px; background: var(--border-color); }
                .divider span { background: var(--bg-color); padding: 0 16px; color: var(--text-secondary); font-size: 0.875rem; }

                .social-auth { margin-top: 16px; }
                .google-sign-in-btn { width: 100%; }
            `}</style>
        </div>
    );
};

export default Auth;
