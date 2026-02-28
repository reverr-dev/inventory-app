import { Injectable, signal, computed, effect, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Product, Category, InventoryStats } from '../models/inventory';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {
  private readonly STORAGE_KEY_PRODUCTS = 'stockflow_products';
  private readonly STORAGE_KEY_CATEGORIES = 'stockflow_categories';
  private platformId = inject(PLATFORM_ID);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadFromStorage();
    } else {
      this.loadSeedData();
    }

    // Persist changes
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem(this.STORAGE_KEY_PRODUCTS, JSON.stringify(this.products()));
      }
    });
    effect(() => {
      if (isPlatformBrowser(this.platformId)) {
        localStorage.setItem(this.STORAGE_KEY_CATEGORIES, JSON.stringify(this.categories()));
      }
    });
  }

  private loadSeedData() {
    this.products.set([
      { id: '1', name: 'Premium Wireless Headphones', sku: 'WH-1000XM4', categoryId: '1', price: 349, stock: 15, minStock: 5, description: 'Industry leading noise canceling headphones', createdAt: Date.now() },
      { id: '2', name: 'Mechanical Keyboard', sku: 'KBD-80', categoryId: '1', price: 129, stock: 3, minStock: 10, description: 'RGB Mechanical Keyboard with Brown Switches', createdAt: Date.now() },
      { id: '3', name: 'Ergonomic Office Chair', sku: 'CH-ERG-01', categoryId: '2', price: 299, stock: 8, minStock: 5, description: 'High-back ergonomic chair with lumbar support', createdAt: Date.now() },
      { id: '4', name: '4K Monitor 27"', sku: 'MON-4K-27', categoryId: '1', price: 449, stock: 12, minStock: 5, description: 'Ultra HD IPS Monitor', createdAt: Date.now() },
      { id: '5', name: 'Smart Watch Series 7', sku: 'SW-S7-BLK', categoryId: '1', price: 399, stock: 2, minStock: 5, description: 'Advanced fitness tracking and health monitoring', createdAt: Date.now() },
    ]);

    this.categories.set([
      { id: '1', name: 'Electronics', description: 'Gadgets and hardware', color: '#3b82f6' },
      { id: '2', name: 'Furniture', description: 'Office and home furniture', color: '#10b981' },
      { id: '3', name: 'Accessories', description: 'Small add-ons and peripherals', color: '#f59e0b' },
    ]);
  }

  private loadFromStorage() {
    const storedProducts = localStorage.getItem(this.STORAGE_KEY_PRODUCTS);
    const storedCategories = localStorage.getItem(this.STORAGE_KEY_CATEGORIES);

    if (storedProducts) {
      this.products.set(JSON.parse(storedProducts));
    } else {
      this.loadSeedData();
    }

    if (storedCategories) {
      this.categories.set(JSON.parse(storedCategories));
    } else if (this.categories().length === 0) {
      this.categories.set([
        { id: '1', name: 'Electronics', description: 'Gadgets and hardware', color: '#3b82f6' },
        { id: '2', name: 'Furniture', description: 'Office and home furniture', color: '#10b981' },
        { id: '3', name: 'Accessories', description: 'Small add-ons and peripherals', color: '#f59e0b' },
      ]);
    }
  }

  stats = computed<InventoryStats>(() => {
    const prods = this.products();
    const cats = this.categories();
    return {
      totalProducts: prods.length,
      totalCategories: cats.length,
      lowStockItems: prods.filter(p => p.stock <= p.minStock).length,
      totalValue: prods.reduce((acc, p) => acc + (p.price * p.stock), 0)
    };
  });

  addProduct(product: Omit<Product, 'id' | 'createdAt'>) {
    const newProduct: Product = {
      ...product,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now()
    };
    this.products.update(p => [...p, newProduct]);
  }

  updateProduct(id: string, updates: Partial<Product>) {
    this.products.update(prods => prods.map(p => p.id === id ? { ...p, ...updates } : p));
  }

  deleteProduct(id: string) {
    this.products.update(prods => prods.filter(p => p.id !== id));
  }

  addCategory(category: Omit<Category, 'id'>) {
    const newCategory: Category = {
      ...category,
      id: Math.random().toString(36).substring(2, 9)
    };
    this.categories.update(c => [...c, newCategory]);
  }

  updateCategory(id: string, updates: Partial<Category>) {
    this.categories.update(cats => cats.map(c => c.id === id ? { ...c, ...updates } : c));
  }

  deleteCategory(id: string) {
    // Also remove products in this category or set to uncategorized?
    // For now just delete category
    this.categories.update(cats => cats.filter(c => c.id !== id));
  }
}
