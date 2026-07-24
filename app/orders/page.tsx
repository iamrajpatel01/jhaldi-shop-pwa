"use client";

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Loader2, Package, Clock, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

type OrderStatus = 'PLACED' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'RIDER_ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED';

interface OrderItem {
  id: string;
  quantity: number;
  product: { name: string; price: number };
}

interface Order {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: OrderItem[];
  customer: { name: string };
  rider?: { name: string; phoneNumber: string } | null;
}

export default function OrdersPage() {
  const shop = useAuthStore((state) => state.shop);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    if (!shop?.id) return;
    try {
      const response = await api.get(`/shops/${shop.id}/orders`);
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Poll every 10 seconds
    const interval = setInterval(fetchOrders, 10000);
    return () => clearInterval(interval);
  }, [shop?.id]);

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      // Optimistic update
      setOrders((prev) => 
        prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
      );
    } catch (error) {
      console.error('Failed to update status', error);
      alert('Failed to update order status');
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'PLACED': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'PREPARING': return 'bg-purple-100 text-purple-800';
      case 'READY': return 'bg-orange-100 text-orange-800';
      case 'RIDER_ASSIGNED': return 'bg-indigo-100 text-indigo-800';
      case 'PICKED_UP': return 'bg-teal-100 text-teal-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Group active orders vs historical
  const activeOrders = orders.filter(o => !['DELIVERED', 'CANCELLED'].includes(o.status));
  const historicalOrders = orders.filter(o => ['DELIVERED', 'CANCELLED'].includes(o.status));

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Orders Manager</h1>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span>Live Sync</span>
          </div>
        </div>

        {loading && orders.length === 0 ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active Orders Column */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900 border-b pb-2">Active Orders ({activeOrders.length})</h2>
              
              {activeOrders.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300">
                  <Package className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-500">No active orders right now.</p>
                </div>
              ) : (
                activeOrders.map(order => (
                  <div key={order.id} className="bg-white shadow rounded-lg p-5 border border-gray-100">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">Order #{order.id.split('-')[0]}</p>
                        <p className="text-xs text-gray-500 flex items-center mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>

                    <div className="border-t border-b py-3 my-3">
                      <p className="text-xs font-medium text-gray-500 mb-2">ITEMS</p>
                      <ul className="space-y-2">
                        {order.items.map(item => (
                          <li key={item.id} className="flex justify-between text-sm">
                            <span className="text-gray-900">{item.quantity}x {item.product.name}</span>
                            <span className="text-gray-500">Rs {item.product.price * item.quantity}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex justify-between mt-3 pt-3 border-t font-semibold text-sm">
                        <span>Total</span>
                        <span>Rs {order.totalAmount}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-col space-y-2">
                      {order.status === 'PLACED' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'CONFIRMED')}
                          className="w-full bg-blue-50 text-blue-600 border border-blue-200 py-2 rounded-md text-sm font-medium hover:bg-blue-100"
                        >
                          Confirm Order
                        </button>
                      )}
                      {order.status === 'CONFIRMED' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                          className="w-full bg-purple-50 text-purple-600 border border-purple-200 py-2 rounded-md text-sm font-medium hover:bg-purple-100"
                        >
                          Start Preparing
                        </button>
                      )}
                      {order.status === 'PREPARING' && (
                        <button 
                          onClick={() => updateOrderStatus(order.id, 'READY')}
                          className="w-full bg-orange-500 text-white py-2 rounded-md text-sm font-medium hover:bg-orange-600 shadow-sm"
                        >
                          Mark as Ready for Rider
                        </button>
                      )}
                      {order.status === 'READY' && (
                        <div className="text-center p-2 bg-gray-50 rounded-md border border-gray-100">
                          <p className="text-sm text-gray-600">Waiting for Rider Assignment...</p>
                        </div>
                      )}
                      {order.status === 'RIDER_ASSIGNED' && order.rider && (
                        <div className="text-center p-2 bg-indigo-50 rounded-md border border-indigo-100">
                          <p className="text-sm text-indigo-700">Rider {order.rider.name} is arriving.</p>
                          <p className="text-xs text-indigo-500">{order.rider.phoneNumber}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Historical Orders Column */}
            <div className="space-y-4">
              <h2 className="text-lg font-medium text-gray-900 border-b pb-2">Completed</h2>
              {historicalOrders.length === 0 ? (
                <p className="text-sm text-gray-500">No completed orders today.</p>
              ) : (
                historicalOrders.map(order => (
                  <div key={order.id} className="bg-white opacity-75 shadow-sm rounded-lg p-4 border border-gray-100 flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Order #{order.id.split('-')[0]}</p>
                      <p className="text-xs text-gray-500">{order.items.length} items • Rs {order.totalAmount}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status === 'DELIVERED' ? <CheckCircle className="w-3 h-3 mr-1"/> : null}
                      {order.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
