import React from 'react';
import { Link } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const OrderSuccess = () => {
    const { t } = useTranslation();
    return (
        <div className="success-page flex-center">
            <div className="success-card card fade-in text-center">
                <div className="icon-circle">
                    <Check size={48} strokeWidth={3} />
                </div>
                <h2>{t('orderSuccess.title')}</h2>
                <p>{t('orderSuccess.message')}</p>
                <div className="divider"></div>
                <Link to="/" className="btn btn-primary w-100 flex-center gap-2">
                    <ShoppingBag size={20} /> {t('cart.startShopping')}
                </Link>
            </div>

            <style>{`
        .success-page { min-height: 80vh; padding: 20px; flex-direction: column; }
        .success-card { padding: 40px 30px; width: 100%; max-width: 350px; }
        
        .icon-circle {
            width: 80px; height: 80px; 
            background: #e8f5e9; color: var(--primary-green);
            border-radius: 50%; display: flex; align-items: center; justify-content: center;
            margin: 0 auto 24px auto;
            animation: popIn 0.5s cubic-bezier(0.68, -0.55, 0.27, 1.55);
        }
        
        h2 { color: var(--text-main); margin-bottom: 8px; font-weight: 700; }
        p { color: var(--text-secondary); margin-bottom: 24px; }
        
        @keyframes popIn {
            0% { transform: scale(0); opacity: 0; }
            80% { transform: scale(1.1); opacity: 1; }
            100% { transform: scale(1); }
        }
        
        .divider { height: 1px; background: var(--border-color); margin: 24px 0; }
        .gap-2 { gap: 8px; }
      `}</style>
        </div>
    );
};

export default OrderSuccess;
