import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { BiometricService } from '../services/BiometricService';
import { User, Shield, Fingerprint } from 'lucide-react';

const AuthStatus = () => {
    const { user, isAuthenticated } = useAuth();
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricTypes, setBiometricTypes] = useState([]);

    useEffect(() => {
        const checkBiometric = async () => {
            const available = await BiometricService.isAvailable();
            setBiometricAvailable(available);
            
            if (available) {
                const types = await BiometricService.getBiometricTypes();
                setBiometricTypes(types);
            }
        };
        
        checkBiometric();
    }, []);

    if (!isAuthenticated) {
        return (
            <div className="auth-status not-authenticated">
                <Shield size={16} />
                <span>Not authenticated</span>
            </div>
        );
    }

    return (
        <div className="auth-status authenticated">
            <div className="user-info">
                <User size={16} />
                <span>{user.name || user.email}</span>
                <span className="role">{user.role}</span>
            </div>
            
            {user.picture && (
                <img src={user.picture} alt="Profile" className="profile-pic" />
            )}
            
            {biometricAvailable && (
                <div className="biometric-info">
                    <Fingerprint size={14} />
                    <span className="biometric-types">
                        {biometricTypes.join(', ')} available
                    </span>
                </div>
            )}

            <style>{`
                .auth-status {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px 12px;
                    border-radius: 8px;
                    font-size: 0.875rem;
                    margin: 8px 0;
                }
                
                .auth-status.not-authenticated {
                    background: #ffebee;
                    color: #c62828;
                    border: 1px solid #ffcdd2;
                }
                
                .auth-status.authenticated {
                    background: #e8f5e9;
                    color: #2e7d32;
                    border: 1px solid #c8e6c9;
                    flex-wrap: wrap;
                }
                
                .user-info {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                
                .role {
                    background: #4caf50;
                    color: white;
                    padding: 2px 6px;
                    border-radius: 4px;
                    font-size: 0.75rem;
                    text-transform: uppercase;
                }
                
                .profile-pic {
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    border: 2px solid #4caf50;
                }
                
                .biometric-info {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    font-size: 0.75rem;
                    opacity: 0.8;
                }
                
                .biometric-types {
                    font-style: italic;
                }
            `}</style>
        </div>
    );
};

export default AuthStatus;