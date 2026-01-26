import React from 'react';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Cart = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useCart();
    const [paymentMethod, setPaymentMethod] = React.useState('cod');
    const deliveryCharge = 20; // Fixed for now
    const subtotal = getCartTotal();
    const total = subtotal > 0 ? subtotal + deliveryCharge : 0;

    if (cartItems.length === 0) {
        return (
            <div className="empty-cart flex-center">
                <div className="text-center">
                    <h2>{t('cart.empty')} 🛒</h2>
                    <p>{t('cart.emptySub')}</p>
                    <Link to="/" className="btn btn-primary mt-4">{t('cart.startShopping')}</Link>
                </div>
                <style>{`
          .empty-cart { min-height: 80vh; flex-direction: column; padding: 20px; text-align: center; }
          .mt-4 { margin-top: 16px; display: inline-block; }
          .text-center h2 { margin-bottom: 8px; color: var(--text-main); }
          .text-center p { color: var(--text-secondary); }
        `}</style>
            </div>
        );
    }

    return (
        <div className="cart-page container">
            <h2 className="page-title">{t('cart.title')}</h2>

            <div className="cart-list">
                {cartItems.map(item => (
                    <div key={item.id} className="cart-item">
                        <div className="item-img">
                            <img src={item.image} alt={item.name} />
                        </div>
                        <div className="item-details">
                            <h4>{t(`products.${item.name}`, item.name)}</h4>
                            <p className="price">₹{item.price} / {item.unit}</p>
                        </div>
                        <div className="item-controls">
                            <button onClick={() => updateQuantity(item.id, -1)} className="qty-btn"><Minus size={16} /></button>
                            <span className="qty">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.id, 1)} className="qty-btn"><Plus size={16} /></button>
                        </div>
                        <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                            <Trash2 size={20} />
                        </button>
                    </div>
                ))}
            </div>

            <div className="cart-summary card">
                <h3>Bill Details</h3>
                <div className="bill-row">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                </div>
                <div className="bill-row">
                    <span>Delivery</span>
                    <span>₹{deliveryCharge}</span>
                </div>
                <div className="payment-options mt-4">
                    <h3>Payment Method</h3>

                    <div className="payment-method mb-2">
                        <label className={`radio-label ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                            <input
                                type="radio"
                                name="payment"
                                value="cod"
                                checked={paymentMethod === 'cod'}
                                onChange={() => setPaymentMethod('cod')}
                            />
                            <span className="radio-custom"></span>
                            <span className="label-text">Cash on Delivery</span>
                        </label>
                    </div>

                    <div className="payment-method">
                        <label className={`radio-label ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                            <input
                                type="radio"
                                name="payment"
                                value="upi"
                                checked={paymentMethod === 'upi'}
                                onChange={() => setPaymentMethod('upi')}
                            />
                            <span className="radio-custom"></span>
                            <span className="label-text">Online / UPI Payment</span>
                        </label>
                    </div>

                    {paymentMethod === 'upi' && (
                        <div className="upi-qr-section fade-in">
                            <p className="text-sm text-secondary mb-2">Scan QR to Pay</p>
                            <img src="/upi-qr.png" alt="Scan to Pay" className="qr-code-img" />
                            <p className="text-xs text-center mt-2">UPI ID: s6221787@okaxis</p>

                            <div className="transaction-input-group mt-3 w-100">
                                <label className="text-sm text-secondary mb-1 block">Transaction ID / UTR:</label>
                                <input
                                    type="text"
                                    placeholder="Enter 12-digit UPI Ref ID"
                                    className="input-field"
                                />
                            </div>
                        </div>
                    )}
                </div>

                <div className="divider"></div>
                <div className="bill-row total">
                    <span>{t('cart.total')}</span>
                    <span>₹{total}</span>
                </div>
                <button
                    className="btn btn-primary checkout-btn"
                    onClick={() => {
                        // In a real app, you would validate transaction ID here if UPI
                        // clearCart(); // Optional: clear cart
                        navigate('/order-success');
                    }}
                >
                    {paymentMethod === 'cod' ? t('cart.checkout') : t('cart.toPay')}
                </button>
            </div>

            <style>{`
        .cart-page { padding-top: 20px; padding-bottom: 100px; }
        .page-title { margin-bottom: 20px; }
        
        .cart-item {
          display: flex;
          align-items: center;
          background: var(--surface-color);
          padding: 12px;
          margin-bottom: 12px;
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-sm);
        }
        .item-img {
          width: 60px;
          height: 60px;
          border-radius: var(--radius-sm);
          overflow: hidden;
          margin-right: 12px;
        }
        .item-img img { width: 100%; height: 100%; object-fit: cover; }
        .item-details { flex: 1; }
        .item-details h4 { font-size: 0.95rem; margin-bottom: 4px; }
        .item-details .price { color: var(--primary-green); font-weight: 600; font-size: 0.9rem; }
        
        .item-controls {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .qty-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px; /* Soft square */
          background: var(--surface-color);
          border: 1px solid var(--border-color);
          color: var(--text-main);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .qty-btn:hover {
            background: var(--primary-green);
            color: white;
            border-color: var(--primary-green);
        }
        .qty { font-weight: 600; padding: 0 8px; font-size: 0.9rem; min-width: 24px; text-align: center; }
        
        .remove-btn { color: #f44336; padding: 8px; background: transparent; }

        .cart-summary {
          margin-top: 24px;
          padding: 16px;
        }
        .cart-summary h3 { font-size: 1.1rem; margin-bottom: 16px; }
        .bill-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          color: var(--text-secondary);
        }
        .bill-row.total {
          color: var(--text-main);
          font-weight: 700;
          font-size: 1.2rem;
          margin-top: 12px;
        }
        .divider { height: 1px; background: var(--border-color); margin: 12px 0; }
        .checkout-btn { width: 100%; margin-top: 16px; padding: 12px; }
        
        .payment-options { margin-top: 24px; }
        .payment-options h3 { font-size: 1rem; margin-bottom: 12px; }
        
        .payment-method { margin-bottom: 12px; }
        .radio-label {
            display: flex; align-items: center; cursor: pointer;
            padding: 12px; border: 1px solid var(--border-color);
            border-radius: 12px; transition: all 0.2s;
        }
        .radio-label.selected { border-color: var(--primary-green); background: rgba(37, 160, 69, 0.05); }
        .radio-label input { display: none; }
        
        .radio-custom {
            width: 20px; height: 20px; border: 2px solid #ccc; border-radius: 50%;
            margin-right: 12px; position: relative;
        }
        .radio-label.selected .radio-custom { border-color: var(--primary-green); }
        .radio-label.selected .radio-custom::after {
            content:''; position: absolute; left: 3px; top: 3px; width: 10px; height: 10px;
            background: var(--primary-green); border-radius: 50%;
        }
        .label-text { font-weight: 500; }
        
        .upi-qr-section {
            background: var(--bg-color); padding: 20px; border-radius: 12px;
            display: flex; flex-direction: column; align-items: center; margin-top: 12px;
            border: 1px dashed var(--border-color);
        }
        .qr-code-img { width: 220px; height: auto; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
        .text-xs { font-size: 0.9rem; color: var(--text-main); font-weight: 600; }
        
        .w-100 { width: 100%; }
        .block { display: block; }
        .mb-1 { margin-bottom: 4px; }
        .mt-3 { margin-top: 12px; }
        
        .input-field {
            width: 100%; padding: 12px;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            background: var(--surface-color);
            color: var(--text-main);
            font-size: 0.95rem;
        }
      `}</style>
        </div>
    );
};

export default Cart;
