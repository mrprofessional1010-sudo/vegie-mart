# 🔒 Data Isolation System Guide

This guide explains the comprehensive data isolation system implemented in your VegieMart application to ensure users can only access their own data.

## 🎯 What is Data Isolation?

Data isolation ensures that:
- Users can only see and modify their own data
- No accidental data leakage between users
- Role-based access controls are enforced
- Security boundaries are maintained at all levels

## 🏗️ Architecture Overview

### Backend Data Isolation

#### 1. **Middleware Layer**
```javascript
// server/middleware/dataIsolationMiddleware.js
- enforceDataIsolation: Adds userId to all requests
- validateResourceOwnership: Ensures user owns the resource
- preventCrossUserAccess: Blocks cross-user data access
- enforceRoleBasedAccess: Role-based permissions
```

#### 2. **Database Level**
```javascript
// Every data model includes userId for isolation
{
  userId: { type: ObjectId, required: true, index: true },
  // ... other fields
}

// Queries automatically filter by userId
Order.find({ userId: req.userId })
```

#### 3. **API Routes**
```javascript
// All routes use isolation middleware
router.use(authMiddleware);
router.use(enforceDataIsolation);
router.use(preventCrossUserAccess);
```

### Frontend Data Isolation

#### 1. **Service Layer**
```javascript
// src/services/DataIsolationService.js
- Handles all API calls with proper headers
- Validates data before sending
- Sanitizes inputs for security
- Manages authentication tokens
```

#### 2. **Custom Hooks**
```javascript
// src/hooks/useDataIsolation.js
- useCart: Isolated cart management
- useOrders: Isolated order management  
- useAddresses: Isolated address management
- useProfile: Isolated profile management
```

## 🔐 Security Features

### 1. **Authentication & Authorization**
- JWT tokens with user ID and role
- Automatic token validation on all requests
- Role-based access control (buyer/seller)

### 2. **Data Validation**
- Input sanitization to prevent XSS
- Data validation before database operations
- Type checking and format validation

### 3. **Error Handling**
- Secure error messages (no data leakage)
- Automatic logout on token expiry
- Graceful handling of unauthorized access

### 4. **Audit Trail**
- Request logging with user ID
- Data access monitoring
- Security event tracking

## 📊 Data Models with Isolation

### User Model
```javascript
// Each user has isolated embedded data
{
  _id: ObjectId,
  email: String,
  // Isolated user data
  cart: [{ productId, quantity, ... }],
  addresses: [{ name, street, city, ... }],
  orders: [ObjectId] // References to Order documents
}
```

### Order Model
```javascript
// Every order belongs to a specific user
{
  _id: ObjectId,
  userId: ObjectId, // Data isolation key
  sellerId: ObjectId, // For seller access
  items: [...],
  status: String,
  // ... other fields
}
```

## 🛡️ API Endpoints with Isolation

### User Data Endpoints
```
GET    /api/user/profile          # Get current user profile
PUT    /api/user/profile          # Update current user profile
GET    /api/user/cart             # Get current user's cart
POST   /api/user/cart/add         # Add to current user's cart
PUT    /api/user/cart/item/:id    # Update current user's cart item
DELETE /api/user/cart/item/:id    # Remove from current user's cart
GET    /api/user/addresses        # Get current user's addresses
POST   /api/user/addresses        # Add address for current user
PUT    /api/user/addresses/:id    # Update current user's address
DELETE /api/user/addresses/:id    # Delete current user's address
```

### Order Endpoints
```
GET    /api/orders               # Get current user's orders
GET    /api/orders/:id           # Get specific order (if owned by user)
POST   /api/orders               # Create order for current user
PUT    /api/orders/:id/cancel    # Cancel order (if owned by user)
GET    /api/orders/stats/summary # Get current user's order statistics
```

### Seller Endpoints (Role-based)
```
GET    /api/orders/seller/orders # Get orders for seller's products
```

## 🎨 Frontend Usage Examples

### Using Data Isolation Hooks

#### Cart Management
```javascript
import { useCart } from '../hooks/useDataIsolation';

function CartComponent() {
    const { 
        cart, 
        cartTotals, 
        loading, 
        error, 
        addToCart, 
        updateCartItem, 
        removeCartItem 
    } = useCart();

    const handleAddToCart = async (product) => {
        try {
            await addToCart({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: 1
            });
        } catch (err) {
            console.error('Failed to add to cart:', err);
        }
    };

    return (
        <div>
            {cart.map(item => (
                <div key={item.id}>
                    {item.name} - Qty: {item.quantity}
                    <button onClick={() => updateCartItem(item.id, item.quantity + 1)}>
                        +
                    </button>
                    <button onClick={() => removeCartItem(item.id)}>
                        Remove
                    </button>
                </div>
            ))}
            <p>Total: ${cartTotals.subtotal}</p>
        </div>
    );
}
```

