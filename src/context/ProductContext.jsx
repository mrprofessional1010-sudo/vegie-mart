import React, { createContext, useContext, useState } from 'react';
import { products as initialProducts } from '../data/products';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
    const [allProducts, setAllProducts] = useState(() => {
        const savedProducts = localStorage.getItem('user_products');
        const parsedProducts = savedProducts ? JSON.parse(savedProducts) : [];
        return [...initialProducts, ...parsedProducts];
    });

    const addProduct = (newProduct) => {
        // Create a new product object
        const productToAdd = {
            ...newProduct,
            id: Date.now(), // Generate a unique ID
            category: 'user-added', // Or let user choose, default for now
        };

        // Update state
        setAllProducts(prev => [...prev, productToAdd]);

        // Update Local Storage
        const savedProducts = JSON.parse(localStorage.getItem('user_products') || '[]');
        const updatedSavedProducts = [...savedProducts, productToAdd];
        localStorage.setItem('user_products', JSON.stringify(updatedSavedProducts));
    };

    const deleteProduct = (id) => {
        setAllProducts(prev => prev.filter(p => p.id !== id));

        const savedProducts = JSON.parse(localStorage.getItem('user_products') || '[]');
        const updatedSavedProducts = savedProducts.filter(p => p.id !== id);
        localStorage.setItem('user_products', JSON.stringify(updatedSavedProducts));
    };

    return (
        <ProductContext.Provider value={{ products: allProducts, addProduct, deleteProduct }}>
            {children}
        </ProductContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useProducts = () => useContext(ProductContext);
