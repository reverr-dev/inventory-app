import { Component, inject, signal, computed } from '@angular/core';
import { InventoryService } from '../../services/inventory';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Product } from '../../models/inventory';
import { animate } from 'motion';

@Component({
  selector: 'app-products',
  imports: [MatIconModule, CurrencyPipe, ReactiveFormsModule],
  template: `
    <div class="p-8 space-y-8 max-w-7xl mx-auto">
      <!-- Header -->
      <header class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-slate-900">Products</h1>
          <p class="text-slate-500">Manage your inventory items, stock levels, and pricing.</p>
        </div>
        <button 
          (click)="openModal()"
          class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all shadow-md hover:shadow-lg active:scale-95"
        >
          <mat-icon>add</mat-icon>
          Add Product
        </button>
      </header>

      <!-- Filters & Search -->
      <div class="glass p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
        <div class="relative flex-1 w-full">
          <mat-icon class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</mat-icon>
          <input 
            type="text" 
            placeholder="Search products by name or SKU..." 
            class="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            [value]="searchQuery()"
            (input)="updateSearch($event)"
            aria-label="Search products"
          >
        </div>
        <div class="flex items-center gap-2 w-full md:w-auto">
          <select 
            class="flex-1 md:w-48 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
            (change)="updateCategoryFilter($event)"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            @for (cat of inventory.categories(); track cat.id) {
              <option [value]="cat.id">{{ cat.name }}</option>
            }
          </select>
          <div class="flex bg-slate-100 p-1 rounded-xl">
            <button 
              (click)="viewMode.set('table')"
              class="p-2 rounded-lg transition-all"
              [class.bg-white]="viewMode() === 'table'"
              [class.shadow-sm]="viewMode() === 'table'"
              [class.text-slate-900]="viewMode() === 'table'"
              [class.text-slate-500]="viewMode() !== 'table'"
              aria-label="Table view"
            >
              <mat-icon>list</mat-icon>
            </button>
            <button 
              (click)="viewMode.set('grid')"
              class="p-2 rounded-lg transition-all"
              [class.bg-white]="viewMode() === 'grid'"
              [class.shadow-sm]="viewMode() === 'grid'"
              [class.text-slate-900]="viewMode() === 'grid'"
              [class.text-slate-500]="viewMode() !== 'grid'"
              aria-label="Grid view"
            >
              <mat-icon>grid_view</mat-icon>
            </button>
          </div>
        </div>
      </div>

      <!-- Content -->
      @if (viewMode() === 'table') {
        <div class="glass rounded-2xl overflow-hidden">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50 border-b border-slate-100">
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SKU</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Price</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Stock</th>
                <th class="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (product of filteredProducts(); track product.id) {
                <tr class="hover:bg-slate-50/50 transition-colors group">
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                        <mat-icon>image</mat-icon>
                      </div>
                      <div>
                        <p class="font-semibold text-slate-900">{{ product.name }}</p>
                        <p class="text-xs text-slate-500 truncate max-w-[200px]">{{ product.description }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4">
                    <span class="px-2.5 py-1 rounded-full text-xs font-medium" 
                          [style.backgroundColor]="getCategoryColor(product.categoryId) + '20'"
                          [style.color]="getCategoryColor(product.categoryId)">
                      {{ getCategoryName(product.categoryId) }}
                    </span>
                  </td>
                  <td class="px-6 py-4 font-mono text-xs text-slate-500">{{ product.sku }}</td>
                  <td class="px-6 py-4 font-medium text-slate-900">{{ product.price | currency }}</td>
                  <td class="px-6 py-4 text-center">
                    <div class="flex flex-col items-center gap-1">
                      <span class="font-bold" [class.text-red-600]="product.stock <= product.minStock">
                        {{ product.stock }}
                      </span>
                      <div class="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div class="h-full transition-all duration-500"
                             [class.bg-red-500]="product.stock <= product.minStock"
                             [class.bg-brand-500]="product.stock > product.minStock"
                             [style.width.%]="(product.stock / (product.minStock * 3)) * 100">
                        </div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button (click)="editProduct(product)" class="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" aria-label="Edit product">
                        <mat-icon>edit</mat-icon>
                      </button>
                      <button (click)="deleteProduct(product.id)" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" aria-label="Delete product">
                        <mat-icon>delete</mat-icon>
                      </button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="px-6 py-12 text-center text-slate-400">
                    <mat-icon class="scale-150 mb-2">search_off</mat-icon>
                    <p>No products found matching your criteria</p>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          @for (product of filteredProducts(); track product.id) {
            <div class="glass p-5 rounded-2xl card-hover group relative">
              <div class="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                 <button (click)="editProduct(product)" class="p-2 bg-white/90 backdrop-blur shadow-sm text-slate-600 hover:text-blue-600 rounded-lg transition-all" aria-label="Edit product">
                  <mat-icon class="text-sm">edit</mat-icon>
                </button>
                <button (click)="deleteProduct(product.id)" class="p-2 bg-white/90 backdrop-blur shadow-sm text-slate-600 hover:text-red-600 rounded-lg transition-all" aria-label="Delete product">
                  <mat-icon class="text-sm">delete</mat-icon>
                </button>
              </div>
              <div class="aspect-square rounded-xl bg-slate-100 mb-4 flex items-center justify-center text-slate-300">
                <mat-icon class="scale-[2]">image</mat-icon>
              </div>
              <div class="space-y-2">
                <div class="flex items-start justify-between gap-2">
                  <h3 class="font-bold text-slate-900 truncate">{{ product.name }}</h3>
                  <span class="text-lg font-bold text-brand-600">{{ product.price | currency }}</span>
                </div>
                <p class="text-xs text-slate-500 line-clamp-2">{{ product.description }}</p>
                <div class="pt-4 flex items-center justify-between border-t border-slate-100">
                  <span class="text-xs font-mono text-slate-400">{{ product.sku }}</span>
                  <div class="flex items-center gap-2">
                    <span class="text-xs font-medium text-slate-500">Stock:</span>
                    <span class="text-sm font-bold" [class.text-red-600]="product.stock <= product.minStock">
                      {{ product.stock }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Modal -->
      @if (isModalOpen()) {
        <div id="modal-backdrop" class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div id="modal-content" class="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 class="text-xl font-bold text-slate-900">{{ editingProduct() ? 'Edit Product' : 'Add New Product' }}</h2>
              <button (click)="closeModal()" class="p-2 hover:bg-slate-200 rounded-full transition-colors" aria-label="Close modal">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            
            <form [formGroup]="productForm" (ngSubmit)="saveProduct()" class="p-8 space-y-6">
              <div class="grid grid-cols-2 gap-4">
                <div class="col-span-2 space-y-1.5">
                  <label for="prod-name" class="text-sm font-semibold text-slate-700">Product Name</label>
                  <input id="prod-name" type="text" formControlName="name" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
                </div>
                
                <div class="space-y-1.5">
                  <label for="prod-sku" class="text-sm font-semibold text-slate-700">SKU</label>
                  <input id="prod-sku" type="text" formControlName="sku" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
                </div>

                <div class="space-y-1.5">
                  <label for="prod-cat" class="text-sm font-semibold text-slate-700">Category</label>
                  <select id="prod-cat" formControlName="categoryId" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
                    @for (cat of inventory.categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                <div class="space-y-1.5">
                  <label for="prod-price" class="text-sm font-semibold text-slate-700">Price ($)</label>
                  <input id="prod-price" type="number" formControlName="price" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
                </div>

                <div class="space-y-1.5">
                  <label for="prod-stock" class="text-sm font-semibold text-slate-700">Initial Stock</label>
                  <input id="prod-stock" type="number" formControlName="stock" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
                </div>

                <div class="space-y-1.5">
                  <label for="prod-min" class="text-sm font-semibold text-slate-700">Min. Stock Alert</label>
                  <input id="prod-min" type="number" formControlName="minStock" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
                </div>
              </div>

              <div class="space-y-1.5">
                <label for="prod-desc" class="text-sm font-semibold text-slate-700">Description</label>
                <textarea id="prod-desc" formControlName="description" rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all resize-none"></textarea>
              </div>

              <div class="pt-4 flex gap-3">
                <button type="button" (click)="closeModal()" class="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-all">
                  Cancel
                </button>
                <button type="submit" [disabled]="productForm.invalid" class="flex-1 px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed">
                  {{ editingProduct() ? 'Update' : 'Save' }} Product
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `
})
export class Products {
  inventory = inject(InventoryService);
  fb = inject(FormBuilder);

