import { create } from 'zustand';

interface Shop {
  id: string;
  name: string;
  phoneNumber: string;
}

interface AuthState {
  token: string | null;
  shop: Shop | null;
  isAuthenticated: boolean;
  login: (token: string, shop: Shop) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: typeof window !== 'undefined' ? localStorage.getItem('shop_jwt') : null,
  shop: typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('shop_data') || 'null') : null,
  isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('shop_jwt') : false,
  
  login: (token, shop) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('shop_jwt', token);
      localStorage.setItem('shop_data', JSON.stringify(shop));
    }
    set({ token, shop, isAuthenticated: true });
  },
  
  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('shop_jwt');
      localStorage.removeItem('shop_data');
    }
    set({ token: null, shop: null, isAuthenticated: false });
    window.location.href = '/login';
  },
}));
