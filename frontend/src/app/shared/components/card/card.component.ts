import { Component, Input } from '@angular/core';

export type CardVariant = 'default' | 'elevated' | 'outlined';

@Component({
  selector: 'app-card',
  templateUrl: './card.component.html',
  styles: []
})
export class CardComponent {
  @Input() title?: string;
  @Input() variant: CardVariant = 'default';
  @Input() hover = false;
  @Input() hasFooter = false;

  get cardClasses(): string {
    const base = 'card';
    const variant = this.variant !== 'default' ? `card-${this.variant}` : '';
    const hover = this.hover ? 'card-hover' : '';
    
    return [base, variant, hover].filter(Boolean).join(' ');
  }
}

