export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number; // in BDT
  image: string;
  rating: number;
  stock: number;
  featured: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  phone?: string;
  address?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: 'bKash' | 'Nagad' | 'Rocket' | 'Cash on Delivery';
  paymentStatus: 'Pending' | 'Paid' | 'Failed';
  shipmentStatus: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  address: string;
  phone: string;
  transactionId?: string;
  senderPhone?: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  stock: number;
}
