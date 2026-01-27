import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, ShoppingCart, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTranslation } from 'react-i18next';

const BottomNav = () => {
  const { getCartCount } = useCart();
  const count = getCartCount();

  const { t } = useTranslation();

  const navItems = [
    { to: '/', icon: Home, label: t('nav.home') },
    { to: '/search', icon: Search, label: t('nav.search') },
    { to: '/cart', icon: ShoppingCart, label: t('nav.cart') },
    { to: '/profile', icon: User, label: t('nav.profile') },
  ];

  return (
    <nav className="bottom-nav">
      <div className="nav-container">
        {navItems.map(({ to, icon: Icon, label }) => ( // eslint-disable-line no-unused-vars
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <div className="icon-wrapper">
              <Icon size={24} />
              {label === 'Cart' && count > 0 && (
                <span className="badge">{count}</span>
              )}
            </div>
            <span className="label">{label}</span>
          </NavLink>
        ))}
      </div>
      <style>{`
        .bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          background-color: var(--surface-color);
          border-top: 1px solid var(--border-color);
          padding-bottom: env(safe-area-inset-bottom);
          z-index: 1000;
          height: var(--nav-height);
        }
        .nav-container {
          display: flex;
          justify-content: space-around;
          align-items: center;
          height: 100%;
          max-width: 600px;
          margin: 0 auto;
        }
        .nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          color: var(--text-secondary);
          font-size: 0.75rem;
          padding: 4px;
          transition: color 0.2s;
        }
        .nav-item.active {
          color: var(--primary-green);
        }
        .icon-wrapper {
          position: relative;
          margin-bottom: 2px;
        }
        .badge {
          position: absolute;
          top: -4px;
          right: -8px;
          background: var(--accent-color);
          color: #000;
          font-size: 10px;
          font-weight: bold;
          padding: 2px 5px;
          border-radius: 99px;
          min-width: 16px;
          text-align: center;
        }
      `}</style>
    </nav>
  );
};

export default BottomNav;
