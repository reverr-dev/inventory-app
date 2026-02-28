import { Component, inject, ElementRef, viewChild, effect, AfterViewInit, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { InventoryService } from '../../services/inventory';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyPipe } from '@angular/common';
import * as d3 from 'd3';

@Component({
  selector: 'app-dashboard',
  imports: [MatIconModule, CurrencyPipe],
  template: `
    <!-- ... template same ... -->
    <div class="p-8 space-y-8 max-w-7xl mx-auto">
      <!-- Header -->
      <header class="flex flex-col gap-1">
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Dashboard Overview</h1>
        <p class="text-slate-500">Welcome back! Here's what's happening with your inventory today.</p>
      </header>

      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        @let stats = inventory.stats();
        
        @if (isLoading()) {
          @for (i of [1,2,3,4]; track i) {
            <div class="glass p-6 rounded-2xl animate-pulse">
              <div class="flex justify-between">
                <div class="space-y-3">
                  <div class="h-3 w-24 bg-slate-200 rounded"></div>
                  <div class="h-8 w-16 bg-slate-200 rounded"></div>
                </div>
                <div class="w-12 h-12 bg-slate-100 rounded-xl"></div>
              </div>
            </div>
          }
        } @else {
          <div class="glass p-6 rounded-2xl card-hover flex items-start justify-between">
            <div>
              <p class="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Products</p>
              <h3 class="text-3xl font-bold mt-1">{{ stats.totalProducts }}</h3>
            </div>
            <div class="p-3 bg-blue-50 text-blue-600 rounded-xl">
              <mat-icon>inventory</mat-icon>
            </div>
          </div>

          <div class="glass p-6 rounded-2xl card-hover flex items-start justify-between">
            <div>
              <p class="text-sm font-medium text-slate-500 uppercase tracking-wider">Categories</p>
              <h3 class="text-3xl font-bold mt-1">{{ stats.totalCategories }}</h3>
            </div>
            <div class="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <mat-icon>category</mat-icon>
            </div>
          </div>

          <div class="glass p-6 rounded-2xl card-hover flex items-start justify-between">
            <div>
              <p class="text-sm font-medium text-slate-500 uppercase tracking-wider">Low Stock</p>
              <h3 class="text-3xl font-bold mt-1" [class.text-red-600]="stats.lowStockItems > 0">
                {{ stats.lowStockItems }}
              </h3>
            </div>
            <div class="p-3 bg-red-50 text-red-600 rounded-xl">
              <mat-icon>warning</mat-icon>
            </div>
          </div>

          <div class="glass p-6 rounded-2xl card-hover flex items-start justify-between">
            <div>
              <p class="text-sm font-medium text-slate-500 uppercase tracking-wider">Inventory Value</p>
              <h3 class="text-3xl font-bold mt-1">{{ stats.totalValue | currency }}</h3>
            </div>
            <div class="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <mat-icon>payments</mat-icon>
            </div>
          </div>
        }
      </div>

      <!-- Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Category Distribution -->
        <div class="lg:col-span-2 glass p-8 rounded-2xl">
          <div class="flex items-center justify-between mb-8">
            <h2 class="text-xl font-bold text-slate-900">Category Distribution</h2>
            <div class="flex items-center gap-2 text-sm text-slate-500">
              <span class="w-3 h-3 rounded-full bg-blue-500"></span>
              Stock Level
            </div>
          </div>
          @if (isLoading()) {
            <div class="w-full h-80 bg-slate-50 rounded-xl animate-pulse"></div>
          } @else {
            <div #barChartContainer class="w-full h-80"></div>
          }
        </div>

        <!-- Recent Activity / Alerts -->
        <div class="glass p-8 rounded-2xl flex flex-col">
          <h2 class="text-xl font-bold text-slate-900 mb-6">Low Stock Alerts</h2>
          <div class="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
            @for (product of lowStockProducts(); track product.id) {
              <div class="flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 group hover:border-red-200 transition-colors">
                <div class="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                  <mat-icon>priority_high</mat-icon>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-semibold text-slate-900 truncate">{{ product.name }}</p>
                  <p class="text-xs text-slate-500">Only {{ product.stock }} left in stock</p>
                </div>
                <div class="text-right">
                  <span class="text-xs font-bold text-red-600 px-2 py-1 bg-red-50 rounded-full">
                    Critical
                  </span>
                </div>
              </div>
            } @empty {
              <div class="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
                <mat-icon class="scale-150">check_circle</mat-icon>
                <p>All stock levels are healthy</p>
              </div>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar {
      width: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: #e2e8f0;
      border-radius: 10px;
    }
  `]
})
export class Dashboard implements AfterViewInit {
  inventory = inject(InventoryService);
  platformId = inject(PLATFORM_ID);
  barChartContainer = viewChild<ElementRef>('barChartContainer');
  isLoading = signal(true);

  lowStockProducts = () => this.inventory.products().filter(p => p.stock <= p.minStock);

  constructor() {
    // Simulate loading
    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => this.isLoading.set(false), 800);
    } else {
      this.isLoading.set(false);
    }

    effect(() => {
      this.inventory.products(); // Trigger on product changes
      if (!this.isLoading() && isPlatformBrowser(this.platformId)) {
        setTimeout(() => this.renderChart(), 0);
      }
    });
  }

  ngAfterViewInit() {
    if (!this.isLoading() && isPlatformBrowser(this.platformId)) {
      this.renderChart();
    }
  }

  private renderChart() {
    const container = this.barChartContainer();
    if (!container) return;

    const element = container.nativeElement;
    d3.select(element).selectAll('*').remove();

    const data = this.inventory.categories().map(cat => ({
      name: cat.name,
      value: this.inventory.products()
        .filter(p => p.categoryId === cat.id)
        .reduce((acc, p) => acc + p.stock, 0)
    }));

    if (data.length === 0) return;

    const margin = { top: 20, right: 30, bottom: 40, left: 40 };
    const width = element.clientWidth - margin.left - margin.right;
    const height = element.clientHeight - margin.top - margin.bottom;

    const svg = d3.select(element)
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .range([0, width])
      .domain(data.map(d => d.name))
      .padding(0.3);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) || 10])
      .range([height, 0]);

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('class', 'text-slate-500 text-xs');

    svg.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .selectAll('text')
      .attr('class', 'text-slate-500 text-xs');

    svg.selectAll('rect')
      .data(data)
      .enter()
      .append('rect')
      .attr('x', d => x(d.name)!)
      .attr('y', height)
      .attr('width', x.bandwidth())
      .attr('height', 0)
      .attr('fill', '#3b82f6')
      .attr('rx', 6)
      .transition()
      .duration(800)
      .attr('y', d => y(d.value))
      .attr('height', d => height - y(d.value));
  }
}
