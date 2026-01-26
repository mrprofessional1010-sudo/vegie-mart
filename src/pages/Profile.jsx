import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductContext';
import { User, Moon, Sun, LogOut, Plus, Upload, X, Box, Leaf, MapPin, Package, Trash2, Languages } from 'lucide-react';
import OrdersModal from '../components/OrdersModal';
import LanguageSelectorModal from '../components/LanguageSelectorModal';
import { useTranslation } from 'react-i18next';

const SellerForm = ({ onClose }) => {
    const { t } = useTranslation();
    const { addProduct } = useProducts();
    const [formData, setFormData] = useState({ name: '', price: '', category: 'Vegetables', quantity: '', description: '' });
    const [imagePreview, setImagePreview] = useState(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.price) return;

        addProduct({
            name: formData.name,
            price: Number(formData.price),
            unit: 'kg',
            quantity: formData.quantity,
            category: formData.category,
            description: formData.description,
            image: imagePreview || 'https://images.unsplash.com/photo-1595855709915-d7b21f35b242?auto=format&fit=crop&w=300&q=80'
        });

        alert(t('profile.listingPublished'));
        setFormData({ name: '', price: '', category: 'Vegetables', quantity: '', description: '' });
        setImagePreview(null);
        if (onClose) onClose();
    };

    return (
        <form onSubmit={handleSubmit} className="seller-form fade-in">
            <div className="flex justify-between items-center mb-3">
                <h4 className="section-title m-0">{t('profile.yourListing')} 📝</h4>
                {onClose && <button type="button" onClick={onClose} className="text-secondary"><X size={20} /></button>}
            </div>

            <div className="form-group">
                <input
                    type="text" placeholder={t('profile.productName')}
                    value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                />
            </div>

            <div className="form-group">
                <input
                    type="number" placeholder={t('profile.price')}
                    value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })}
                    required
                />
            </div>

            <div className="flex gap-2">
                <div className="form-group flex-1">
                    <select
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                    >
                        <option value="Vegetables">{t('profile.vegetables')}</option>
                        <option value="Fruits">{t('profile.fruits')}</option>
                    </select>
                </div>
                <div className="form-group flex-1">
                    <input
                        type="number" placeholder={t('profile.quantity')}
                        value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                        required
                    />
                </div>
            </div>

            <div className="form-group">
                <textarea
                    placeholder={t('profile.description')}
                    rows="2"
                    value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                ></textarea>
            </div>

            <label className="file-upload-label">
                <input type="file" accept="image/*" hidden onChange={handleImageChange} />
                <div className="flex-center gap-2">
                    <Upload size={16} /> {imagePreview ? t('profile.changeImage') : t('profile.uploadImage')}
                </div>
            </label>
            {imagePreview && (
                <div className="mb-2">
                    <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '8px' }} />
                </div>
            )}

            <button className="btn btn-primary w-100 flex-center gap-2">
                <Plus size={18} /> {t('profile.addProduct')}
            </button>
        </form>
    );
};

