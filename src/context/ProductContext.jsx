import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { productApi } from '../services/api';

const ProductContext = createContext(null);

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productApi.getAll();
      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setError(err.message || 'Unable to load fragrances from server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

  const getProductById = useCallback(
    (id) => productMap.get(id) || null,
    [productMap]
  );

  const value = useMemo(
    () => ({
      products,
      loading,
      error,
      productMap,
      getProductById,
      refreshProducts: fetchProducts,
    }),
    [products, loading, error, productMap, getProductById, fetchProducts]
  );

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => {
  const ctx = useContext(ProductContext);
  if (!ctx) {
    throw new Error('useProducts must be used within a ProductProvider');
  }
  return ctx;
};
