/**
 * Data Isolation Service
 * Handles all API calls with proper data isolation and security
 */

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

class DataIsolationService {
    // Get auth headers with token
    static getAuthHeaders() {
        const token = localStorage.getItem('token');
        return {
            'Content-Type': 'application/json',
            'Authorization': token ? `Bearer ${token}` : ''
        };
    }

    // Handle API responses with error checking
    static async handleResponse(response) {
        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Network error' }));
            throw new Error(error.message || `HTTP ${response.status}`);
        }
        return response.json();
    }

    // --- User Profile (Isolated) ---
    static async getUserProfile() {
        const response = await fetch(`${API_URL}/api/user/profile`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async updateUserProfile(profileData) {
        const response = await fetch(`${API_URL}/api/user/profile`, {
            method: 'PUT',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(profileData)
        });
        return this.handleResponse(response);
    }

    // --- Cart Management (Isolated) ---
    static async getCart() {
        const response = await fetch(`${API_URL}/api/user/cart`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async addToCart(productData) {
        const response = await fetch(`${API_URL}/api/user/cart/add`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(productData)
        });
        return this.handleResponse(response);
    }

    static async updateCartItem(itemId, quantity) {
        const response = await fetch(`${API_URL}/api/user/cart/item/${itemId}`, {
            method: 'PUT',
            headers: this.getAuthHeaders(),
            body: JSON.stringify({ quantity })
        });
        return this.handleResponse(response);
    }

    static async removeCartItem(itemId) {
        const response = await fetch(`${API_URL}/api/user/cart/item/${itemId}`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async clearCart() {
        const response = await fetch(`${API_URL}/api/user/cart`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    // --- Address Management (Isolated) ---
    static async getAddresses() {
        const response = await fetch(`${API_URL}/api/user/addresses`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async addAddress(addressData) {
        const response = await fetch(`${API_URL}/api/user/addresses`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(addressData)
        });
        return this.handleResponse(response);
    }

    static async updateAddress(addressId, addressData) {
        const response = await fetch(`${API_URL}/api/user/addresses/${addressId}`, {
            method: 'PUT',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(addressData)
        });
        return this.handleResponse(response);
    }

    static async deleteAddress(addressId) {
        const response = await fetch(`${API_URL}/api/user/addresses/${addressId}`, {
            method: 'DELETE',
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    // --- Order Management (Isolated) ---
    static async getOrders(page = 1, limit = 10, status = null) {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        
        const response = await fetch(`${API_URL}/api/orders?${params}`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async getOrder(orderId) {
        const response = await fetch(`${API_URL}/api/orders/${orderId}`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    static async createOrder(orderData) {
        const response = await fetch(`${API_URL}/api/orders`, {
            method: 'POST',
            headers: this.getAuthHeaders(),
            body: JSON.stringify(orderData)
        });
        return this.handleResponse(response);
    }

    static async updateOrderStatus(orderId, status) {
        const response = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
            method: 'PUT',
            headers: this.getAuthHeaders(),
            body: JSON.stringify({ status })
        });
        return this.handleResponse(response);
    }

    static async cancelOrder(orderId, reason = '') {
        const response = await fetch(`${API_URL}/api/orders/${orderId}/cancel`, {
            method: 'PUT',
            headers: this.getAuthHeaders(),
            body: JSON.stringify({ reason })
        });
        return this.handleResponse(response);
    }

    static async getOrderStats() {
        const response = await fetch(`${API_URL}/api/orders/stats/summary`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    // --- Seller Routes (Role-based isolation) ---
    static async getSellerOrders(page = 1, limit = 10, status = null) {
        const params = new URLSearchParams({ page, limit });
        if (status) params.append('status', status);
        
        const response = await fetch(`${API_URL}/api/orders/seller/orders?${params}`, {
            headers: this.getAuthHeaders()
        });
        return this.handleResponse(response);
    }

    // --- Data Validation ---
    static validateUserData(data) {
        const errors = [];
        
        if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
            errors.push('Invalid email format');
        }
        
        if (data.phone && !/^\d{10}$/.test(data.phone.replace(/\D/g, ''))) {
            errors.push('Phone number must be 10 digits');
        }
        
        return errors;
    }

    static validateAddressData(data) {
        const errors = [];
        const required = ['name', 'phone', 'street', 'city', 'state', 'pincode'];
        
        required.forEach(field => {
            if (!data[field] || data[field].trim() === '') {
                errors.push(`${field} is required`);
            }
        });
        
        if (data.pincode && !/^\d{6}$/.test(data.pincode)) {
            errors.push('Pincode must be 6 digits');
        }
        
        return errors;
    }

    // --- Security Helpers ---
    static sanitizeInput(input) {
        if (typeof input !== 'string') return input;
        
        // Remove potentially dangerous characters
        return input
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/javascript:/gi, '')
            .replace(/on\w+\s*=/gi, '')
            .trim();
    }

    static isAuthenticated() {
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        return !!(token && user);
    }

    static getUserRole() {
        try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            return user.role || 'buyer';
        } catch {
            return 'buyer';
        }
    }

    // --- Error Handling ---
    static handleError(error) {
        console.error('Data Isolation Service Error:', error);
        
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/auth';
            return;
        }
        
        if (error.message.includes('403') || error.message.includes('Forbidden')) {
            // Access denied
            throw new Error('You do not have permission to perform this action');
        }
        
        throw error;
    }
}

export default DataIsolationService;