# Yafamail Components Guide

## Shared Components

### Button Component

**Usage:**
```html
<app-button variant="primary" size="md" (onClick)="handleClick()">
  Click Me
</app-button>
```

**Props:**
- `variant`: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
- `size`: 'sm' | 'md' | 'lg'
- `type`: 'button' | 'submit' | 'reset'
- `disabled`: boolean
- `fullWidth`: boolean

**Examples:**
```html
<!-- Primary button -->
<app-button variant="primary">Save</app-button>

<!-- Danger button -->
<app-button variant="danger">Delete</app-button>

<!-- Outline button -->
<app-button variant="outline">Cancel</app-button>

<!-- Full width -->
<app-button variant="primary" [fullWidth]="true">Submit</app-button>
```

### Card Component

**Usage:**
```html
<app-card title="Card Title" variant="default" [hover]="true">
  Card content here
  <div footer>
    <app-button variant="primary">Action</app-button>
  </div>
</app-card>
```

**Props:**
- `title`: string (optional)
- `variant`: 'default' | 'elevated' | 'outlined'
- `hover`: boolean (adds hover effect)
- `hasFooter`: boolean (shows footer section)

**Examples:**
```html
<!-- Basic card -->
<app-card>
  Content here
</app-card>

<!-- Card with title -->
<app-card title="User Profile">
  User information
</app-card>

<!-- Card with footer -->
<app-card title="Settings" [hasFooter]="true">
  Settings content
  <div footer>
    <app-button variant="primary">Save</app-button>
  </div>
</app-card>
```

### Input Component

**Usage:**
```html
<app-input
  label="Email"
  type="email"
  placeholder="Enter your email"
  [required]="true"
  formControlName="email"
  [error]="getFieldError('email')"
></app-input>
```

**Props:**
- `label`: string
- `type`: 'text' | 'email' | 'password' | 'number' | 'tel'
- `placeholder`: string
- `helpText`: string
- `error`: string
- `required`: boolean
- `disabled`: boolean

**Examples:**
```html
<!-- Basic input -->
<app-input label="Name" formControlName="name"></app-input>

<!-- Input with error -->
<app-input
  label="Email"
  type="email"
  formControlName="email"
  [error]="emailError"
></app-input>

<!-- Input with help text -->
<app-input
  label="Password"
  type="password"
  helpText="Must be at least 8 characters"
  formControlName="password"
></app-input>
```

### Modal Component

**Usage:**
```html
<app-modal
  [isOpen]="isModalOpen"
  title="Confirm Action"
  size="md"
  [showClose]="true"
  [closeOnBackdrop]="true"
  (closeModal)="isModalOpen = false"
>
  <p>Are you sure you want to proceed?</p>
  <div footer>
    <app-button variant="outline" (onClick)="isModalOpen = false">Cancel</app-button>
    <app-button variant="primary" (onClick)="confirm()">Confirm</app-button>
  </div>
</app-modal>
```

**Props:**
- `isOpen`: boolean
- `title`: string
- `size`: 'sm' | 'md' | 'lg' | 'xl'
- `showClose`: boolean
- `showFooter`: boolean
- `closeOnBackdrop`: boolean

**Examples:**
```html
<!-- Simple modal -->
<app-modal [isOpen]="showModal" title="Alert" (closeModal)="showModal = false">
  <p>This is a simple modal</p>
</app-modal>

<!-- Modal with footer -->
<app-modal
  [isOpen]="showModal"
  title="Delete Item"
  [showFooter]="true"
  (closeModal)="showModal = false"
>
  <p>Are you sure you want to delete this item?</p>
  <div footer>
    <app-button variant="outline" (onClick)="showModal = false">Cancel</app-button>
    <app-button variant="danger" (onClick)="delete()">Delete</app-button>
  </div>
</app-modal>
```

### Toast Service

**Usage:**
```typescript
import { ToastService } from '@app/shared/services/toast.service';

constructor(private toast: ToastService) {}

// Show success toast
this.toast.success('Item saved successfully!');

// Show error toast
this.toast.error('Failed to save item');

// Show warning toast
this.toast.warning('Please check your input');

// Show info toast
this.toast.info('Processing...');

// Custom duration
this.toast.success('Saved!', 3000);
```

