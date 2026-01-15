import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { ArrowLeft, Plus, Minus } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, updateQuantity, cartItems } = useCart();
  const { products } = useProducts();

  const product = products.find(p => p.id === parseInt(id));

  const cartItem = cartItems && product ? cartItems.find(item => item.id === product.id) : null;
  const currentQty = cartItem ? cartItem.quantity : 0;

  if (!product) return <div>Product not found</div>;

  return (
    <div className="product-details-page pb-20">
      <button className="back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={24} />
      </button>

      <div className="detail-image">
        <img src={product.image} alt={product.name} />
      </div>

      <div className="detail-content container">
        <div className="header-info">
          <div>
            <h1>{product.name}</h1>
            <p className="category-tag">{product.category}</p>
          </div>
          <div className="price-tag">
            ₹{product.price}
            <span> / {product.unit}</span>
          </div>
        </div>

        <div className="description">
          <h3>Description</h3>
          <p>{product.description}</p>
        </div>

        <div className="nutrition card">
          <h3>Nutrition Info (Per 100g)</h3>
          <div className="nutri-grid">
            <div className="nutri-item"><span>Cal</span> <strong>23</strong></div>
            <div className="nutri-item"><span>Prot</span> <strong>2.9g</strong></div>
            <div className="nutri-item"><span>Carb</span> <strong>3.6g</strong></div>
            <div className="nutri-item"><span>Fat</span> <strong>0.4g</strong></div>
          </div>
        </div>
      </div>

      <div className="bottom-action">
        {currentQty > 0 ? (
          <div className="qt-bar btn btn-primary">
            <button onClick={() => updateQuantity(product.id, -1)} className="qt-btn"><Minus size={20} /></button>
            <span className="qt-val">{currentQty} in Cart</span>
            <button onClick={() => updateQuantity(product.id, 1)} className="qt-btn"><Plus size={20} /></button>
          </div>
        ) : (
          <button className="btn btn-primary add-to-cart-bar" onClick={() => addToCart(product)}>
            <span>Add to Cart</span>
            <span>₹{product.price}</span>
          </button>
        )}
      </div>

      <style>{`
        .product-details-page { background: var(--bg-color); min-height: 100vh; }
        .back-btn {
          position: absolute;
          top: 16px;
          left: 16px;
          z-index: 10;
          background: rgba(255,255,255,0.8);
          padding: 8px;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .detail-image {
          width: 100%;
          height: 300px;
          overflow: hidden;
        }
        .detail-image img { width: 100%; height: 100%; object-fit: cover; }
        
        .detail-content {
          margin-top: -20px;
          background: var(--bg-color);
          border-radius: 20px 20px 0 0;
          position: relative;
          padding: 24px 20px 100px;
        }
        .header-info {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
        }
        .header-info h1 { font-size: 1.5rem; margin-bottom: 4px; }
        .category-tag { color: var(--text-secondary); text-transform: capitalize; }
        .price-tag { font-size: 1.5rem; font-weight: 700; color: var(--primary-green); }
        .price-tag span { font-size: 0.9rem; color: var(--text-secondary); font-weight: 400; }

        .description { margin-bottom: 24px; line-height: 1.6; color: var(--text-secondary); }
        .description h3 { color: var(--text-main); margin-bottom: 8px; font-size: 1.1rem; }

        .nutrition { padding: 16px; }
        .nutri-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 10px; text-align: center; }
        .nutri-item { display: flex; flex-direction: column; }
        .nutri-item span { font-size: 0.8rem; color: var(--text-secondary); }

        .bottom-action {
          position: fixed;
          bottom: 20px; /* Above nav if nav exists, or strictly bottom if no nav on this page */
          left: 0;
          right: 0;
          padding: 16px;
          background: linear-gradient(to top, var(--bg-color) 80%, transparent);
          z-index: 90;
        }
        .add-to-cart-bar {
          width: 100%;
          display: flex;
          justify-content: space-between;
          padding: 16px 24px;
          font-size: 1.1rem;
        }
        
        .qt-bar {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 24px;
          font-size: 1.1rem;
          background: var(--primary-green);
          border-radius: 12px;
          color: white;
        }
        .qt-btn {
          background: transparent;
          border: 2px solid rgba(255,255,255,0.3);
          width: 40px; 
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          cursor: pointer;
        }
        .qt-val { font-weight: 700; }
      `}</style>
    </div>
  );
};

export default ProductDetails;
