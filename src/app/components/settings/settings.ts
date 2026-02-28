import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-settings',
  imports: [MatIconModule],
  template: `
    <!-- ... template remains same ... -->
    <div class="p-8 space-y-8 max-w-3xl mx-auto">
      <header>
        <h1 class="text-3xl font-bold tracking-tight text-slate-900">Settings</h1>
        <p class="text-slate-500">Configure your system preferences and user profile.</p>
      </header>

      <div class="space-y-6">
        <div class="glass p-8 rounded-2xl space-y-6">
          <h2 class="text-xl font-bold text-slate-900">General Preferences</h2>
          
          <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div class="flex items-center gap-4">
              <div class="p-2 bg-blue-100 text-blue-600 rounded-lg">
                <mat-icon>notifications</mat-icon>
              </div>
              <div>
                <p class="font-semibold text-slate-900">Low Stock Notifications</p>
                <p class="text-xs text-slate-500">Receive alerts when items fall below minimum stock</p>
              </div>
            </div>
            <div class="w-12 h-6 bg-brand-500 rounded-full relative cursor-pointer">
              <div class="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
            </div>
          </div>

          <div class="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100">
            <div class="flex items-center gap-4">
              <div class="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                <mat-icon>dark_mode</mat-icon>
              </div>
              <div>
                <p class="font-semibold text-slate-900">Dark Mode</p>
                <p class="text-xs text-slate-500">Switch between light and dark themes</p>
              </div>
            </div>
            <div class="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
              <div class="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
            </div>
          </div>
        </div>

        <div class="glass p-8 rounded-2xl space-y-6">
          <h2 class="text-xl font-bold text-slate-900">Data Management</h2>
          <p class="text-sm text-slate-500">Export your inventory data or reset the system to factory defaults.</p>
          
          <div class="flex gap-4">
            <button class="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
              <mat-icon>download</mat-icon>
              Export CSV
            </button>
            <button (click)="resetData()" class="flex-1 px-6 py-3 bg-red-50 text-red-600 rounded-xl font-semibold hover:bg-red-100 transition-all flex items-center justify-center gap-2">
              <mat-icon>delete_forever</mat-icon>
              Reset Data
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class Settings {
  private platformId = inject(PLATFORM_ID);

  resetData() {
    if (!isPlatformBrowser(this.platformId)) return;

    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
      localStorage.clear();
      window.location.reload();
    }
  }
}
