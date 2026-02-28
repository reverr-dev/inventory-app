export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  price: number;
  stock: number;
  minStock: number;
  description: string;
  imageUrl?: string;
  createdAt: number;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface InventoryStats {
  totalProducts: number;
  totalCategories: number;
  lowStockItems: number;
  totalValue: number;
}
