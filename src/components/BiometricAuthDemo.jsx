import React, { useState, useEffect } from 'react';
import { BiometricService } from '../services/BiometricService';
import { Shield, Fingerprint, Eye, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const BiometricAuthDemo = () => {
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricTypes, setBiometricTypes] = useState([]);
    const [testResults, setTestResults] = useState({});
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkBiometricSupport();
    }, []);

    const checkBiometricSupport = async () => {
        setLoading(true);
        try {
            const available = await BiometricService.isAvailable();
            setBiometricAvailable(available);
            
            if (available) {
                const types = await BiometricService.getBiometricTypes();
                setBiometricTypes(types);
                setTestResults(prev => ({
                    ...prev,
                    biometricSupport: { success: true, message: `Supported: ${types.join(', ')}` }
                }));
            } else {
                setTestResults(prev => ({
                    ...prev,
                    biometricSupport: { success: false, message: 'Biometric authentication not available on this device' }
                }));
            }
        } catch (error) {
            setTestResults(prev => ({
                ...prev,
                biometricSupport: { success: false, message: `Error: ${error.message}` }
            }));
        } finally {
            setLoading(false);
        }
    };

    const testBiometricCredentials = async () => {
        setLoading(true);
        try {
            const hasCredentials = await BiometricService.hasBiometricCredentials('test@example.com');
            setTestResults(prev => ({
                ...prev,
                credentialCheck: { 
                    success: true, 
                    message: hasCredentials ? 'User has biometric credentials' : 'User has no biometric credentials' 
                }
            }));
        } catch (error) {
            setTestResults(prev => ({
                ...prev,
                credentialCheck: { success: false, message: `Error: ${error.message}` }
            }));
        } finally {
            setLoading(false);
        }
    };

    const testHTTPSRequirement = () => {
        const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
        setTestResults(prev => ({
            ...prev,
            httpsCheck: {
                success: isSecure,
                message: isSecure 
                    ? 'HTTPS requirement satisfied' 
                    : 'HTTPS required for biometric authentication in production'
            }
        }));
    };

    const testBrowserCompatibility = () => {
        const hasWebAuthn = !!window.PublicKeyCredential;
        const userAgent = navigator.userAgent.toLowerCase();
        
        let browserInfo = 'Unknown browser';
        if (userAgent.includes('chrome')) browserInfo = 'Chrome';
        else if (userAgent.includes('firefox')) browserInfo = 'Firefox';
        else if (userAgent.includes('safari')) browserInfo = 'Safari';
        else if (userAgent.includes('edge')) browserInfo = 'Edge';

        setTestResults(prev => ({
            ...prev,
            browserCheck: {
                success: hasWebAuthn,
                message: hasWebAuthn 
                    ? `${browserInfo} supports WebAuthn` 
                    : `${browserInfo} does not support WebAuthn`
            }
        }));
    };

    const runAllTests = () => {
        checkBiometricSupport();
        testBiometricCredentials();
        testHTTPSRequirement();
        testBrowserCompatibility();
    };

    const TestResult = ({ result, title }) => {
        if (!result) return null;
        
        const Icon = result.success ? CheckCircle : XCircle;
        const colorClass = result.success ? 'success' : 'error';
        
        return (
            <div className={`test-result ${colorClass}`}>
                <Icon size={16} />
                <div>
                    <strong>{title}</strong>
                    <p>{result.message}</p>
                </div>
            </div>
        );
    };

    return (
        <div className="biometric-demo">
            <div className="demo-header">
                <Shield size={24} />
                <h2>Mandatory Biometric Authentication Demo</h2>
                <p>Test your device's compatibility with the new security requirements</p>
            </div>

            <div className="security-requirements">
                <h3>Security Requirements</h3>
                <div className="requirement-list">
                    <div className="requirement-item">
                        <Fingerprint size={16} />
                        <span>Biometric authentication capability (fingerprint, face recognition)</span>
                    </div>
                    <div className="requirement-item">
                        <Eye size={16} />
                        <span>WebAuthn-compatible browser</span>
                    </div>
                    <div className="requirement-item">
                        <Shield size={16} />
                        <span>HTTPS connection (required in production)</span>
                    </div>
                </div>
            </div>

            <div className="test-section">
                <div className="test-header">
                    <h3>Compatibility Tests</h3>
                    <button 
                        className="btn btn-primary" 
                        onClick={runAllTests}
                        disabled={loading}
                    >
                        {loading ? 'Testing...' : 'Run All Tests'}
                    </button>
                </div>

                <div className="test-results">
                    <TestResult 
                        result={testResults.biometricSupport} 
                        title="Biometric Support" 
                    />
                    <TestResult 
                        result={testResults.browserCheck} 
                        title="Browser Compatibility" 
                    />
                    <TestResult 
                        result={testResults.httpsCheck} 
                        title="HTTPS Security" 
                    />
                    <TestResult 
                        result={testResults.credentialCheck} 
                        title="Credential Check" 
                    />
                </div>
            </div>

            <div className="auth-flow-info">
                <h3>New Authentication Flow</h3>
                <div className="flow-steps">
                    <div className="flow-step">
                        <div className="step-number">1</div>
                        <div className="step-content">
                            <h4>Registration</h4>
                            <p>Users must have biometric capability to create accounts</p>
                        </div>
                    </div>
                    <div className="flow-step">
                        <div className="step-number">2</div>
                        <div className="step-content">
                            <h4>Mandatory Biometric Setup</h4>
                            <p>Biometric authentication setup is required, no skip option</p>
                        </div>
                    </div>
                    <div className="flow-step">
                        <div className="step-number">3</div>
                        <div className="step-content">
                            <h4>Multi-Factor Login</h4>
                            <p>Both email/password AND biometric verification required</p>
                        </div>
                    </div>
                </div>
            </div>

            {!biometricAvailable && (
                <div className="compatibility-warning">
                    <AlertTriangle size={20} />
                    <div>
                        <h4>Device Not Compatible</h4>
                        <p>
                            This device does not support biometric authentication. 
                            To use VegieMart, you'll need a device with:
                        </p>
                        <ul>
                            <li>Fingerprint scanner (TouchID, Windows Hello, Android fingerprint)</li>
                            <li>Face recognition (FaceID, Windows Hello, Android face unlock)</li>
                            <li>Modern browser with WebAuthn support</li>
                        </ul>
                    </div>
                </div>
            )}

            <style>{`
                .biometric-demo {
                    max-width: 800px;
                    margin: 20px auto;
                    padding: 20px;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .demo-header {
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 2px solid #4CAF50;
                }

                .demo-header h2 {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    margin: 10px 0;
                    color: #2e7d32;
                }

                .security-requirements {
                    background: #f8f9fa;
                    padding: 20px;
                    border-radius: 8px;
                    margin-bottom: 20px;
                }

                .requirement-list {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }

                .requirement-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    color: #555;
                }

                .test-section {
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    padding: 20px;
                    margin-bottom: 20px;
                }

                .test-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                }

                .btn {
                    padding: 10px 20px;
                    border: none;
                    border-radius: 6px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.2s;
                }

                .btn-primary {
                    background: #4CAF50;
                    color: white;
                }

                .btn-primary:hover {
                    background: #45a049;
                }

                .btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .test-results {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .test-result {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    padding: 12px;
                    border-radius: 6px;
                    border-left: 4px solid;
                }

                .test-result.success {
                    background: #e8f5e9;
                    border-left-color: #4CAF50;
                    color: #2e7d32;
                }

                .test-result.error {
                    background: #ffebee;
                    border-left-color: #f44336;
                    color: #c62828;
                }

                .test-result strong {
                    display: block;
                    margin-bottom: 4px;
                }

                .test-result p {
                    margin: 0;
                    font-size: 0.9rem;
                }

                .auth-flow-info {
                    background: #f5f5f5;
                    padding: 20px;
                    border-radius: 8px;
                    margin-bottom: 20px;
                }

                .flow-steps {
                    display: flex;
                    flex-direction: column;
                    gap: 15px;
                }

                .flow-step {
                    display: flex;
                    align-items: flex-start;
                    gap: 15px;
                }

                .step-number {
                    width: 30px;
                    height: 30px;
                    background: #4CAF50;
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    flex-shrink: 0;
                }

                .step-content h4 {
                    margin: 0 0 5px 0;
                    color: #333;
                }

                .step-content p {
                    margin: 0;
                    color: #666;
                    font-size: 0.9rem;
                }

                .compatibility-warning {
                    display: flex;
                    align-items: flex-start;
                    gap: 15px;
                    padding: 20px;
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    border-radius: 8px;
                    color: #856404;
                }

                .compatibility-warning h4 {
                    margin: 0 0 10px 0;
                    color: #856404;
                }

                .compatibility-warning p {
                    margin: 0 0 10px 0;
                }

                .compatibility-warning ul {
                    margin: 0;
                    padding-left: 20px;
                }

                .compatibility-warning li {
                    margin-bottom: 5px;
                }

                h3 {
                    margin-top: 0;
                    margin-bottom: 15px;
                    color: #333;
                }
            `}</style>
        </div>
    );
};

export default BiometricAuthDemo;