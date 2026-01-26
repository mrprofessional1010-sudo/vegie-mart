import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useTranslation } from 'react-i18next';
import ProductCard from '../components/ProductCard';
import { Search as SearchIcon } from 'lucide-react';

const Search = () => {
  const { t } = useTranslation();
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(initialCategory);

  useEffect(() => {
    setActiveCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const filteredProducts = products.filter(product => {
    if (!query) return false;
    const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    return matchesQuery && matchesCategory;
  });

  const handleCategoryClick = (catId) => {
    setActiveCategory(catId);
    setSearchParams({ category: catId });
  };

  return (
    <div className="search-page pb-20">
      <div className="search-header">
        <div className="search-input-wrapper">
          <SearchIcon size={20} className="search-icon" />
          <input
            type="text"
            placeholder={t('home.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
      </div>



      <div className="container mt-4">
        {query.length > 0 ? (
          filteredProducts.length > 0 ? (
            <div className="product-grid">
              {filteredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <p>No products found matching "{query}"</p>
            </div>
          )
        ) : (
          <div className="search-placeholder text-center mt-4">
            <p style={{ color: 'var(--text-secondary)' }}>{t('home.typeToSearch')}</p>
          </div>
        )}
      </div>

      <style>{`
        .search-header {
          padding: 20px;
          background: var(--surface-color);
          position: sticky;
          top: 0;
          z-index: 50;
          box-shadow: var(--shadow-sm);
        }
        .search-input-wrapper {
          position: relative;
          background: var(--bg-color);
          border-radius: var(--radius-full); /* More rounded like reference */
          overflow: hidden;
          max-width: 600px;
          margin: 0 auto;
          border: 1px solid var(--border-color);
        }
        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
        }
        .search-input-wrapper input {
          width: 100%;
          padding: 14px 14px 14px 48px;
          border: none;
          background: transparent;
          font-size: 1rem;
          color: var(--text-main);
          outline: none;
        }

        .mt-4 { margin-top: 24px; }
        .no-results {
          text-align: center;
          color: var(--text-secondary);
          margin-top: 40px;
        }
        .pb-20 { padding-bottom: 80px; }
        
        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); /* Slightly larger items */
          gap: 16px;
        }
        @media (max-width: 480px) {
            .product-grid {
                grid-template-columns: 1fr 1fr; /* Force 2 columns on mobile */
            }
        }
      `}</style>
    </div>
  );
};

export default Search;
