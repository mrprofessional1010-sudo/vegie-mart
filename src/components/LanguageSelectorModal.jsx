import React from 'react';
import { X, Check, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' }
];

const LanguageSelectorModal = ({ onClose }) => {
    const { t, i18n } = useTranslation();

    const handleLanguageChange = (langCode) => {
        i18n.changeLanguage(langCode);
        onClose();
    };

    return (
        <div className="modal-overlay fade-in">
            <div className="modal-content card slide-up">
                <div className="flex justify-between items-center mb-4 sticky-header">
                    <div className="flex items-center gap-2">
                        <Globe size={20} className="text-secondary" />
                        <h3 className="section-header m-0">{t('settings.language')}</h3>
                    </div>
                    <button onClick={onClose} className="text-secondary p-0 bg-transparent border-0">
                        <X size={24} />
                    </button>
                </div>

                <div className="language-list">
                    {languages.map((lang) => (
                        <div
                            key={lang.code}
                            className={`language-option ${i18n.language === lang.code ? 'selected' : ''}`}
                            onClick={() => handleLanguageChange(lang.code)}
                        >
                            <div className="flex flex-col">
                                <span className="lang-name">{lang.name}</span>
                                <span className="lang-native">{lang.nativeName}</span>
                            </div>
                            {i18n.language === lang.code && <Check size={20} className="check-icon" />}
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
        .language-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .language-option {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border-radius: 12px;
          border: 1px solid var(--border-color);
          cursor: pointer;
          transition: all 0.2s;
          background: var(--bg-color);
        }
        .language-option:hover {
          background: var(--surface-color);
          border-color: var(--primary-green);
        }
        .language-option.selected {
          border-color: var(--primary-green);
          background: #e8f5e9;
        }
        .lang-name {
          font-weight: 600;
          color: var(--text-main);
          font-size: 1rem;
        }
        .lang-native {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
        .check-icon {
          color: var(--primary-green);
        }
        /* Reuse modal styles from Profile context if possible, but defining animation here just in case */
        .slide-up {
           animation: slideUpFade 0.3s ease-out;
        }
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
        </div>
    );
};

export default LanguageSelectorModal;
