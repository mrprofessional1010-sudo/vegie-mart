import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Mail, Lock, User } from 'lucide-react';

const Auth = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(false); // Toggle between Signup and Login
    const [role, setRole] = useState('buyer'); // 'buyer' or 'seller'
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!formData.phone || formData.phone.length < 10) {
            setError('Please enter a valid 10-digit mobile number.');
            return;
        }
        if (!formData.password || formData.password.length < 4) {
            setError('Password must be at least 4 characters.');
            return;
        }
        if (!isLogin && !formData.email) {
            setError('Please enter a valid email.');
            return;
        }

        // Mock Authentication
        const user = {
            name: formData.name || 'User',
            phone: formData.phone,
            email: formData.email,
            role: role
        };

        login(user); // Save to context/local storage
        navigate('/'); // Redirect to Home
    };

    return (
        <div className="auth-page flex-center">
            <div className="auth-card card">
                <div className="logo-area">🌿</div>
                <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
                <p className="subtitle">
                    {isLogin ? 'Login to continue shopping' : 'Sign up to get started'}
                </p>

                <div className="role-selector mb-4">
                    <button
                        className={`role-btn ${role === 'buyer' ? 'active' : ''}`}
                        onClick={() => setRole('buyer')}
                    >
                        Buyer 🛒
                    </button>
                    <button
                        className={`role-btn ${role === 'seller' ? 'active' : ''}`}
                        onClick={() => setRole('seller')}
                    >
                        Seller 🌾
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <div className="input-group">
                            <label><User size={16} /> Name</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label><Smartphone size={16} /> Mobile Number</label>
                        <div className="phone-input-wrapper">
                            <span>+91</span>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="98765 43210"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                            />
                        </div>
                    </div>

                    {!isLogin && (
                        <div className="input-group">
                            <label><Mail size={16} /> Email</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="john@example.com"
                                value={formData.email}
                                onChange={handleChange}
                            />
                        </div>
                    )}

                    <div className="input-group">
                        <label><Lock size={16} /> Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="••••••"
                            value={formData.password}
                            onChange={handleChange}
                        />
                    </div>

                    {error && <p className="error-msg">{error}</p>}

                    <button className="btn btn-primary w-100 mt-2">
                        {isLogin ? 'Login' : 'Sign Up'}
                    </button>
                </form>

                <p className="toggle-auth">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <span onClick={() => { setIsLogin(!isLogin); setError(''); }}>
                        {isLogin ? 'Sign Up' : 'Login'}
                    </span>
                </p>
            </div>

            <style>{`
        .auth-page { min-height: 100vh; background: var(--bg-color); padding: 20px; }
        .auth-card { padding: 32px; width: 100%; max-width: 400px; }
        .logo-area { font-size: 3rem; margin-bottom: 8px; text-align: center; }
        .auth-card h2 { text-align: center; margin-bottom: 4px; }
        .subtitle { text-align: center; color: var(--text-secondary); margin-bottom: 24px; font-size: 0.9rem; }

        .input-group { margin-bottom: 16px; }
        .input-group label { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; font-size: 0.85rem; color: var(--text-secondary); font-weight: 500; }
        .input-group input { width: 100%; padding: 10px; border: 1px solid var(--border-color); border-radius: var(--radius-sm); background: var(--bg-color); color: var(--text-main); outline: none; }
        .input-group input:focus { border-color: var(--primary-green); }

        .phone-input-wrapper { display: flex; align-items: center; border: 1px solid var(--border-color); border-radius: var(--radius-sm);  background: var(--bg-color); overflow: hidden; }
        .phone-input-wrapper span { padding: 10px; background: var(--surface-color); border-right: 1px solid var(--border-color); color: var(--text-secondary); font-size: 0.9rem; }
        .phone-input-wrapper input { border: none; }

        .w-100 { width: 100%; padding: 12px; }
        .mt-2 { margin-top: 12px; }
        .error-msg { color: #f44336; font-size: 0.85rem; margin-bottom: 12px; }
        
        .toggle-auth { margin-top: 20px; text-align: center; font-size: 0.9rem; color: var(--text-secondary); }
        .toggle-auth span { color: var(--primary-green); font-weight: 600; cursor: pointer; }

        .role-selector { display: flex; gap: 12px; margin-bottom: 24px; }
        .role-btn {
            flex: 1;
            padding: 10px;
            border: 1px solid var(--border-color);
            background: var(--bg-color);
            color: var(--text-secondary);
            border-radius: var(--radius-sm);
            cursor: pointer;
            font-weight: 500;
            transition: all 0.2s;
        }
        .role-btn.active {
            background: var(--primary-green);
            color: white;
            border-color: var(--primary-green);
        }
      `}</style>
        </div>
    );
};

export default Auth;