#### Order Management
```javascript
import { useOrders } from '../hooks/useDataIsolation';

function OrdersComponent() {
    const { 
        orders, 
        pagination, 
        loading, 
        loadOrders, 
        cancelOrder 
    } = useOrders();

    useEffect(() => {
        loadOrders(1, 10); // Load first page
    }, [loadOrders]);

    const handleCancelOrder = async (orderId) => {
        try {
            await cancelOrder(orderId, 'Changed mind');
            alert('Order cancelled successfully');
        } catch (err) {
            alert('Failed to cancel order: ' + err.message);
        }
    };

    return (
        <div>
            {orders.map(order => (
                <div key={order._id}>
                    Order #{order.orderNumber} - {order.status}
                    {order.status === 'pending' && (
                        <button onClick={() => handleCancelOrder(order._id)}>
                            Cancel
                        </button>
                    )}
                </div>
            ))}
        </div>
    );
}
```

### Direct Service Usage
```javascript
import DataIsolationService from '../services/DataIsolationService';

// Get user profile
const profile = await DataIsolationService.getUserProfile();

// Add address
const newAddress = await DataIsolationService.addAddress({
    name: 'John Doe',
    phone: '1234567890',
    street: '123 Main St',
    city: 'City',
    state: 'State',
    pincode: '123456'
});
```

## 🔍 Testing Data Isolation

### Manual Testing
1. Create two user accounts
2. Add items to cart in both accounts
3. Verify each user only sees their own cart
4. Place orders and verify isolation
5. Test address management isolation

### Automated Testing
```javascript
// Example test
describe('Data Isolation', () => {
    it('should only return current user cart', async () => {
        const user1Token = await loginUser('user1@test.com');
        const user2Token = await loginUser('user2@test.com');
        
        // Add item to user1 cart
        await addToCart(user1Token, { productId: '123' });
        
        // Get user2 cart - should be empty
        const user2Cart = await getCart(user2Token);
        expect(user2Cart.cart).toHaveLength(0);
    });
});
```

## ⚠️ Security Considerations

### 1. **Never Trust Client Data**
- Always validate userId on server
- Don't rely on client-side filtering
- Sanitize all inputs

### 2. **Token Security**
- Use HTTPS in production
- Implement token refresh
- Set appropriate expiry times

### 3. **Database Security**
- Use indexes on userId fields
- Implement query timeouts
- Monitor for unusual access patterns

### 4. **Error Handling**
- Don't expose sensitive data in errors
- Log security events
- Implement rate limiting

## 📈 Performance Optimization

### 1. **Database Indexes**
```javascript
// Compound indexes for better performance
UserSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ userId: 1, status: 1 });
```

### 2. **Caching Strategy**
- Cache user-specific data with user ID as key
- Implement cache invalidation on updates
- Use Redis for session storage

### 3. **Query Optimization**
- Always include userId in queries
- Use projection to limit returned fields
- Implement pagination for large datasets

## 🚀 Deployment Checklist

- [ ] Environment variables configured
- [ ] HTTPS enabled in production
- [ ] Database indexes created
- [ ] Security headers configured
- [ ] Rate limiting implemented
- [ ] Monitoring and logging setup
- [ ] Backup strategy in place

## 🔧 Troubleshooting

### Common Issues

1. **"Access Denied" Errors**
   - Check JWT token validity
   - Verify user role permissions
   - Ensure userId is correctly set

2. **Data Not Loading**
   - Check network requests in browser dev tools
   - Verify API endpoints are correct
   - Check server logs for errors

3. **Cross-User Data Visible**
   - Verify middleware is applied to routes
   - Check database queries include userId filter
   - Review frontend data handling

### Debug Tools
```javascript
// Enable debug logging
localStorage.setItem('debug', 'data-isolation');

// Check current user context
console.log('Current user:', DataIsolationService.getUserRole());
console.log('Authenticated:', DataIsolationService.isAuthenticated());
```

Your data isolation system is now fully implemented with comprehensive security, proper error handling, and user-friendly interfaces! 🎉