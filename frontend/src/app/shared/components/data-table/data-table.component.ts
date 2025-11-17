import { Component, Input, Output, EventEmitter, TemplateRef } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  template?: TemplateRef<any>;
  width?: string;
}

export interface TableAction {
  label: string;
  icon?: string;
  action: (row: any) => void;
  variant?: 'primary' | 'secondary' | 'danger';
  condition?: (row: any) => boolean;
}

@Component({
  selector: 'app-data-table',
  templateUrl: './data-table.component.html',
  styles: []
})
export class DataTableComponent {
  @Input() data: any[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() actions: TableAction[] = [];
  @Input() title = '';
  @Input() showSearch = true;
  @Input() showPagination = true;
  @Input() pageSize = 10;
  @Input() sortable = true;

  @Output() rowClick = new EventEmitter<any>();
  @Output() sortChange = new EventEmitter<{ column: string; direction: 'asc' | 'desc' }>();

  searchTerm = '';
  currentPage = 1;
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  Math = Math;

  get filteredData(): any[] {
    let result = [...this.data];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(row =>
        this.columns.some(column => {
          const value = this.getCellValue(row, column.key);
          return value?.toString().toLowerCase().includes(term);
        })
      );
    }

    // Apply sorting
    if (this.sortColumn && this.sortable) {
      result.sort((a, b) => {
        const aValue = this.getCellValue(a, this.sortColumn);
        const bValue = this.getCellValue(b, this.sortColumn);
        
        if (aValue === bValue) return 0;
        
        const comparison = aValue > bValue ? 1 : -1;
        return this.sortDirection === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }

  get totalPages(): number {
    return Math.ceil(this.filteredData.length / this.pageSize);
  }

  get paginatedData(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredData.slice(start, end);
  }

  getCellValue(row: any, key: string): any {
    return key.split('.').reduce((obj, k) => obj?.[k], row);
  }

  onSearchChange(): void {
    this.currentPage = 1; // Reset to first page on search
  }

  onSort(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.sortChange.emit({ column: this.sortColumn, direction: this.sortDirection });
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  getRowActions(row: any): TableAction[] {
    return this.actions.filter(action => !action.condition || action.condition(row));
  }

  getActionButtonClass(variant: string = 'primary'): string {
    const base = [
      'inline-flex items-center justify-center',
      'w-9 h-9 rounded-full border text-sm font-semibold',
      'transition-all duration-200 shadow-sm hover:shadow-lg',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2'
    ].join(' ');

    const variants = {
      primary: 'bg-gradient-to-r from-primary-500 via-primary-600 to-primary-700 text-white border-transparent focus-visible:ring-primary-300',
      secondary: 'bg-white/80 dark:bg-gray-800/70 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-white dark:hover:bg-gray-800 focus-visible:ring-gray-300',
      danger: 'bg-gradient-to-r from-rose-500 via-rose-600 to-rose-700 text-white border-transparent focus-visible:ring-rose-300',
    };

    return `${base} ${variants[variant as keyof typeof variants] || variants.primary}`;
  }
}

