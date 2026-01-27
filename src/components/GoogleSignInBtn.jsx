import React, { useEffect, useRef } from 'react';

const GoogleSignInBtn = ({ onCredentialResponse }) => {
    const buttonRef = useRef(null);
    const initialized = useRef(false);

    useEffect(() => {
        // Load Google Identity Services script
        const loadGoogleScript = () => {
            return new Promise((resolve, reject) => {
                if (window.google?.accounts?.id) {
                    resolve();
                    return;
                }

                const script = document.createElement('script');
                script.src = 'https://accounts.google.com/gsi/client';
                script.async = true;
                script.defer = true;
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        };

        const initializeGoogle = async () => {
            if (initialized.current) return;

            try {
                await loadGoogleScript();

                const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

                if (!clientId) {
                    console.warn('Google Client ID not configured. Set VITE_GOOGLE_CLIENT_ID in .env');
                    return;
                }

                window.google.accounts.id.initialize({
                    client_id: clientId,
                    callback: (response) => {
                        if (onCredentialResponse) {
                            onCredentialResponse(response);
                        }
                    },
                    auto_select: false,
                    cancel_on_tap_outside: true,
                });

                if (buttonRef.current) {
                    window.google.accounts.id.renderButton(
                        buttonRef.current,
                        {
                            type: 'standard',
                            theme: 'outline',
                            size: 'large',
                            text: 'continue_with',
                            shape: 'rectangular',
                            width: '100%',
                            logo_alignment: 'left',
                        }
                    );
                }

                initialized.current = true;
            } catch (error) {
                console.error('Failed to initialize Google Sign-In:', error);
            }
        };

        initializeGoogle();

        return () => {
            // Cleanup if needed
        };
    }, [onCredentialResponse]);

    return (
        <div className="google-sign-in-container">
            <div ref={buttonRef} className="google-sign-in-btn"></div>
            <style>{`
                .google-sign-in-container {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                }
                .google-sign-in-btn {
                    width: 100%;
                    display: flex;
                    justify-content: center;
                }
                .google-sign-in-btn > div {
                    width: 100% !important;
                }
            `}</style>
        </div>
    );
};

export default GoogleSignInBtn;
