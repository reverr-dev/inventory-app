import { Component, inject, computed } from '@angular/core';
import { InventoryService } from '../../services/inventory';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyPipe, DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-reports',
  imports: [MatIconModule, CurrencyPipe, DecimalPipe],
  template: `
    <div class="p-8 space-y-8 max-w-7xl mx-auto">
      <header>
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Inventory Reports</h1>
        <p class="text-slate-500">Detailed insights and performance metrics for your stock.</p>
      </header>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Category Value Breakdown -->
        <div class="glass p-8 rounded-2xl">
          <h2 class="text-xl font-bold text-slate-900 mb-6">Value by Category</h2>
          <div class="space-y-6">
            @for (item of categoryValueBreakdown(); track item.id) {
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="font-semibold text-slate-700">{{ item.name }}</span>
                  <span class="font-bold text-slate-900">{{ item.value | currency }}</span>
                </div>
                <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full transition-all duration-1000"
                       [style.backgroundColor]="item.color"
                       [style.width.%]="item.percentage">
                  </div>
                </div>
                <p class="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  {{ item.percentage | number:'1.0-1' }}% of total value
                </p>
              </div>
            }
          </div>
        </div>

        <!-- Stock Status Summary -->
        <div class="glass p-8 rounded-2xl">
          <h2 class="text-xl font-bold text-slate-900 mb-6">Stock Health Summary</h2>
          <div class="grid grid-cols-2 gap-4">
            <div class="p-6 rounded-2xl bg-emerald-50 border border-emerald-100">
              <mat-icon class="text-emerald-600 mb-2">check_circle</mat-icon>
              <p class="text-sm text-emerald-700 font-medium">Healthy Stock</p>
              <h3 class="text-2xl font-bold text-emerald-900">{{ healthyCount() }}</h3>
              <p class="text-xs text-emerald-600 mt-1">Items above min. stock</p>
            </div>
            <div class="p-6 rounded-2xl bg-amber-50 border border-amber-100">
              <mat-icon class="text-amber-600 mb-2">warning</mat-icon>
              <p class="text-sm text-amber-700 font-medium">Low Stock</p>
              <h3 class="text-2xl font-bold text-amber-900">{{ lowStockCount() }}</h3>
              <p class="text-xs text-amber-600 mt-1">Items at or below min.</p>
            </div>
            <div class="p-6 rounded-2xl bg-red-50 border border-red-100">
              <mat-icon class="text-red-600 mb-2">error</mat-icon>
              <p class="text-sm text-red-700 font-medium">Out of Stock</p>
              <h3 class="text-2xl font-bold text-red-900">{{ outOfStockCount() }}</h3>
              <p class="text-xs text-red-600 mt-1">Items with zero stock</p>
            </div>
            <div class="p-6 rounded-2xl bg-blue-50 border border-blue-100">
              <mat-icon class="text-blue-600 mb-2">trending_up</mat-icon>
              <p class="text-sm text-blue-700 font-medium">High Value Items</p>
              <h3 class="text-2xl font-bold text-blue-900">{{ highValueCount() }}</h3>
              <p class="text-xs text-blue-600 mt-1">Items over $500</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Reports {
  inventory = inject(InventoryService);

  categoryValueBreakdown = computed(() => {
    const products = this.inventory.products();
    const categories = this.inventory.categories();
    const totalValue = this.inventory.stats().totalValue || 1;

    return categories.map(cat => {
      const catValue = products
        .filter(p => p.categoryId === cat.id)
        .reduce((acc, p) => acc + (p.price * p.stock), 0);
      
      return {
        id: cat.id,
        name: cat.name,
        color: cat.color,
        value: catValue,
        percentage: (catValue / totalValue) * 100
      };
    }).sort((a, b) => b.value - a.value);
  });

  healthyCount = computed(() => this.inventory.products().filter(p => p.stock > p.minStock).length);
  lowStockCount = computed(() => this.inventory.products().filter(p => p.stock <= p.minStock && p.stock > 0).length);
  outOfStockCount = computed(() => this.inventory.products().filter(p => p.stock === 0).length);
  highValueCount = computed(() => this.inventory.products().filter(p => p.price > 500).length);
}
