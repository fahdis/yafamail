import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';

export interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  children?: MenuItem[];
  badge?: string | number;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styles: []
})
export class SidebarComponent {
  @Input() isOpen = true;
  @Input() title = 'Menu';
  @Input() menuItems: MenuItem[] = [];
  @Output() itemClick = new EventEmitter<MenuItem>();

  expandedItems = new Set<string>();

  constructor(private router: Router) {}

  toggleSubmenu(item: MenuItem): void {
    if (this.expandedItems.has(item.label)) {
      this.expandedItems.delete(item.label);
    } else {
      this.expandedItems.add(item.label);
    }
  }

  onItemClick(item: MenuItem): void {
    this.itemClick.emit(item);
  }
}

