import { Component, Input, forwardRef, OnInit, HostListener, ElementRef, ViewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface MultiSelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  group?: string;
}

@Component({
  selector: 'app-multi-select',
  templateUrl: './multi-select.component.html',
  styleUrls: ['./multi-select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiSelectComponent),
      multi: true
    }
  ]
})
export class MultiSelectComponent implements ControlValueAccessor, OnInit {
  @Input() options: MultiSelectOption[] = [];
  @Input() label = '';
  @Input() placeholder = 'Select options...';
  @Input() helpText = '';
  @Input() searchable = true;
  @Input() maxHeight = '300px';
  @Input() showSelectAll = true;

  @ViewChild('dropdownContainer') dropdownContainer!: ElementRef;

  selectedValues: (string | number)[] = [];
  searchText = '';
  isOpen = false;

  private onChange: (value: (string | number)[]) => void = () => {};
  private onTouched: () => void = () => {};
  disabled = false;

  constructor(private elementRef: ElementRef) {}

  ngOnInit() {
    // Initialize
  }

  writeValue(value: (string | number)[]): void {
    this.selectedValues = value || [];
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

  toggleDropdown(): void {
    if (this.disabled) return;
    this.isOpen = !this.isOpen;
    if (!this.isOpen) {
      this.searchText = '';
      this.onTouched();
    }
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
      this.searchText = '';
    }
  }

  get filteredOptions(): MultiSelectOption[] {
    let filtered = this.options;

    if (this.searchText) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(opt =>
        opt.label.toLowerCase().includes(search) ||
        opt.value.toString().toLowerCase().includes(search)
      );
    }

    return filtered;
  }

  get selectedOptions(): MultiSelectOption[] {
    return this.options.filter(opt => this.selectedValues.includes(opt.value));
  }

  get displayText(): string {
    const count = this.selectedValues.length;
    if (count === 0) return this.placeholder;
    if (count === 1) {
      const option = this.options.find(opt => opt.value === this.selectedValues[0]);
      return option ? option.label : this.placeholder;
    }
    return `${count} items selected`;
  }

  toggleOption(value: string | number): void {
    if (this.disabled) return;

    const option = this.options.find(opt => opt.value === value);
    if (option && option.disabled) return;

    const index = this.selectedValues.indexOf(value);
    if (index > -1) {
      this.selectedValues.splice(index, 1);
    } else {
      this.selectedValues.push(value);
    }

    this.onChange([...this.selectedValues]);
  }

  isSelected(value: string | number): boolean {
    return this.selectedValues.includes(value);
  }

  selectAll(): void {
    if (this.disabled) return;

    const allValues = this.filteredOptions
      .filter(opt => !opt.disabled)
      .map(opt => opt.value);

    if (this.areAllSelected()) {
      // Deselect all
      this.selectedValues = this.selectedValues.filter(
        val => !allValues.includes(val)
      );
    } else {
      // Select all
      const newValues = allValues.filter(val => !this.selectedValues.includes(val));
      this.selectedValues = [...this.selectedValues, ...newValues];
    }

    this.onChange([...this.selectedValues]);
  }

  areAllSelected(): boolean {
    const selectableOptions = this.filteredOptions.filter(opt => !opt.disabled);
    return selectableOptions.every(opt => this.selectedValues.includes(opt.value));
  }

  clearAll(): void {
    if (this.disabled) return;

    this.selectedValues = [];
    this.onChange([]);
    this.onTouched();
  }

  removeOption(value: string | number, event: Event): void {
    event.stopPropagation();
    if (this.disabled) return;

    const index = this.selectedValues.indexOf(value);
    if (index > -1) {
      this.selectedValues.splice(index, 1);
      this.onChange([...this.selectedValues]);
    }
  }
}