**Methods:**
- `success(message: string, duration?: number)`
- `error(message: string, duration?: number)`
- `warning(message: string, duration?: number)`
- `info(message: string, duration?: number)`
- `show(message: string, type: ToastType, duration?: number)`

### Loading Component

**Usage:**
```html
<app-loading
  size="md"
  text="Loading data..."
  [showText]="true"
  [fullScreen]="false"
></app-loading>
```

**Props:**
- `size`: 'sm' | 'md' | 'lg'
- `text`: string
- `showText`: boolean
- `fullScreen`: boolean

**Examples:**
```html
<!-- Inline loading -->
<app-loading size="md" text="Loading..." [showText]="true"></app-loading>

<!-- Full screen loading -->
<app-loading size="lg" text="Please wait..." [fullScreen]="true"></app-loading>

<!-- Small loading spinner -->
<app-loading size="sm"></app-loading>
```

### Sidebar Component

**Usage:**
```html
<app-sidebar
  [isOpen]="sidebarOpen"
  title="Menu"
  [menuItems]="menuItems"
  (itemClick)="onMenuItemClick($event)"
></app-sidebar>
```

**Props:**
- `isOpen`: boolean
- `title`: string
- `menuItems`: MenuItem[]
- `itemClick`: EventEmitter<MenuItem>

**MenuItem Interface:**
```typescript
interface MenuItem {
  label: string;
  icon: string;
  route?: string;
  children?: MenuItem[];
  badge?: string | number;
}
```

**Example:**
```typescript
menuItems: MenuItem[] = [
  {
    label: 'Dashboard',
    icon: '📊',
    route: '/dashboard',
  },
  {
    label: 'Settings',
    icon: '⚙️',
    children: [
      { label: 'General', icon: '•', route: '/settings/general' },
      { label: 'Security', icon: '•', route: '/settings/security' },
    ],
  },
];
```

### Layout Component

**Usage:**
```html
<app-layout
  appName="Yafamail"
  pageTitle="Dashboard"
  [menuItems]="menuItems"
>
  <!-- Page content -->
</app-layout>
```

**Props:**
- `appName`: string
- `pageTitle`: string
- `menuItems`: MenuItem[]

**Features:**
- Responsive sidebar navigation
- User menu dropdown
- Logout functionality
- Dark mode support

## Component Patterns

### Form with Validation

```html
<form [formGroup]="myForm" (ngSubmit)="onSubmit()">
  <app-input
    label="Email"
    type="email"
    formControlName="email"
    [error]="getFieldError('email')"
    helpText="We'll never share your email"
  ></app-input>

  <app-input
    label="Password"
    type="password"
    formControlName="password"
    [error]="getFieldError('password')"
  ></app-input>

  <div class="flex gap-3 mt-4">
    <app-button type="submit" variant="primary" [disabled]="myForm.invalid">
      Submit
    </app-button>
    <app-button type="button" variant="outline" (onClick)="reset()">
      Reset
    </app-button>
  </div>
</form>
```

### Data Display with Cards

```html
<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
  <app-card *ngFor="let item of items" [hover]="true">
    <h3 class="font-semibold mb-2">{{ item.title }}</h3>
    <p class="text-gray-600 dark:text-gray-400">{{ item.description }}</p>
    <div footer>
      <app-button variant="primary" size="sm">View</app-button>
    </div>
  </app-card>
</div>
```

### Loading States

```html
<div *ngIf="loading">
  <app-loading size="lg" text="Loading data..." [fullScreen]="true"></app-loading>
</div>

<div *ngIf="!loading && data">
  <!-- Content -->
</div>
```

### Error Handling with Toast

```typescript
this.api.get('endpoint').subscribe({
  next: (response) => {
    if (response.success) {
      this.toast.success('Data loaded successfully');
    } else {
      this.toast.error(response.message);
    }
  },
  error: (err) => {
    this.toast.error('Failed to load data');
  }
});
```

## Styling

All components use Tailwind CSS utility classes and support dark mode. Components automatically adapt to dark mode when the `dark` class is applied to the root element.

## Accessibility

- All interactive elements are keyboard accessible
- Proper ARIA labels where needed
- Focus management in modals
- Screen reader support

