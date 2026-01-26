import React from 'react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Home = () => {
  const { t } = useTranslation();
  const { products } = useProducts();
  return (
    <div className="home-page pb-20">
      {/* Header / Search Placeholder */}
      <header className="home-header">
        <h1 className="brand-title">VegieMart 🌿</h1>
        <Link to="/search" className="search-bar-placeholder">
          <span>{t('home.searchPlaceholder')}</span>
        </Link>
      </header>

      {/* Banner */}
      <div className="banner">
        <div className="banner-content">
          <h2>Fresh & Organic</h2>
          <p>Delivered to your doorstep</p>
          <button className="btn btn-primary">Shop Now</button>
        </div>
      </div>

      <div className="container">
        {/* Categories */}


        {/* Featured Products */}
        <section className="section">
          <div className="section-header">
            <h3>Popular Now</h3>
          </div>
          <div className="product-grid">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>

      <style>{`
        .home-header {
          padding: 16px;
          background: var(--surface-color);
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: var(--shadow-sm);
        }
        .brand-title {
          color: var(--primary-green);
          font-size: 1.5rem;
          margin-bottom: 12px;
        }
        .search-bar-placeholder {
          display: block;
          background: var(--bg-color);
          padding: 10px 16px;
          border-radius: var(--radius-full);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }
        
        .banner {
          margin: 16px;
          background: linear-gradient(135deg, #a8e063 0%, #56ab2f 100%);
          border-radius: var(--radius-lg);
          padding: 30px 20px;
          color: white;
          box-shadow: var(--shadow-md);
        }
        .banner h2 { font-size: 1.8rem; margin-bottom: 5px; }
        .banner p { margin-bottom: 15px; opacity: 0.9; }

        .section { margin-top: 24px; }
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .see-all { color: var(--primary-green); font-size: 0.9rem; }

        .category-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
        }
        .category-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          font-size: 0.8rem;
          color: var(--text-main);
        }
        .cat-icon-placeholder {
          width: 50px;
          height: 50px;
          background: var(--surface-color);
          border-radius: 50%; /* Circle */
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 5px;
          box-shadow: var(--shadow-sm);
          font-size: 10px; 
          color: var(--primary-green);
        }

        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 16px;
        }
        .pb-20 { padding-bottom: 80px; }
      `}</style>
    </div>
  );
};

export default Home;
