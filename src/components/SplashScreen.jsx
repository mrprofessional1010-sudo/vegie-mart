import React, { useEffect, useState } from 'react';

const SplashScreen = ({ onFinish }) => {
    const [fading, setFading] = useState(false);

    useEffect(() => {
        // Start fade out after 2 seconds
        const timer = setTimeout(() => {
            setFading(true);
            // Remove component after animation
            setTimeout(onFinish, 500);
        }, 2000);

        return () => clearTimeout(timer);
    }, [onFinish]);

    return (
        <div className={`splash-screen ${fading ? 'fade-out' : ''}`}>
            <div className="splash-content">
                <div className="logo-pulse">🌿</div>
                <h1>VegieMart</h1>
                <div className="loader"></div>
            </div>
            <style>{`
        .splash-screen {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background: #4CAF50; /* Primary Green */
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          transition: opacity 0.5s ease;
        }
        .splash-screen.fade-out {
          opacity: 0;
          pointer-events: none;
        }
        .splash-content {
          text-align: center;
          color: white;
        }
        .logo-pulse {
          font-size: 5rem;
          margin-bottom: 16px;
          animation: pulse 1.5s infinite ease-in-out;
        }
        h1 {
            font-size: 2.5rem;
            margin-bottom: 24px;
            font-weight: 700;
        }
        .loader {
          width: 40px;
          height: 40px;
          border: 4px solid rgba(255,255,255,0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: spin 1s ease-in-out infinite;
          margin: 0 auto;
        }

        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
        </div>
    );
};

export default SplashScreen;
