import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

const ServerConnectionTest = () => {
    const [tests, setTests] = useState({
        serverHealth: { status: 'pending', message: 'Testing...' },
        // googleConfig: { status: 'pending', message: 'Testing...' },
        cors: { status: 'pending', message: 'Testing...' }
    });
    const [loading, setLoading] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

    const runTests = async () => {
        setLoading(true);

        // Test 1: Server Health
        try {
            const response = await fetch(`${API_URL}/api/health`);
            const data = await response.json();

            setTests(prev => ({
                ...prev,
                serverHealth: {
                    status: 'success',
                    message: `Server is running. MongoDB: ${data.services.mongodb}`
                }
            }));
        } catch (error) {
            setTests(prev => ({
                ...prev,
                serverHealth: {
                    status: 'error',
                    message: `Server connection failed: ${error.message}`
                }
            }));
        }



        // Test 3: CORS Test
        try {
            await fetch(`${API_URL}/api/health`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ test: true })
            });

            setTests(prev => ({
                ...prev,
                cors: {
                    status: 'success',
                    message: 'CORS is properly configured'
                }
            }));
        } catch (error) {
            setTests(prev => ({
                ...prev,
                cors: {
                    status: 'error',
                    message: `CORS issue: ${error.message}`
                }
            }));
        }

        setLoading(false);
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        runTests();
    }, []);

    const getStatusIcon = (status) => {
        switch (status) {
            case 'success':
                return <CheckCircle size={16} className="text-green-600" />;
            case 'error':
                return <XCircle size={16} className="text-red-600" />;
            case 'warning':
                return <AlertCircle size={16} className="text-yellow-600" />;
            default:
                return <RefreshCw size={16} className="text-gray-400 animate-spin" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'success':
                return 'border-green-200 bg-green-50';
            case 'error':
                return 'border-red-200 bg-red-50';
            case 'warning':
                return 'border-yellow-200 bg-yellow-50';
            default:
                return 'border-gray-200 bg-gray-50';
        }
    };

    return (
        <div className="server-test-container">
            <div className="test-header">
                <h3>Server Connection Diagnostics</h3>
                <button
                    onClick={runTests}
                    disabled={loading}
                    className="refresh-btn"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh Tests
                </button>
            </div>

            <div className="test-results">
                {Object.entries(tests).map(([testName, result]) => (
                    <div key={testName} className={`test-item ${getStatusColor(result.status)}`}>
                        <div className="test-info">
                            {getStatusIcon(result.status)}
                            <div>
                                <strong>{testName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</strong>
                                <p>{result.message}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="connection-info">
                <h4>Connection Details</h4>
                <p><strong>API URL:</strong> {API_URL}</p>
                <p><strong>Current Origin:</strong> {window.location.origin}</p>
                <p><strong>Protocol:</strong> {window.location.protocol}</p>
            </div>

            <style>{`
                .server-test-container {
                    max-width: 600px;
                    margin: 20px auto;
                    padding: 20px;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .test-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 20px;
                    padding-bottom: 10px;
                    border-bottom: 1px solid #eee;
                }

                .test-header h3 {
                    margin: 0;
                    color: #333;
                }

                .refresh-btn {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 12px;
                    background: #4CAF50;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 0.9rem;
                }

                .refresh-btn:hover {
                    background: #45a049;
                }

                .refresh-btn:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .test-results {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    margin-bottom: 20px;
                }

                .test-item {
                    padding: 12px;
                    border: 1px solid;
                    border-radius: 6px;
                }

                .test-info {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                }

                .test-info strong {
                    display: block;
                    margin-bottom: 4px;
                }

                .test-info p {
                    margin: 0;
                    font-size: 0.9rem;
                    color: #666;
                }

                .connection-info {
                    background: #f8f9fa;
                    padding: 15px;
                    border-radius: 6px;
                    border-left: 4px solid #4CAF50;
                }

                .connection-info h4 {
                    margin: 0 0 10px 0;
                    color: #333;
                }

                .connection-info p {
                    margin: 5px 0;
                    font-size: 0.9rem;
                    color: #555;
                }

                .text-green-600 { color: #16a34a; }
                .text-red-600 { color: #dc2626; }
                .text-yellow-600 { color: #ca8a04; }
                .text-gray-400 { color: #9ca3af; }

                .border-green-200 { border-color: #bbf7d0; }
                .bg-green-50 { background-color: #f0fdf4; }
                .border-red-200 { border-color: #fecaca; }
                .bg-red-50 { background-color: #fef2f2; }
                .border-yellow-200 { border-color: #fde68a; }
                .bg-yellow-50 { background-color: #fffbeb; }
                .border-gray-200 { border-color: #e5e7eb; }
                .bg-gray-50 { background-color: #f9fafb; }

                .animate-spin {
                    animation: spin 1s linear infinite;
                }

                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default ServerConnectionTest;