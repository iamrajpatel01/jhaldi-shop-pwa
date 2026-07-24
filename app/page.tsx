"use client";

import AppShell from '@/components/AppShell';
import { useAuthStore } from '@/store/authStore';
import { ShoppingBag, TrendingUp, Package, Clock } from 'lucide-react';

export default function Dashboard() {
  const shop = useAuthStore((state) => state.shop);

  const metrics = [
    { name: 'Active Orders', value: '12', icon: ShoppingBag, change: '+2', changeType: 'positive' },
    { name: 'Today\'s Sales', value: 'Rs 15,200', icon: TrendingUp, change: '+15%', changeType: 'positive' },
    { name: 'Low Stock Items', value: '4', icon: Package, change: 'Requires attention', changeType: 'negative' },
    { name: 'Avg. Prep Time', value: '14 min', icon: Clock, change: '-2 min', changeType: 'positive' },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome back, {shop?.name}. Here's what's happening today.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map((item) => (
            <div
              key={item.name}
              className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden border border-gray-100"
            >
              <dt>
                <div className="absolute bg-orange-500 rounded-md p-3">
                  <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <p className="ml-16 text-sm font-medium text-gray-500 truncate">{item.name}</p>
              </dt>
              <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
                <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
                <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
                  <div className="text-sm">
                    <span
                      className={`font-medium ${
                        item.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {item.change}
                    </span>
                  </div>
                </div>
              </dd>
            </div>
          ))}
        </div>

        <div className="bg-white shadow rounded-lg p-6 border border-gray-100 mt-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h2>
          <p className="text-gray-500 text-sm">Real API integration for metrics and charts will be implemented in the next phase.</p>
        </div>
      </div>
    </AppShell>
  );
}
