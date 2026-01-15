import React, { useState } from 'react';
import { Package, X, Truck, Download, RefreshCw, MapPin, CreditCard, ChevronLeft, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { generateInvoice } from '../utils/invoiceGenerator';

const mockBuyerOrders = [
    {
        id: 'ORD-2023-8832',
        date: '15 Oct 2023',
        total: 450,
        status: 'Delivered',
        items: [
            { name: 'Fresh Tomatoes', price: 40, qty: 2, unit: 'kg', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=100&q=80' },
            { name: 'Onions', price: 35, qty: 5, unit: 'kg', image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=100&q=80' },
            { name: 'Coriander', price: 15, qty: 1, unit: 'bunch', image: 'https://images.unsplash.com/photo-1588879460618-925d8076dfbd?auto=format&fit=crop&w=100&q=80' }
        ],
        address: { name: 'Sunil User', street: '123 Green St', city: 'Bangalore', zip: '560001' },
        payment: 'UPI',
        deliveryDate: '16 Oct 2023'
    },
    {
        id: 'ORD-2023-9921',
        date: '12 Jan 2024',
        total: 120,
        status: 'Processing',
        items: [
            { name: 'Organic Potatoes', price: 40, qty: 3, unit: 'kg', image: 'https://images.unsplash.com/photo-1518977676605-dc5641701b8f?auto=format&fit=crop&w=100&q=80' }
        ],
        address: { name: 'Sunil User', street: '123 Green St', city: 'Bangalore', zip: '560001' },
        payment: 'Cash on Delivery',
        deliveryDate: 'Expected 14 Jan 2024'
    },
    {
        id: 'ORD-2023-7744',
        date: '20 Sep 2023',
        total: 890,
        status: 'Cancelled',
        items: [
            { name: 'Apples', price: 180, qty: 2, unit: 'kg', image: 'https://images.unsplash.com/photo-1568702846905-6f42f5f7fa80?auto=format&fit=crop&w=100&q=80' },
            { name: 'Bananas', price: 40, qty: 12, unit: 'pc', image: 'https://images.unsplash.com/photo-1571771896328-7963057c1510?auto=format&fit=crop&w=100&q=80' }
        ],
        address: { name: 'Sunil User', street: 'Office, Tech Park', city: 'Bangalore', zip: '560100' },
        payment: 'Credit Card',
        deliveryDate: 'NA'
    }
];

const mockSellerOrders = [
    {
        id: 'SLR-2024-1101',
        date: '14 Jan 2024',
        total: 250,
        status: 'New',
        items: [
            { name: 'Fresh Mint', price: 20, qty: 5, unit: 'bunch', image: 'https://images.unsplash.com/photo-1626466361355-ac9d0319d8c5?auto=format&fit=crop&w=100&q=80' },
            { name: 'Spinach', price: 30, qty: 5, unit: 'kg', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=100&q=80' }
        ],
        address: { name: 'Amit Customer', street: 'Flat 101, Residency', city: 'Bangalore', zip: '560002' },
        payment: 'UPI',
        deliveryDate: 'Pending'
    },
    {
        id: 'SLR-2024-1102',
        date: '13 Jan 2024',
        total: 540,
        status: 'Dispatched',
        items: [
            { name: 'Carrots', price: 60, qty: 2, unit: 'kg', image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=100&q=80' },
            { name: 'Tomatoes', price: 40, qty: 8, unit: 'kg', image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=100&q=80' }
        ],
        address: { name: 'Priya Customer', street: '45 Lake View', city: 'Bangalore', zip: '560034' },
        payment: 'Cash on Delivery',
        deliveryDate: '15 Jan 2024'
    }
];

const OrdersModal = ({ onClose, mode = 'buying' }) => {
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loadingAction, setLoadingAction] = useState({ id: null, type: null }); // { id: 'ORD-123', type: 'invoice' | 'reorder' }
    const { addToCart } = useCart();

    // Select data source based on mode
    const orders = mode === 'selling' ? mockSellerOrders : mockBuyerOrders;
    const title = mode === 'selling' ? 'Orders Received 📦' : 'Your Orders 🛍️';

    const handleAction = async (order, type, callback) => {
        setLoadingAction({ id: order.id, type });
        // Simulate processing delay for effect
        await new Promise(resolve => setTimeout(resolve, 1500));
        callback();
        setLoadingAction({ id: null, type: null });
    };

    const handleReorder = (order) => {
        handleAction(order, 'reorder', () => {
            order.items.forEach(item => {
                addToCart({
                    id: Math.random(), // Simulate product ID since mock items might not have it
                    ...item
                });
            });
            alert('Items added to cart!');
        });
    };

    const handleInvoice = (order) => {
        handleAction(order, 'invoice', () => {
            generateInvoice(order);
        });
    };

    const handleDispatch = (order) => {
        handleAction(order, 'dispatch', () => {
            alert('Order Marked Dispatched!');
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Delivered': return 'text-green-600 bg-green-50';
            case 'Processing': return 'text-blue-600 bg-blue-50';
            case 'Dispatched': return 'text-purple-600 bg-purple-50';
            case 'New': return 'text-orange-600 bg-orange-50';
            case 'Cancelled': return 'text-red-600 bg-red-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    return (
        <div className="modal-overlay fade-in">
            <div className="modal-content card orders-modal">
                {/* Header */}
                <div className="flex justify-between items-center mb-4 sticky-header">
                    <div className="flex items-center gap-2">
                        {selectedOrder && (
                            <button onClick={() => setSelectedOrder(null)} className="back-btn">
                                <ChevronLeft size={24} />
                            </button>
                        )}
                        <h3 className="section-header m-0">{selectedOrder ? 'Order Details' : title}</h3>
                    </div>
                    <button onClick={onClose} className="text-secondary p-0 bg-transparent border-0"><X size={24} /></button>
                </div>

                {/* List View */}
                {!selectedOrder && (
                    <div className="orders-list">
                        {orders.map((order, idx) => (
                            <div key={order.id} className="order-card slide-up" style={{ animationDelay: `${idx * 0.1}s` }} onClick={() => setSelectedOrder(order)}>
                                <div className="oc-header">
                                    <div className="oc-id">
                                        <Package size={16} /> {order.id}
                                    </div>
                                    <span className={`status-badge ${getStatusColor(order.status)}`}>{order.status}</span>
                                </div>
                                <div className="oc-body">
                                    <div className="oc-thumbs">
                                        {order.items.slice(0, 3).map((item, i) => (
                                            <img key={i} src={item.image} alt="product" />
                                        ))}
                                        {order.items.length > 3 && <div className="more-count">+{order.items.length - 3}</div>}
                                    </div>
                                    <div className="oc-meta">
                                        <p className="oc-date">{order.date}</p>
                                        <p className="oc-total">Total: <span>₹{order.total}</span></p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Detail View */}
                {selectedOrder && (
                    <div className="order-detail fade-in">
                        {/* Status Bar */}
                        <div className="detail-card mb-3">
                            <div className="flex justify-between items-start mb-2">
                                <div>
                                    <h4 className="font-bold text-lg m-0">{selectedOrder.status}</h4>
                                    <p className="text-sm text-secondary">{selectedOrder.status === 'Delivered' ? `Delivered on ${selectedOrder.deliveryDate}` : `Expected by ${selectedOrder.deliveryDate}`}</p>
                                </div>
                                <div className={`status-icon-circle ${getStatusColor(selectedOrder.status)}`}>
                                    {selectedOrder.status === 'Delivered' ? <Package size={20} /> : <Truck size={20} />}
                                </div>
                            </div>
                            {/* Progress Bar (Visual Only) */}
                            {selectedOrder.status !== 'Cancelled' && (
                                <div className="progress-track mt-3">
                                    <div className={`track-line ${selectedOrder.status === 'Delivered' ? 'full' : 'half'}`}></div>
                                    <div className="track-step active">Ordered</div>
                                    <div className={`track-step ${selectedOrder.status !== 'Processing' ? 'active' : 'current'}`}>Shipped</div>
                                    <div className={`track-step ${selectedOrder.status === 'Delivered' ? 'active' : ''}`}>Delivered</div>
                                </div>
                            )}
                        </div>

                        {/* Items */}
                        <div className="detail-card mb-3">
                            <h5 className="section-title text-sm mb-2">Items inside</h5>
                            <div className="detail-items-list">
                                {selectedOrder.items.map((item, idx) => (
                                    <div key={idx} className="detail-item">
                                        <div className="di-img">
                                            <img src={item.image} alt={item.name} />
                                            <span className="di-qty">x{item.qty}</span>
                                        </div>
                                        <div className="di-info">
                                            <p className="di-name">{item.name}</p>
                                            <p className="di-unit">{item.unit}</p>
                                        </div>
                                        <div className="di-price">₹{item.price * item.qty}</div>
                                    </div>
                                ))}
                            </div>
                            <div className="detail-total pt-2 mt-2 border-t flex justify-between items-center">
                                <span>Grand Total</span>
                                <span className="font-bold text-lg">₹{selectedOrder.total}</span>
                            </div>
                        </div>

                        {/* Shipping & Payment */}
                        <div className="detail-card mb-4">
                            <h5 className="section-title text-sm mb-2">Shipping Details</h5>
                            <div className="info-row flex gap-3 mb-2">
                                <MapPin size={18} className="text-secondary mt-1" />
                                <div>
                                    <p className="font-semibold text-sm m-0">{selectedOrder.address.name}</p>
                                    <p className="text-sm text-secondary m-0">{selectedOrder.address.street}, {selectedOrder.address.city} - {selectedOrder.address.zip}</p>
                                </div>
                            </div>
                            <div className="info-row flex gap-3">
                                <CreditCard size={18} className="text-secondary mt-1" />
                                <div>
                                    <p className="font-semibold text-sm m-0">Payment Method</p>
                                    <p className="text-sm text-secondary m-0">{selectedOrder.payment}</p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="action-buttons grid grid-cols-2 gap-3">
                            <button
                                className="btn btn-outline flex-center gap-2"
                                onClick={() => handleInvoice(selectedOrder)}
                                disabled={loadingAction.id === selectedOrder.id}
                            >
                                {loadingAction.id === selectedOrder.id && loadingAction.type === 'invoice' ? (
                                    <Loader2 size={18} className="animate-spin" />
                                ) : (
                                    <Download size={18} />
                                )}
                                {mode === 'selling' ? 'Seller Invoice' : 'Invoice'}
                            </button>

                            {mode === 'buying' ? (
                                <button
                                    className="btn btn-primary flex-center gap-2"
                                    onClick={() => handleReorder(selectedOrder)}
                                    disabled={loadingAction.id === selectedOrder.id}
                                >
                                    {loadingAction.id === selectedOrder.id && loadingAction.type === 'reorder' ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <RefreshCw size={18} />
                                    )}
                                    Reorder
                                </button>
                            ) : (
                                <button
                                    className="btn btn-primary flex-center gap-2"
                                    onClick={() => handleDispatch(selectedOrder)}
                                    disabled={loadingAction.id === selectedOrder.id}
                                >
                                    {loadingAction.id === selectedOrder.id && loadingAction.type === 'dispatch' ? (
                                        <Loader2 size={18} className="animate-spin" />
                                    ) : (
                                        <Truck size={18} />
                                    )}
                                    Dispatch
                                </button>
                            )}
                        </div>
                        {mode === 'buying' && selectedOrder.status === 'Processing' && (
                            <button className="btn btn-danger-outline w-100 mt-3" onClick={() => alert('Cancel request sent.')}>Cancel Order</button>
                        )}
                    </div>
                )}

                <style>{`
                    .orders-modal {
                        background: #f8f9fa;
                        height: 90vh; /* Fixed height for modal feels */
                        display: flex;
                        flex-direction: column;
                    }
                    /* Dark Mode override for internal elements if needed, 
                       though parent theme handles vars. 
                       Specific overrides for gray backgrounds: */
                    
                    .orders-list {         
                        overflow-y: auto; 
                        padding-bottom: 20px;
                        flex: 1;
                    }

                    .order-card {
                        background: var(--surface-color);
                        padding: 16px;
                        border-radius: 12px;
                        margin-bottom: 12px;
                        box-shadow: var(--shadow-sm);
                        cursor: pointer;
                        transition: transform 0.2s;
                        border: 1px solid var(--border-color);
                    }
                    .order-card:active { transform: scale(0.98); }
                    
                    .oc-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
                    .oc-id { font-size: 0.85rem; font-weight: 700; color: var(--text-secondary); display: flex; align-items: center; gap: 6px; }
                    .status-badge { padding: 4px 8px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; }
                    
                    .oc-body { display: flex; justify-content: space-between; align-items: center; }
                    .oc-thumbs { display: flex; align-items: center; }
                    .oc-thumbs img { width: 40px; height: 40px; border-radius: 8px; border: 1px solid #eee; margin-right: -10px; object-fit: cover; background: white; }
                    .more-count { width: 40px; height: 40px; border-radius: 8px; background: #eee; color: #666; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 700; border: 2px solid white; z-index: 2; }

                    .oc-meta { text-align: right; }
                    .oc-date { font-size: 0.8rem; color: var(--text-secondary); margin: 0 0 2px 0; }
                    .oc-total { font-size: 0.95rem; font-weight: 500; color: var(--text-main); margin: 0; }
                    .oc-total span { font-weight: 700; }

                    /* Detail View */
                    .order-detail { flex: 1; overflow-y: auto; padding-bottom: 20px; }
                    .detail-card { 
                        background: var(--surface-color); 
                        padding: 16px; 
                        border-radius: 12px; 
                        box-shadow: var(--shadow-sm); 
                        border: 1px solid var(--border-color);
                    }
                    .back-btn { background: none; border: none; padding: 0; margin-right: 8px; color: var(--text-main); cursor: pointer; }
                    
                    .status-icon-circle { width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
                    .text-green-600 { color: #16a34a; } .bg-green-50 { background: #f0fdf4; }
                    .text-blue-600 { color: #2563eb; } .bg-blue-50 { background: #eff6ff; }
                    .text-red-600 { color: #dc2626; } .bg-red-50 { background: #fef2f2; }
                    .text-orange-600 { color: #ea580c; } .bg-orange-50 { background: #fff7ed; }
                    .text-purple-600 { color: #9333ea; } .bg-purple-50 { background: #faf5ff; }
                    .text-gray-600 { color: #4b5563; } .bg-gray-50 { background: #f9fafb; }

                    .progress-track { display: flex; justify-content: space-between; position: relative; margin-top: 20px; padding: 0 10px; }
                    .progress-track::before { content:''; position: absolute; left: 10px; right: 10px; top: 8px; height: 2px; background: #eee; z-index: 0; }
                    .track-line { position: absolute; left: 10px; top: 8px; height: 2px; background: var(--primary-green); z-index: 0; transition: width 0.3s; }
                    .track-line.full { width: calc(100% - 20px); }
                    .track-line.half { width: 50%; }
                    .track-step { position: relative; z-index: 1; font-size: 0.7rem; color: #aaa; background: var(--surface-color); padding: 0 4px; display: flex; flex-direction: column; align-items: center; gap: 4px; }
                    .track-step::before { content:''; width: 10px; height: 10px; background: #eee; border-radius: 50%; margin-bottom: 4px; }
                    .track-step.active { color: var(--primary-green); font-weight: 600; }
                    .track-step.active::before { background: var(--primary-green); }
                    .track-step.current::before { box-shadow: 0 0 0 4px rgba(37, 160, 69, 0.2); background: var(--primary-green); }

                    .detail-item { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed var(--border-color); }
                    .detail-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
                    .di-img { position: relative; width: 50px; height: 50px; }
                    .di-img img { width: 100%; height: 100%; border-radius: 8px; object-fit: cover; }
                    .di-qty { position: absolute; bottom: -4px; right: -4px; background: rgba(0,0,0,0.7); color: white; font-size: 0.65rem; padding: 2px 4px; border-radius: 4px; }
                    .di-info { flex: 1; margin-left: 12px; }
                    .di-name { font-size: 0.9rem; font-weight: 500; margin: 0; }
                    .di-unit { font-size: 0.8rem; color: var(--text-secondary); margin: 0; }
                    .di-price { font-weight: 600; font-size: 0.95rem; }

                    .btn-outline { background: transparent; border: 1px solid var(--border-color); color: var(--text-main); padding: 10px; border-radius: 8px; font-weight: 600; }
                    .btn-danger-outline { background: transparent; border: 1px solid #fee2e2; color: #dc2626; padding: 10px; border-radius: 8px; font-weight: 600; }
                    .flex-center { display: flex; align-items: center; justify-content: center; }
                    .gap-2 { gap: 8px; }
                    .w-100 { width: 100%; }
                    .grid { display: grid; }
                    .grid-cols-2 { grid-template-columns: 1fr 1fr; }
                `}</style>
            </div>
        </div>
    );
};

export default OrdersModal;
