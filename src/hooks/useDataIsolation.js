import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import DataIsolationService from '../services/DataIsolationService';

/**
 * Custom hook for data isolation
 * Ensures all data operations are properly isolated to the current user
 */

export const useDataIsolation = () => {
    const { user, isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Clear error when user changes
    useEffect(() => {
        setError(null);
    }, [user]);

    // Generic API call wrapper with error handling
    const apiCall = useCallback(async (apiFunction, ...args) => {
        if (!isAuthenticated) {
            throw new Error('User not authenticated');
        }

        setLoading(true);
        setError(null);

        try {
            const result = await apiFunction(...args);
            return result;
        } catch (err) {
            const errorMessage = err.message || 'An error occurred';
            setError(errorMessage);
            DataIsolationService.handleError(err);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    return {
        user,
        isAuthenticated,
        loading,
        error,
        apiCall,
        clearError: () => setError(null)
    };
};

// Hook for cart management with data isolation
export const useCart = () => {
    const { apiCall, loading, error } = useDataIsolation();
    const [cart, setCart] = useState([]);
    const [cartLoading, setCartLoading] = useState(false);

    // Load cart data
    const loadCart = useCallback(async () => {
        try {
            setCartLoading(true);
            const response = await apiCall(DataIsolationService.getCart);
            setCart(response.cart || []);
        } catch (err) {
            console.error('Failed to load cart:', err);
        } finally {
            setCartLoading(false);
        }
    }, [apiCall]);

    // Add item to cart
    const addToCart = useCallback(async (productData) => {
        const response = await apiCall(DataIsolationService.addToCart, productData);
        setCart(response.cart || []);
        return response;
    }, [apiCall]);

    // Update cart item
    const updateCartItem = useCallback(async (itemId, quantity) => {
        const response = await apiCall(DataIsolationService.updateCartItem, itemId, quantity);
        setCart(response.cart || []);
        return response;
    }, [apiCall]);

    // Remove cart item
    const removeCartItem = useCallback(async (itemId) => {
        const response = await apiCall(DataIsolationService.removeCartItem, itemId);
        setCart(response.cart || []);
        return response;
    }, [apiCall]);

    // Clear cart
    const clearCart = useCallback(async () => {
        const response = await apiCall(DataIsolationService.clearCart);
        setCart([]);
        return response;
    }, [apiCall]);

    // Calculate cart totals
    const cartTotals = {
        items: cart.length,
        quantity: cart.reduce((sum, item) => sum + (item.quantity || 0), 0),
        subtotal: cart.reduce((sum, item) => sum + (item.price * item.quantity || 0), 0)
    };

    // Load cart on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        loadCart();
    }, []);

    return {
        cart,
        cartTotals,
        loading: loading || cartLoading,
        error,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        refreshCart: loadCart
    };
};

// Hook for order management with data isolation
export const useOrders = () => {
    const { apiCall, loading, error } = useDataIsolation();
    const [orders, setOrders] = useState([]);
    const [pagination, setPagination] = useState({});

    // Load orders
    const loadOrders = useCallback(async (page = 1, limit = 10, status = null) => {
        const response = await apiCall(DataIsolationService.getOrders, page, limit, status);
        setOrders(response.orders || []);
        setPagination(response.pagination || {});
        return response;
    }, [apiCall]);

    // Get specific order
    const getOrder = useCallback(async (orderId) => {
        return await apiCall(DataIsolationService.getOrder, orderId);
    }, [apiCall]);

    // Create order
    const createOrder = useCallback(async (orderData) => {
        const response = await apiCall(DataIsolationService.createOrder, orderData);
        // Refresh orders list
        await loadOrders();
        return response;
    }, [apiCall, loadOrders]);

    // Cancel order
    const cancelOrder = useCallback(async (orderId, reason) => {
        const response = await apiCall(DataIsolationService.cancelOrder, orderId, reason);
        // Refresh orders list
        await loadOrders();
        return response;
    }, [apiCall, loadOrders]);

    // Get order statistics
    const getOrderStats = useCallback(async () => {
        return await apiCall(DataIsolationService.getOrderStats);
    }, [apiCall]);

    return {
        orders,
        pagination,
        loading,
        error,
        loadOrders,
        getOrder,
        createOrder,
        cancelOrder,
        getOrderStats
    };
};

// Hook for address management with data isolation
export const useAddresses = () => {
    const { apiCall, loading, error } = useDataIsolation();
    const [addresses, setAddresses] = useState([]);

    // Load addresses
    const loadAddresses = useCallback(async () => {
        const response = await apiCall(DataIsolationService.getAddresses);
        setAddresses(response.addresses || []);
        return response;
    }, [apiCall]);

    // Add address
    const addAddress = useCallback(async (addressData) => {
        // Validate data
        const errors = DataIsolationService.validateAddressData(addressData);
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        const response = await apiCall(DataIsolationService.addAddress, addressData);
        setAddresses(response.addresses || []);
        return response;
    }, [apiCall]);

    // Update address
    const updateAddress = useCallback(async (addressId, addressData) => {
        // Validate data
        const errors = DataIsolationService.validateAddressData(addressData);
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        const response = await apiCall(DataIsolationService.updateAddress, addressId, addressData);
        setAddresses(response.addresses || []);
        return response;
    }, [apiCall]);

    // Delete address
    const deleteAddress = useCallback(async (addressId) => {
        const response = await apiCall(DataIsolationService.deleteAddress, addressId);
        setAddresses(response.addresses || []);
        return response;
    }, [apiCall]);

    // Get default address
    const defaultAddress = addresses.find(addr => addr.isDefault);

    // Load addresses on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => {
        loadAddresses();
    }, []);

    return {
        addresses,
        defaultAddress,
        loading,
        error,
        addAddress,
        updateAddress,
        deleteAddress,
        refreshAddresses: loadAddresses
    };
};

// Hook for user profile management with data isolation
export const useProfile = () => {
    const { apiCall, loading, error, user } = useDataIsolation();
    const [profile, setProfile] = useState(user || {});

    // Load profile
    const loadProfile = useCallback(async () => {
        const response = await apiCall(DataIsolationService.getUserProfile);
        setProfile(response.user || {});
        return response;
    }, [apiCall]);

    // Update profile
    const updateProfile = useCallback(async (profileData) => {
        // Validate data
        const errors = DataIsolationService.validateUserData(profileData);
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        const response = await apiCall(DataIsolationService.updateUserProfile, profileData);
        setProfile(response.user || {});
        return response;
    }, [apiCall]);

    // Profile is initialized with user and updates happen via updateProfile

    return {
        profile,
        loading,
        error,
        updateProfile,
        refreshProfile: loadProfile
    };
};