import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ProductCard = ({ product }) => {
  const { t } = useTranslation();
  const { addToCart, updateQuantity, cartItems } = useCart();

  const cartItem = cartItems.find(item => item.id === product.id);
  const currentQty = cartItem ? cartItem.quantity : 0;

  return (
    <div className="card product-card">
      <div className="image-container">
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <div className="card-content">
        <div className="product-info">
          <h3 className="product-title">{t(`products.${product.name}`, product.name)}</h3>
          <p className="product-category">{t(`categories.${product.category}`, product.category)}</p>
        </div>

        <div className="product-footer">
          <p className="price">₹{product.price} <span className="unit">/ {product.unit}</span></p>

          {currentQty > 0 ? (
            <div className="qty-control">
              <button
                className="qty-btn remove"
                onClick={(e) => { e.preventDefault(); updateQuantity(product.id, -1); }}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="qty-val">{currentQty}</span>
              <button
                className="qty-btn add"
                onClick={(e) => { e.preventDefault(); updateQuantity(product.id, 1); }}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          ) : (
            <button
              className="add-btn"
              onClick={(e) => { e.preventDefault(); addToCart(product); }}
              aria-label={`${t('common.add')} ${product.name} ${t('common.toCart')}`}
            >
              <Plus size={20} />
            </button>
          )}
        </div>
      </div>

      <style>{`
        .product-card {
          display: flex;
          flex-direction: column;
          height: 100%;
          transition: transform 0.2s;
        }
        .image-container {
          width: 100%;
          aspect-ratio: 1;
          display: block;
          overflow: hidden;
        }
        .image-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        .product-card:hover .image-container img {
          transform: scale(1.05);
        }
        .card-content {
          padding: 12px;
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .product-title {
          font-size: 1rem;
          font-weight: 600;
          color: var(--text-main);
          margin-bottom: 4px;
        }
        .product-category {
          font-size: 0.8rem;
          color: var(--text-secondary);
          text-transform: capitalize;
        }
        .product-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 12px;
          height: 32px; /* Fixed height for alignment */
        }
        .price {
          font-weight: 700;
          color: var(--primary-green);
          font-size: 1.1rem;
        }
        .unit {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 400;
        }
        .add-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--primary-green);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background 0.2s;
          border: none;
          cursor: pointer;
        }
        .add-btn:active {
          transform: scale(0.9);
          background: var(--primary-dark);
        }
        
        .qty-control {
          display: flex;
          align-items: center;
          background: var(--primary-green);
          border-radius: 20px;
          padding: 2px;
          height: 32px;
        }
        .qty-btn {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: transparent;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          cursor: pointer;
        }
        .qty-btn:active { background: rgba(0,0,0,0.1); }
        .qty-val {
          color: white;
          font-weight: 600;
          font-size: 0.9rem;
          min-width: 20px;
          text-align: center;
          padding: 0 4px;
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