  viewMode = signal<'table' | 'grid'>('table');
  searchQuery = signal('');
  categoryFilter = signal('');
  isModalOpen = signal(false);
  editingProduct = signal<Product | null>(null);

  productForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    sku: ['', Validators.required],
    categoryId: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    minStock: [5, [Validators.required, Validators.min(0)]],
    description: ['']
  });

  filteredProducts = computed(() => {
    let prods = this.inventory.products();
    const query = this.searchQuery().toLowerCase();
    const catId = this.categoryFilter();

    if (query) {
      prods = prods.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.sku.toLowerCase().includes(query)
      );
    }

    if (catId) {
      prods = prods.filter(p => p.categoryId === catId);
    }

    return prods;
  });

  updateSearch(event: Event) {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  updateCategoryFilter(event: Event) {
    this.categoryFilter.set((event.target as HTMLSelectElement).value);
  }

  getCategoryName(id: string) {
    return this.inventory.categories().find(c => c.id === id)?.name || 'Uncategorized';
  }

  getCategoryColor(id: string) {
    return this.inventory.categories().find(c => c.id === id)?.color || '#94a3b8';
  }

  openModal() {
    this.editingProduct.set(null);
    this.productForm.reset({ price: 0, stock: 0, minStock: 5 });
    this.isModalOpen.set(true);
    setTimeout(() => {
      animate('#modal-content', { opacity: [0, 1], scale: [0.9, 1] }, { duration: 0.3 });
    });
  }

  editProduct(product: Product) {
    this.editingProduct.set(product);
    this.productForm.patchValue(product);
    this.isModalOpen.set(true);
    setTimeout(() => {
      animate('#modal-content', { opacity: [0, 1], scale: [0.9, 1] }, { duration: 0.3 });
    });
  }

  closeModal() {
    animate('#modal-content', { opacity: 0, scale: 0.9 }, { duration: 0.2 }).then(() => {
      this.isModalOpen.set(false);
    });
  }

  saveProduct() {
    if (this.productForm.invalid) return;

    const productData = this.productForm.value;
    const editing = this.editingProduct();

    if (editing) {
      this.inventory.updateProduct(editing.id, productData);
    } else {
      this.inventory.addProduct(productData);
    }

    this.closeModal();
  }

  deleteProduct(id: string) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.inventory.deleteProduct(id);
    }
  }
}
