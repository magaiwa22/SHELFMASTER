export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  size?: string;
  imageUrl?: string;
  "data-ai-hint"?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  username: string;
  password?: string; // Should be hashed in a real app
  role: 'admin' | 'cashier';
  lastLogin?: string;
}

export type PaymentMethod = "cash" | "mpesa";

export interface Sale {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
}

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  date: string;
  change: number;
  newStock: number;
  type: 'sale' | 'restock' | 'initial';
}
