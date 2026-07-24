"use client";

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Loader2, Search, Plus, Trash2 } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  inStock: boolean;
  photoUrl: string | null;
}

export default function InventoryPage() {
  const shop = useAuthStore((state) => state.shop);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    if (!shop?.id) return;
    try {
      // Assuming pagination limits to 100 for MVP
      const response = await api.get(`/shops/${shop.id}/products?limit=100`);
      setProducts(response.data.data || response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [shop?.id]);

  const toggleStock = async (productId: string, currentStatus: boolean) => {
    // Optimistic update
    setProducts(prev => 
      prev.map(p => p.id === productId ? { ...p, inStock: !currentStatus } : p)
    );
    try {
      // Note: This endpoint needs to be implemented on the backend!
      await api.patch(`/shops/${shop?.id}/products/${productId}`, { inStock: !currentStatus });
    } catch (error) {
      // Revert on failure
      setProducts(prev => 
        prev.map(p => p.id === productId ? { ...p, inStock: currentStatus } : p)
      );
      alert('Failed to update stock status');
    }
  };

  const deleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/shops/${shop?.id}/products/${productId}`);
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch (error) {
      alert('Failed to delete product');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Inventory Management</h1>
            <p className="mt-1 text-sm text-gray-500">Manage your product catalog and availability.</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-500 hover:bg-orange-600">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </button>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <div className="relative rounded-md shadow-sm max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="focus:ring-orange-500 focus:border-orange-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2 px-3 border"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-sm text-gray-500">No products found.</p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <li key={product.id} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center min-w-0 gap-4">
                      {product.photoUrl ? (
                        <img src={product.photoUrl} alt="" className="h-12 w-12 rounded-md object-cover bg-gray-100" />
                      ) : (
                        <div className="h-12 w-12 rounded-md bg-orange-50 flex items-center justify-center">
                          <span className="text-orange-500 font-medium">{product.name.charAt(0)}</span>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                        <p className="text-sm text-gray-500">Rs {product.price} • {product.stock} in stock</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      {/* Custom Toggle */}
                      <button
                        onClick={() => toggleStock(product.id, product.inStock)}
                        className={`relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 ${
                          product.inStock ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      >
                        <span className="sr-only">Toggle stock status</span>
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 ${
                            product.inStock ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <button 
                        onClick={() => deleteProduct(product.id)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}
