import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormControl } from '@angular/forms';

@Component({
  selector: 'app-input',
  templateUrl: './input.component.html',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  styles: []
})
export class InputComponent implements ControlValueAccessor {
  @Input() id = `input-${Math.random().toString(36).substr(2, 9)}`;
  @Input() label = '';
  @Input() type: 'text' | 'email' | 'password' | 'number' | 'tel' | 'date' | 'textarea' | 'url' = 'text';
  @Input() placeholder = '';
  @Input() helpText = '';
  @Input() error = '';
  @Input() required = false;
  @Input() disabled = false;
  @Input() autocomplete = '';
  @Input() inputMode: 'text' | 'email' | 'numeric' | 'tel' | 'url' | 'search' | null = null;
  @Input() autoFocus = false;
  @Input() showCounter = false;
  @Input() maxLength = 500;

  value = '';
  hasFocus = false;
  private onChange = (value: string) => {};
  private onTouched = () => {};

  get inputClasses(): string {
    const base = 'floating-input-element';
    const error = this.error ? 'error' : '';
    return [base, error].filter(Boolean).join(' ');
  }

  get shouldFloatLabel(): boolean {
    return this.hasFocus || !!this.value || !!this.placeholder;
  }

  get floatingPlaceholder(): string {
    // For floating labels, we hide the placeholder when label is visible
    return this.shouldFloatLabel ? '' : this.placeholder;
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    this.value = target.value;
    this.onChange(this.value);
  }

  onFocus(): void {
    this.hasFocus = true;
  }

  onBlur(): void {
    this.hasFocus = false;
    this.onTouched();
  }

  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}