const Profile = () => {
    const { t } = useTranslation();
    const { isDarkMode, toggleTheme } = useTheme();
    const { user, logout, updateUser } = useAuth();
    const { products, deleteProduct } = useProducts();
    const [showForm, setShowForm] = useState(false);
    const [showAddressForm, setShowAddressForm] = useState(false);
    const [showLanguageModal, setShowLanguageModal] = useState(false);
    const [showOrders, setShowOrders] = useState(false);
    const [ordersMode, setOrdersMode] = useState('buying'); // 'buying' or 'selling'

    // Filter user added products
    const myProducts = products.filter(p => p.id > 10000);

    return (
        <div className="profile-page container pb-20">
            {/* Header / User Card */}
            <div className="user-card-header">
                <div className="uc-info">
                    <h2>{user?.name || 'User'} <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>({user?.role === 'seller' ? t('profile.seller') : t('profile.buyer')})</span></h2>
                    <p>{user?.phone}</p>
                    {user?.email && <p className="email">{user?.email}</p>}
                </div>
                <div className="uc-badge">
                    <User size={24} color="white" />
                </div>
            </div>

            {/* Seller Dashboard - Only for Sellers */}
            {user?.role === 'seller' && (
                <>
                    {/* Dashboard Stats */}
                    <div className="dashboard-grid">
                        <div className="dash-card">
                            <div className="dc-icon icon-box"><Box size={24} /></div>
                            <div className="dc-val">{myProducts.length}</div>
                            <div className="dc-label">{t('profile.totalListings')}</div>
                        </div>
                        <div className="dash-card">
                            <div className="dc-icon icon-leaf"><Leaf size={24} /></div>
                            <div className="dc-val">{myProducts.length}</div>
                            <div className="dc-label">{t('profile.activeListings')}</div>
                        </div>
                        <div className="dash-card" onClick={() => { setOrdersMode('selling'); setShowOrders(true); }}>
                            <div className="dc-icon icon-time"><Package size={24} /></div>
                            <div className="dc-val">2</div>
                            <div className="dc-label">{t('profile.newOrders')}</div>
                        </div>
                    </div>

                    {/* Add Button */}
                    {!showForm && (
                        <button className="add-listing-btn" onClick={() => setShowForm(true)}>
                            <Plus size={20} /> {t('profile.addNewListing')}
                        </button>
                    )}

                    {/* Form Section */}
                    {showForm && (
                        <div className="seller-section card mt-4 mb-4">
                            <SellerForm onClose={() => setShowForm(false)} />
                        </div>
                    )}

                    {/* Listings Section */}
                    <div className="my-listings-section">
                        <h3 className="section-header">{t('profile.myListings')}</h3>
                        {myProducts.length > 0 ? (
                            <div className="listings-grid">
                                {myProducts.map((item, index) => (
                                    <div
                                        key={item.id}
                                        className="listing-item-card fade-in"
                                        style={{ animationDelay: `${index * 0.1}s` }}
                                    >
                                        <img src={item.image} alt={item.name} />
                                        <div className="lic-info">
                                            <h5>{item.name}</h5>
                                            <p>₹{item.price} / {item.unit}</p>
                                            <span className="qty-badge">{item.quantity}kg left</span>
                                        </div>
                                        <button
                                            className="delete-list-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (window.confirm(t('profile.deleteConfirmation'))) {
                                                    deleteProduct(item.id);
                                                }
                                            }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-listings card">
                                <div className="empty-icon-circle">
                                    <Box size={32} />
                                </div>
                                <h4>{t('profile.noListings')}</h4>
                                <p>{t('profile.startSelling')}</p>
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* Settings (Collapsed/Minimized or below) */}
            <div className="settings-section mt-6">
                <div className="setting-row" onClick={toggleTheme}>
                    <div className="flex items-center gap-3">
                        {isDarkMode ? <Moon size={18} /> : <Sun size={18} />}
                        <span>{t('settings.darkMode')}</span>
                    </div>
                    <div className={`mini-switch ${isDarkMode ? 'on' : ''}`}></div>
                </div>

                <div className="setting-row" onClick={() => setShowLanguageModal(true)}>
                    <div className="flex items-center gap-3">
                        <Languages size={18} />
                        <span>{t('settings.language')}</span>
                    </div>
                </div>

                <div className="setting-row" onClick={() => { setOrdersMode('buying'); setShowOrders(true); }}>
                    <div className="flex items-center gap-3">
                        <Package size={18} />
                        <span>{t('settings.yourOrders')}</span>
                    </div>
                </div>

                <div className="setting-row" onClick={() => setShowAddressForm(true)}>
                    <div className="flex items-center gap-3">
                        <MapPin size={18} />
                        <span>{t('settings.address')}</span>
                    </div>
                </div>

                <div className="setting-row text-red" onClick={logout}>
                    <div className="flex items-center gap-3">
                        <LogOut size={18} />
                        <span>{t('settings.logOut')}</span>
                    </div>
                </div>
            </div>

            {/* Address Modal */}
            {showAddressForm && (
                <div className="modal-overlay fade-in">
                    <div className="modal-content card" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
                        <div className="flex justify-between items-center mb-4 sticky-header">
                            <h3 className="section-header m-0">{t('profile.deliveryAddress')} 📍</h3>
                            <button onClick={() => setShowAddressForm(false)} className="text-secondary p-0 bg-transparent border-0"><X size={24} /></button>
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const formData = new FormData(e.target);
                                const newAddress = {
                                    fullName: formData.get('fullName'),
                                    mobile: formData.get('mobile'),
                                    altMobile: formData.get('altMobile'),
                                    houseNo: formData.get('houseNo'),
                                    street: formData.get('street'),
                                    area: formData.get('area'),
                                    landmark: formData.get('landmark'),
                                    city: formData.get('city'),
                                    state: formData.get('state'),
                                    zip: formData.get('zip'),
                                    country: formData.get('country'),
                                    addressType: formData.get('addressType')
                                };
                                updateUser({ address: newAddress });
                                setShowAddressForm(false);
                            }}
                            className="address-form"
                        >
                            {/* Contact Details */}
                            <h5 className="form-section-title">{t('profile.contactDetails')}</h5>
                            <div className="form-group mb-3">
                                <label className="field-label">{t('profile.fullName')}</label>
                                <input className="input-field" name="fullName" defaultValue={user?.address?.fullName} placeholder="John Doe" required />
                            </div>
                            <div className="flex gap-3 mb-3">
                                <div className="form-group flex-1">
                                    <label className="field-label">{t('profile.mobileNumber')}</label>
                                    <input className="input-field" name="mobile" type="tel" defaultValue={user?.address?.mobile} placeholder="+91 9876543210" required />
                                </div>
                                <div className="form-group flex-1">
                                    <label className="field-label">{t('profile.altMobile')}</label>
                                    <input className="input-field" name="altMobile" type="tel" defaultValue={user?.address?.altMobile} placeholder="Optional" />
                                </div>
                            </div>

                            {/* Address Details */}
                            <h5 className="form-section-title mt-2">{t('profile.addressDetails')}</h5>
                            <div className="flex gap-3 mb-3">
                                <div className="form-group flex-1">
                                    <label className="field-label">{t('profile.houseNo')}</label>
                                    <input className="input-field" name="houseNo" defaultValue={user?.address?.houseNo} placeholder="e.g. A-402" required />
                                </div>
                                <div className="form-group flex-1">
                                    <label className="field-label">{t('profile.pinCode')}</label>
                                    <input className="input-field" name="zip" type="number" defaultValue={user?.address?.zip} placeholder="e.g. 560001" required />
                                </div>
                            </div>

                            <div className="form-group mb-3">
                                <label className="field-label">{t('profile.street')}</label>
                                <input className="input-field" name="street" defaultValue={user?.address?.street} placeholder="e.g. MG Road, Indiranagar" required />
                            </div>

                            <div className="form-group mb-3">
                                <label className="field-label">{t('profile.area')}</label>
                                <input className="input-field" name="area" defaultValue={user?.address?.area} placeholder="e.g. Near Central Park" required />
                            </div>

                            <div className="form-group mb-3">
                                <label className="field-label">{t('profile.landmark')}</label>
                                <input className="input-field" name="landmark" defaultValue={user?.address?.landmark} placeholder="e.g. Behind Siva Temple" />
                            </div>

                            <div className="flex gap-3 mb-3">
                                <div className="form-group flex-1">
                                    <label className="field-label">{t('profile.city')}</label>
                                    <input className="input-field" name="city" defaultValue={user?.address?.city} placeholder="e.g. Bangalore" required />
                                </div>
                                <div className="form-group flex-1">
                                    <label className="field-label">{t('profile.state')}</label>
                                    <input className="input-field" name="state" defaultValue={user?.address?.state} placeholder="e.g. Karnataka" required />
                                </div>
                            </div>
                            <div className="form-group mb-3">
                                <label className="field-label">{t('profile.country')}</label>
                                <input className="input-field" name="country" defaultValue={user?.address?.country || 'India'} placeholder="e.g. India" required />
                            </div>

                            {/* Address Type */}
                            <h5 className="form-section-title mt-2">{t('profile.saveAs')}</h5>
                            <div className="address-type-group flex gap-3 mb-4">
                                {['Home', 'Office', 'Other'].map((type) => (
                                    <label key={type} className="address-type-option flex-1">
                                        <input
                                            type="radio"
                                            name="addressType"
                                            value={type}
                                            defaultChecked={user?.address?.addressType === type || type === 'Home'}
                                        />
                                        <span className="type-pill">{t(`profile.${type.toLowerCase()}`)}</span>
                                    </label>
                                ))}
                            </div>

                            <button type="submit" className="btn btn-primary w-100 py-3 font-bold text-lg shadow-md">{t('profile.saveAddress')}</button>
                        </form>
                    </div>
                </div>
            )}

            {/* Orders Modal */}
            {showOrders && <OrdersModal onClose={() => setShowOrders(false)} mode={ordersMode} />}

            {/* Language Modal */}
            {showLanguageModal && <LanguageSelectorModal onClose={() => setShowLanguageModal(false)} />}

            <style>{`
        .profile-page { padding-top: 20px; }
        
        /* User Header */
        .user-card-header {
            background: var(--surface-color);
            padding: 24px;
            border-radius: 16px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: var(--shadow-sm);
            margin-bottom: 24px;
        }
        .uc-info h2 { font-size: 1.5rem; margin-bottom: 4px; font-weight: 700;}
        .uc-info p { color: var(--text-secondary); font-size: 0.95rem; }
        .uc-badge {
            width: 50px; height: 50px;
            background: var(--primary-green);
            border-radius: 12px;
            display: flex; align-items: center; justify-content: center;
            box-shadow: 0 4px 10px rgba(37, 160, 69, 0.3);
        }

        /* Dashboard Stats */
        .dashboard-grid {
            display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;
        }
        .dash-card {
            background: var(--surface-color);
            padding: 24px;
            border-radius: 20px;
            text-align: center;
            box-shadow: var(--shadow-sm);
            display: flex; flex-direction: column; align-items: center;
        }
        .dc-icon {
            width: 50px; height: 50px; border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            margin-bottom: 12px;
        }
        .icon-box { background: #e0f2f1; color: #009688; }
        .icon-leaf { background: #e8f5e9; color: #4caf50; }
        .icon-time { background: #fff3e0; color: #ff9800; }
        .dc-val { font-size: 1.8rem; font-weight: 800; margin-bottom: 4px; color: var(--text-main); }
        .dc-label { font-size: 0.9rem; color: var(--text-secondary); font-weight: 500; }

        /* Add Button */
        .add-listing-btn {
            width: 100%;
            background: var(--primary-green);
            color: white;
            padding: 16px;
            border-radius: 12px;
            font-size: 1rem;
            font-weight: 700;
            display: flex; align-items: center; justify-content: center;
            gap: 10px;
            margin-bottom: 24px;
            box-shadow: 0 4px 12px rgba(37, 160, 69, 0.25);
            transition: transform 0.2s;
        }
        .add-listing-btn:active { transform: scale(0.98); }

        /* Form Styles */
        .seller-section { padding: 16px; background: var(--surface-color); border-radius: var(--radius-md); box-shadow: var(--shadow-sm); }
        .seller-form .form-group { margin-bottom: 12px; }
        .seller-form input, .seller-form textarea, .seller-form select {
            width: 100%; padding: 12px;
            border: 1px solid var(--border-color); border-radius: var(--radius-sm);
            background: var(--bg-color); color: var(--text-main); font-size: 0.95rem;
        }
        .flex-1 { flex: 1; }
        .gap-2 { gap: 8px; }
        .file-upload-label {
            display: block; padding: 12px; border: 1px dashed var(--border-color);
            text-align: center; margin-bottom: 12px; cursor: pointer; color: var(--primary-green);
            background: var(--bg-color); border-radius: var(--radius-sm);
        }

        /* Listings */
        .section-header { margin-bottom: 16px; font-size: 1.1rem; font-weight: 700; }
        
        .empty-listings {
            display: flex; flex-direction: column; align-items: center; text-align: center;
            padding: 40px 20px;
            background: var(--surface-color);
            border-radius: 20px;
            border: 1px dashed var(--border-color);
        }
        .empty-icon-circle {
            width: 60px; height: 60px; background: var(--bg-color); border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            color: var(--text-secondary); margin-bottom: 16px;
        }
        .empty-listings h4 { font-size: 1.1rem; margin-bottom: 4px; font-weight: 600; color: var(--text-main); }
        .empty-listings p { color: var(--text-secondary); font-size: 0.9rem; max-width: 200px; }

        .listings-grid { display: flex; flex-direction: column; gap: 12px; }
        .listing-item-card {
            display: flex; align-items: center;
            background: var(--surface-color); padding: 12px;
            border-radius: 12px; box-shadow: var(--shadow-sm);
            animation: slideUpFade 0.5s ease forwards;
        }
        .listing-item-card img { width: 60px; height: 60px; border-radius: 8px; object-fit: cover; margin-right: 12px; }
        .lic-info h5 { margin: 0 0 4px 0; font-size: 1rem; }
        .lic-info p { margin: 0; color: var(--primary-green); font-weight: 600; font-size: 0.9rem; }
        .qty-badge { font-size: 0.75rem; color: var(--text-secondary); background: var(--bg-color); padding: 2px 6px; border-radius: 4px; display: inline-block; margin-top: 4px; }
        
        .delete-list-btn {
            margin-left: auto;
            background: transparent;
            color: #f44336;
            border: none;
            padding: 8px;
            cursor: pointer;
            border-radius: 8px;
            transition: background 0.2s;
        }
        .delete-list-btn:hover { background: #fee2e2; }

        @keyframes slideUpFade { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        /* Settings Mini */
        .settings-section { background: var(--surface-color); border-radius: 16px; overflow: hidden; }
        .setting-row {display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--border-color); color: var(--text-secondary); cursor: pointer; font-weight: 500; }
        .setting-row:last-child { border-bottom: none; }
        .mini-switch { width: 36px; height: 20px; background: #ccc; border-radius: 99px; position: relative; }
        .mini-switch::after { content:''; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; background: white; border-radius: 50%; transition: all 0.3s; }
        .mini-switch.on { background: var(--primary-green); }
        .mini-switch.on::after { left: 18px; }

        .mt-6 { margin-top: 32px; }
        .text-red { color: #f44336; }

        /* Modal */
        .modal-overlay {
            position: fixed; top: 0; left: 0; right: 0; bottom: 0;
            background: rgba(0,0,0,0.5); z-index: 1000;
            display: flex; align-items: flex-end; justify-content: center;
        }
        .modal-content {
            background: var(--surface-color); width: 100%; max-width: 500px;
            padding: 24px; border-radius: 24px 24px 0 0;
            animation: slideUpFade 0.3s ease-out;
        }
        @media (min-width: 500px) {
            .modal-overlay { align-items: center; }
            .modal-content { border-radius: 20px; width: 90%; }
        }

        .input-field {
            width: 100%; padding: 12px; border: 1px solid var(--border-color);
            border-radius: 12px; background: var(--bg-color); color: var(--text-main); font-size: 1rem;
        }
        .p-0 { padding: 0; }
        .bg-transparent { background: transparent; }
        .border-0 { border: none; }
        .mb-2 { margin-bottom: 8px; }
        .mb-1 { margin-bottom: 4px; }
        .block { display: block; }
        .mt-4 { margin-top: 16px; }

        /* New Address Form Styles */
        .form-section-title {
            font-size: 0.85rem;
            color: var(--primary-green);
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 700;
            margin-bottom: 12px;
            margin-top: 8px;
            display: block; 
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 4px;
        }

        .field-label {
            display: block;
            margin-bottom: 6px;
            font-size: 0.9rem;
            font-weight: 500;
            color: var(--text-main);
        }

        .address-type-group {
            display: flex;
        }
        
        .address-type-option {
            cursor: pointer;
            position: relative;
        }

        .address-type-option input {
            position: absolute;
            opacity: 0;
            width: 0;
            height: 0;
        }

        .type-pill {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 10px;
            background: var(--bg-color);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            font-weight: 600;
            color: var(--text-secondary);
            transition: all 0.2s;
            height: 100%;
        }

        .address-type-option input:checked + .type-pill {
            background: #e8f5e9;
            color: var(--primary-green);
            border-color: var(--primary-green);
            box-shadow: 0 2px 4px rgba(37, 160, 69, 0.1);
        }

        .sticky-header {
            position: sticky;
            top: -24px;
            background: var(--surface-color);
            z-index: 10;
            padding-bottom: 10px;
            padding-top: 10px;
            margin-top: -10px;
        }

        .modal-content {
          max-height: 90vh;
          overflow-y: auto;
          scrollbar-width: none; /* Firefox */
        }
        .modal-content::-webkit-scrollbar {
            display: none; /* Chrome/Safari */
        }

        .gap-3 { gap: 12px; }
        .mb-3 { margin-bottom: 12px; }
        .mb-4 { margin-bottom: 16px; }
        .mt-2 { margin-top: 8px; }
      `}</style>
        </div>
    );
};

export default Profile;
