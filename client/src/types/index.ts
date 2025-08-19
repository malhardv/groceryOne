export interface Product {
  id: string;
  name: string;
  image: string;
  price: number;
  unit: string;
  category: string;
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Coupon {
  code: string;
  discount: number;
  type: 'percentage' | 'fixed';
}

export interface DeliveryPartner {
  id: string;
  name: string;
  rating: number;
  lastOrderTime?: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  discount: number;
  finalAmount: number;
  status: 'placed' | 'assigned' | 'delivered';
  timestamp: number;
  deliveryPartner?: DeliveryPartner;
  estimatedDelivery?: number;
}