import { Component, inject, signal } from '@angular/core';
import { InventoryService } from '../../services/inventory';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Category } from '../../models/inventory';

@Component({
  selector: 'app-categories',
  imports: [MatIconModule, ReactiveFormsModule],
  template: `
    <div class="p-8 space-y-8 max-w-7xl mx-auto">
      <header class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-slate-900">Categories</h1>
          <p class="text-slate-500">Organize your products into logical groups.</p>
        </div>
        <button 
          (click)="openModal()"
          class="inline-flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all shadow-md hover:shadow-lg active:scale-95"
        >
          <mat-icon>add</mat-icon>
          Add Category
        </button>
      </header>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (cat of inventory.categories(); track cat.id) {
          <div class="glass p-6 rounded-2xl card-hover group">
            <div class="flex items-start justify-between mb-4">
              <div class="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg"
                   [style.backgroundColor]="cat.color">
                <mat-icon>category</mat-icon>
              </div>
              <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button (click)="editCategory(cat)" class="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                  <mat-icon class="text-sm">edit</mat-icon>
                </button>
                <button (click)="deleteCategory(cat.id)" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                  <mat-icon class="text-sm">delete</mat-icon>
                </button>
              </div>
            </div>
            
            <h3 class="text-xl font-bold text-slate-900 mb-1">{{ cat.name }}</h3>
            <p class="text-sm text-slate-500 mb-6 line-clamp-2">{{ cat.description }}</p>
            
            <div class="flex items-center justify-between pt-4 border-t border-slate-100">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Products</span>
              <span class="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm font-bold">
                {{ getProductCount(cat.id) }}
              </span>
            </div>
          </div>
        }
      </div>

      <!-- Modal -->
      @if (isModalOpen()) {
        <div class="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div class="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden">
            <div class="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 class="text-xl font-bold text-slate-900">{{ editingCategory() ? 'Edit Category' : 'Add Category' }}</h2>
              <button (click)="isModalOpen.set(false)" class="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            
            <form [formGroup]="categoryForm" (ngSubmit)="saveCategory()" class="p-8 space-y-6">
              <div class="space-y-1.5">
                <label for="cat-name" class="text-sm font-semibold text-slate-700">Category Name</label>
                <input id="cat-name" type="text" formControlName="name" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all">
              </div>

              <div class="space-y-1.5">
                <span class="text-sm font-semibold text-slate-700">Color Theme</span>
                <div class="flex gap-3">
                  @for (color of colorPresets; track color) {
                    <button 
                      type="button"
                      (click)="categoryForm.patchValue({color})"
                      class="w-8 h-8 rounded-full border-2 transition-all"
                      [style.backgroundColor]="color"
                      [class.border-slate-900]="categoryForm.get('color')?.value === color"
                      [class.border-transparent]="categoryForm.get('color')?.value !== color"
                      [class.scale-110]="categoryForm.get('color')?.value === color"
                      [attr.aria-label]="'Select color ' + color"
                    >
                      <span class="sr-only">Select color {{ color }}</span>
                    </button>
                  }
                </div>
              </div>

              <div class="space-y-1.5">
                <label for="cat-desc" class="text-sm font-semibold text-slate-700">Description</label>
                <textarea id="cat-desc" formControlName="description" rows="3" class="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition-all resize-none"></textarea>
              </div>

              <div class="pt-4 flex gap-3">
                <button type="button" (click)="isModalOpen.set(false)" class="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-all">
                  Cancel
                </button>
                <button type="submit" [disabled]="categoryForm.invalid" class="flex-1 px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all shadow-md">
                  {{ editingCategory() ? 'Update' : 'Save' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `
})
export class Categories {
  inventory = inject(InventoryService);
  fb = inject(FormBuilder);

  isModalOpen = signal(false);
  editingCategory = signal<Category | null>(null);
  colorPresets = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

  categoryForm: FormGroup = this.fb.group({
    name: ['', Validators.required],
    description: [''],
    color: ['#3b82f6', Validators.required]
  });

  getProductCount(id: string) {
    return this.inventory.products().filter(p => p.categoryId === id).length;
  }

  openModal() {
    this.editingCategory.set(null);
    this.categoryForm.reset({ color: '#3b82f6' });
    this.isModalOpen.set(true);
  }

  editCategory(cat: Category) {
    this.editingCategory.set(cat);
    this.categoryForm.patchValue(cat);
    this.isModalOpen.set(true);
  }

  saveCategory() {
    if (this.categoryForm.invalid) return;
    const data = this.categoryForm.value;
    const editing = this.editingCategory();

    if (editing) {
      this.inventory.updateCategory(editing.id, data);
    } else {
      this.inventory.addCategory(data);
    }
    this.isModalOpen.set(false);
  }

  deleteCategory(id: string) {
    if (confirm('Are you sure? This will not delete products but they will become uncategorized.')) {
      this.inventory.deleteCategory(id);
    }
  }
}
