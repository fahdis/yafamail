import { Component, Input, forwardRef, OnInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface DualListItem {
  id: string | number;
  label: string;
  subtitle?: string;
  icon?: string;
  metadata?: any;
}

@Component({
  selector: 'app-dual-list-selector',
  templateUrl: './dual-list-selector.component.html',
  styleUrls: ['./dual-list-selector.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DualListSelectorComponent),
      multi: true
    }
  ]
})
export class DualListSelectorComponent implements ControlValueAccessor, OnInit {
  @Input() label = 'Select Items';
  @Input() availableLabel = 'Available';
  @Input() selectedLabel = 'Selected';
  @Input() availableItems: DualListItem[] = [];
  @Input() searchable = true;
  @Input() height = '400px';
  @Input() helpText = '';

  selectedItems: DualListItem[] = [];
  availableSearchText = '';
  selectedSearchText = '';
  availableSelectedIds: Set<string | number> = new Set();
  selectedSelectedIds: Set<string | number> = new Set();

  private onChange: (value: (string | number)[]) => void = () => {};
  private onTouched: () => void = () => {};
  disabled = false;

  ngOnInit() {
    // Initialize
  }

  writeValue(value: (string | number)[]): void {
    if (!value || !Array.isArray(value)) {
      this.selectedItems = [];
      return;
    }

    // Move items from available to selected based on value
    this.selectedItems = this.availableItems.filter(item => value.includes(item.id));
  }

  registerOnChange(fn: (value: (string | number)[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  get filteredAvailableItems(): DualListItem[] {
    const selectedIds = new Set(this.selectedItems.map(item => item.id));
    let items = this.availableItems.filter(item => !selectedIds.has(item.id));

    if (this.availableSearchText) {
      const search = this.availableSearchText.toLowerCase();
      items = items.filter(item =>
        item.label.toLowerCase().includes(search) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(search))
      );
    }

    return items;
  }

  get filteredSelectedItems(): DualListItem[] {
    let items = this.selectedItems;

    if (this.selectedSearchText) {
      const search = this.selectedSearchText.toLowerCase();
      items = items.filter(item =>
        item.label.toLowerCase().includes(search) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(search))
      );
    }

    return items;
  }

  toggleAvailableSelection(itemId: string | number, event: MouseEvent): void {
    if (this.disabled) return;

    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      // Multi-select
      if (this.availableSelectedIds.has(itemId)) {
        this.availableSelectedIds.delete(itemId);
      } else {
        this.availableSelectedIds.add(itemId);
      }
    } else {
      // Single select
      this.availableSelectedIds.clear();
      this.availableSelectedIds.add(itemId);
    }
  }

  toggleSelectedSelection(itemId: string | number, event: MouseEvent): void {
    if (this.disabled) return;

    if (event.shiftKey || event.ctrlKey || event.metaKey) {
      // Multi-select
      if (this.selectedSelectedIds.has(itemId)) {
        this.selectedSelectedIds.delete(itemId);
      } else {
        this.selectedSelectedIds.add(itemId);
      }
    } else {
      // Single select
      this.selectedSelectedIds.clear();
      this.selectedSelectedIds.add(itemId);
    }
  }

  moveToSelected(): void {
    if (this.disabled || this.availableSelectedIds.size === 0) return;

    const itemsToMove = this.filteredAvailableItems.filter(item =>
      this.availableSelectedIds.has(item.id)
    );

    this.selectedItems = [...this.selectedItems, ...itemsToMove];
    this.availableSelectedIds.clear();
    this.emitChange();
  }

  moveToAvailable(): void {
    if (this.disabled || this.selectedSelectedIds.size === 0) return;

    this.selectedItems = this.selectedItems.filter(item =>
      !this.selectedSelectedIds.has(item.id)
    );

    this.selectedSelectedIds.clear();
    this.emitChange();
  }

  moveAllToSelected(): void {
    if (this.disabled) return;

    this.selectedItems = [...this.availableItems];
    this.availableSelectedIds.clear();
    this.emitChange();
  }

  moveAllToAvailable(): void {
    if (this.disabled) return;

    this.selectedItems = [];
    this.selectedSelectedIds.clear();
    this.emitChange();
  }

  selectAllAvailable(): void {
    if (this.disabled) return;

    this.availableSelectedIds.clear();
    this.filteredAvailableItems.forEach(item => {
      this.availableSelectedIds.add(item.id);
    });
  }

  deselectAllAvailable(): void {
    this.availableSelectedIds.clear();
  }

  selectAllSelected(): void {
    if (this.disabled) return;

    this.selectedSelectedIds.clear();
    this.filteredSelectedItems.forEach(item => {
      this.selectedSelectedIds.add(item.id);
    });
  }

  deselectAllSelected(): void {
    this.selectedSelectedIds.clear();
  }

  private emitChange(): void {
    const value = this.selectedItems.map(item => item.id);
    this.onChange(value);
    this.onTouched();
  }
}
