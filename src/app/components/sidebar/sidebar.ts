import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <aside 
      class="h-screen bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col border-r border-slate-800"
      [class.w-64]="!isCollapsed()"
      [class.w-20]="isCollapsed()"
    >
      <!-- Logo -->
      <div class="h-16 flex items-center px-6 border-b border-slate-800 shrink-0 overflow-hidden">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center shrink-0">
            <mat-icon class="text-white">inventory_2</mat-icon>
          </div>
          <span class="font-bold text-white text-xl tracking-tight transition-opacity duration-300"
                [class.opacity-0]="isCollapsed()"
                [class.hidden]="isCollapsed()">
            StockFlow
          </span>
        </div>
      </div>

      <!-- Nav Links -->
      <nav class="flex-1 py-6 px-3 space-y-1 overflow-y-auto custom-scrollbar">
        @for (item of navItems; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-slate-800 text-white"
            [routerLinkActiveOptions]="{exact: item.path === '/'}"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 hover:bg-slate-800 hover:text-white group relative"
          >
            <mat-icon class="shrink-0">{{ item.icon }}</mat-icon>
            <span class="font-medium transition-all duration-300 whitespace-nowrap"
                  [class.opacity-0]="isCollapsed()"
                  [class.translate-x-4]="isCollapsed()">
              {{ item.label }}
            </span>
            
            <!-- Tooltip for collapsed state -->
            @if (isCollapsed()) {
              <div class="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap">
                {{ item.label }}
              </div>
            }
          </a>
        }
      </nav>

      <!-- Footer / Collapse Toggle -->
      <div class="p-4 border-t border-slate-800">
        <button 
          (click)="toggleCollapse()"
          class="w-full flex items-center justify-center gap-3 p-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white"
        >
          <mat-icon>{{ isCollapsed() ? 'chevron_right' : 'chevron_left' }}</mat-icon>
          <span class="text-sm font-medium" [class.hidden]="isCollapsed()">Collapse Sidebar</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar {
      width: 4px;
    }
    .custom-scrollbar::-webkit-scrollbar-track {
      background: transparent;
    }
    .custom-scrollbar::-webkit-scrollbar-thumb {
      background: #334155;
      border-radius: 10px;
    }
  `]
})
export class Sidebar {
  isCollapsed = signal(false);

  navItems = [
    { path: '/', label: 'Dashboard', icon: 'dashboard' },
    { path: '/products', label: 'Products', icon: 'inventory' },
    { path: '/categories', label: 'Categories', icon: 'category' },
    { path: '/reports', label: 'Reports', icon: 'bar_chart' },
    { path: '/settings', label: 'Settings', icon: 'settings' },
  ];

  toggleCollapse() {
    this.isCollapsed.update(v => !v);
  }
}
