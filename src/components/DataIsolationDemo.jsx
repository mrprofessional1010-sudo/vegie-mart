import React, { useState } from 'react';
import { useCart, useOrders, useAddresses, useProfile } from '../hooks/useDataIsolation';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Package, MapPin, User, Shield, AlertCircle } from 'lucide-react';

const DataIsolationDemo = () => {
    const { user, isAuthenticated } = useAuth();
    const { cart, cartTotals, addToCart, removeCartItem, loading: cartLoading } = useCart();
    const { orders, loadOrders, loading: ordersLoading } = useOrders();
    const { addresses, addAddress, loading: addressLoading } = useAddresses();
    const { profile, updateProfile, loading: profileLoading } = useProfile();
    
    const [activeTab, setActiveTab] = useState('cart');
    const [newAddress, setNewAddress] = useState({
        name: '',
        phone: '',
        street: '',
        city: '',
        state: '',
        pincode: ''
    });

    if (!isAuthenticated) {
        return (
            <div className="isolation-demo">
                <div className="not-authenticated">
                    <Shield size={48} />
                    <h3>Authentication Required</h3>
                    <p>Please log in to see your isolated data</p>
                </div>
            </div>
        );
    }

    const handleAddToCart = async () => {
        try {
            await addToCart({
                productId: `product_${Date.now()}`,
                name: 'Sample Product',
                price: 29.99,
                quantity: 1,
                unit: 'kg',
                image: '/sample-product.jpg'
            });
        } catch (error) {
            alert('Failed to add to cart: ' + error.message);
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            await addAddress(newAddress);
            setNewAddress({
                name: '',
                phone: '',
                street: '',
                city: '',
                state: '',
                pincode: ''
            });
            alert('Address added successfully!');
        } catch (error) {
            alert('Failed to add address: ' + error.message);
        }
    };

    const tabs = [
        { id: 'cart', label: 'Cart', icon: ShoppingCart },
        { id: 'orders', label: 'Orders', icon: Package },
        { id: 'addresses', label: 'Addresses', icon: MapPin },
        { id: 'profile', label: 'Profile', icon: User }
    ];

    return (
        <div className="isolation-demo">
            <div className="demo-header">
                <Shield size={24} />
                <h2>Data Isolation Demo</h2>
                <p>All data shown below is isolated to user: <strong>{user.email}</strong></p>
            </div>

            <div className="demo-tabs">
                {tabs.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <Icon size={16} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            <div className="demo-content">
                {activeTab === 'cart' && (
                    <div className="cart-demo">
                        <div className="section-header">
                            <h3>Your Cart (Isolated)</h3>
                            <button onClick={handleAddToCart} disabled={cartLoading}>
                                Add Sample Item
                            </button>
                        </div>
                        
                        {cartLoading ? (
                            <p>Loading cart...</p>
                        ) : cart.length === 0 ? (
                            <p>Your cart is empty</p>
                        ) : (
                            <div>
                                {cart.map(item => (
                                    <div key={item.id} className="cart-item">
                                        <span>{item.name}</span>
                                        <span>Qty: {item.quantity}</span>
                                        <span>${item.price}</span>
                                        <button onClick={() => removeCartItem(item.id)}>
                                            Remove
                                        </button>
                                    </div>
                                ))}
                                <div className="cart-totals">
                                    <p>Items: {cartTotals.items}</p>
                                    <p>Total Quantity: {cartTotals.quantity}</p>
                                    <p>Subtotal: ${cartTotals.subtotal.toFixed(2)}</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="orders-demo">
                        <div className="section-header">
                            <h3>Your Orders (Isolated)</h3>
                            <button onClick={() => loadOrders()} disabled={ordersLoading}>
                                Refresh Orders
                            </button>
                        </div>
                        
                        {ordersLoading ? (
                            <p>Loading orders...</p>
                        ) : orders.length === 0 ? (
                            <p>No orders found</p>
                        ) : (
                            <div>
                                {orders.map(order => (
                                    <div key={order._id} className="order-item">
                                        <span>Order #{order.orderNumber}</span>
                                        <span>Status: {order.status}</span>
                                        <span>Total: ${order.total}</span>
                                        <span>Items: {order.items.length}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'addresses' && (
                    <div className="addresses-demo">
                        <div className="section-header">
                            <h3>Your Addresses (Isolated)</h3>
                        </div>
                        
                        {addressLoading ? (
                            <p>Loading addresses...</p>
                        ) : (
                            <div>
                                {addresses.map(address => (
                                    <div key={address.id} className="address-item">
                                        <strong>{address.name}</strong>
                                        <p>{address.street}, {address.city}</p>
                                        <p>{address.state} - {address.pincode}</p>
                                        <p>Phone: {address.phone}</p>
                                        {address.isDefault && <span className="default-badge">Default</span>}
                                    </div>
                                ))}
                                
                                <form onSubmit={handleAddAddress} className="add-address-form">
                                    <h4>Add New Address</h4>
                                    <input
                                        type="text"
                                        placeholder="Name"
                                        value={newAddress.name}
                                        onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                                        required
                                    />
                                    <input
                                        type="tel"
                                        placeholder="Phone"
                                        value={newAddress.phone}
                                        onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="Street Address"
                                        value={newAddress.street}
                                        onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="City"
                                        value={newAddress.city}
                                        onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="State"
                                        value={newAddress.state}
                                        onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="Pincode"
                                        value={newAddress.pincode}
                                        onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                                        required
                                    />
                                    <button type="submit" disabled={addressLoading}>
                                        Add Address
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div className="profile-demo">
                        <h3>Your Profile (Isolated)</h3>
                        {profileLoading ? (
                            <p>Loading profile...</p>
                        ) : (
                            <div className="profile-info">
                                <p><strong>Name:</strong> {profile.name}</p>
                                <p><strong>Email:</strong> {profile.email}</p>
                                <p><strong>Role:</strong> {profile.role}</p>
                                <p><strong>Phone:</strong> {profile.phone || 'Not set'}</p>
                                <p><strong>Auth Provider:</strong> {profile.authProvider}</p>
                                <p><strong>Verified:</strong> {profile.isVerified ? 'Yes' : 'No'}</p>
                                {profile.picture && (
                                    <img src={profile.picture} alt="Profile" className="profile-picture" />
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="isolation-info">
                <AlertCircle size={16} />
                <p>
                    <strong>Data Isolation:</strong> All data shown above is automatically filtered 
                    to only show information belonging to the currently authenticated user. 
                    Other users cannot see or access this data.
                </p>
            </div>

            <style>{`
                .isolation-demo {
                    max-width: 800px;
                    margin: 20px auto;
                    padding: 20px;
                    border: 1px solid #ddd;
                    border-radius: 8px;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }

                .demo-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 20px;
                    padding-bottom: 15px;
                    border-bottom: 2px solid #4CAF50;
                }

                .demo-header h2 {
                    margin: 0;
                    color: #2e7d32;
                }

                .demo-tabs {
                    display: flex;
                    gap: 8px;
                    margin-bottom: 20px;
                    border-bottom: 1px solid #eee;
                }

                .tab {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 10px 16px;
                    border: none;
                    background: none;
                    cursor: pointer;
                    border-bottom: 2px solid transparent;
                    transition: all 0.2s;
                }

                .tab:hover {
                    background: #f5f5f5;
                }

                .tab.active {
                    border-bottom-color: #4CAF50;
                    color: #2e7d32;
                    font-weight: 600;
                }

                .section-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 15px;
                }

                .section-header button {
                    padding: 8px 16px;
                    background: #4CAF50;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                }

                .section-header button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .cart-item, .order-item, .address-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 12px;
                    margin-bottom: 8px;
                    background: #f9f9f9;
                    border-radius: 4px;
                    border-left: 3px solid #4CAF50;
                }

                .address-item {
                    flex-direction: column;
                    align-items: flex-start;
                }

                .cart-totals {
                    margin-top: 15px;
                    padding: 15px;
                    background: #e8f5e9;
                    border-radius: 4px;
                }

                .default-badge {
                    background: #4CAF50;
                    color: white;
                    padding: 2px 8px;
                    border-radius: 12px;
                    font-size: 0.75rem;
                    margin-top: 5px;
                }

                .add-address-form {
                    margin-top: 20px;
                    padding: 20px;
                    background: #f5f5f5;
                    border-radius: 8px;
                }

                .add-address-form h4 {
                    margin-top: 0;
                    margin-bottom: 15px;
                }

                .add-address-form input {
                    width: 100%;
                    padding: 10px;
                    margin-bottom: 10px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    box-sizing: border-box;
                }

                .add-address-form button {
                    padding: 12px 24px;
                    background: #4CAF50;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                }

                .profile-info {
                    background: #f9f9f9;
                    padding: 20px;
                    border-radius: 8px;
                }

                .profile-picture {
                    width: 60px;
                    height: 60px;
                    border-radius: 50%;
                    margin-top: 10px;
                }

                .isolation-info {
                    display: flex;
                    align-items: flex-start;
                    gap: 10px;
                    margin-top: 20px;
                    padding: 15px;
                    background: #fff3cd;
                    border: 1px solid #ffeaa7;
                    border-radius: 4px;
                    color: #856404;
                }

                .not-authenticated {
                    text-align: center;
                    padding: 40px;
                    color: #666;
                }

                .not-authenticated svg {
                    color: #ccc;
                    margin-bottom: 15px;
                }
            `}</style>
        </div>
    );
};

export default DataIsolationDemo;