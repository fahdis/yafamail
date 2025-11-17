# Yafamail Design System

Modern, accessible design system built with Tailwind CSS.

## Color Palette

### Primary (Blue)
- **50**: `#eff6ff` - Lightest background
- **500**: `#3b82f6` - Primary actions, links
- **600**: `#2563eb` - Primary buttons, hover states
- **700**: `#1d4ed8` - Active states
- **900**: `#1e3a8a` - Darkest shade

### Secondary (Purple)
- **500**: `#a855f7` - Secondary actions
- **600**: `#9333ea` - Secondary buttons

### Accent (Teal)
- **500**: `#14b8a6` - Accent elements, highlights

### Semantic Colors
- **Success**: Green (`#22c55e`)
- **Warning**: Amber (`#f59e0b`)
- **Error**: Red (`#ef4444`)

### Neutral (Gray)
- **50-100**: Backgrounds
- **200-300**: Borders, dividers
- **400-500**: Placeholder text
- **600-700**: Secondary text
- **800-900**: Primary text

## Typography

### Font Families
- **Sans**: Inter (primary UI font)
- **Display**: Poppins (headings)
- **Mono**: JetBrains Mono (code, technical)

### Scale
- **H1**: 2.5rem (40px) / 3rem (48px) on md+
- **H2**: 1.875rem (30px) / 2.25rem (36px) on md+
- **H3**: 1.5rem (24px) / 1.875rem (30px) on md+
- **Body**: 1rem (16px)
- **Small**: 0.875rem (14px)
- **Tiny**: 0.75rem (12px)

### Weights
- **Light**: 300
- **Regular**: 400
- **Medium**: 500
- **Semibold**: 600
- **Bold**: 700

## Spacing

8px base grid system:
- **1**: 0.25rem (4px)
- **2**: 0.5rem (8px)
- **4**: 1rem (16px)
- **6**: 1.5rem (24px)
- **8**: 2rem (32px)
- **12**: 3rem (48px)
- **16**: 4rem (64px)

## Components

### Buttons

**Variants:**
- `btn-primary` - Primary actions
- `btn-secondary` - Secondary actions
- `btn-outline` - Outlined style
- `btn-ghost` - Minimal style
- `btn-danger` - Destructive actions

**Sizes:**
- `btn-sm` - Small (px-3 py-1.5)
- Default - Medium (px-4 py-2)
- `btn-lg` - Large (px-6 py-3)

**Example:**
```html
<button class="btn btn-primary">Primary Button</button>
<button class="btn btn-outline btn-sm">Small Outline</button>
```

### Forms

**Input:**
```html
<div class="form-group">
  <label class="form-label">Email</label>
  <input type="email" class="form-input" placeholder="Enter email">
  <p class="form-help">We'll never share your email</p>
</div>
```

**States:**
- Default: Gray border
- Focus: Primary ring
- Error: Red border + `form-error` message
- Success: Green border
- Disabled: Opacity 50%

### Cards

**Variants:**
- Default: Soft shadow
- `card-elevated`: Larger shadow
- `card-outlined`: Border only
- `card-hover`: Hover effect

**Structure:**
```html
<div class="card">
  <div class="card-header">
    <h3 class="card-title">Card Title</h3>
  </div>
  <div class="card-body">
    Content here
  </div>
  <div class="card-footer">
    Footer actions
  </div>
</div>
```

## Shadows

- **Soft**: `0 2px 15px -3px rgba(0, 0, 0, 0.07)`
- **Default**: Tailwind's `shadow`
- **Large**: Tailwind's `shadow-lg`
- **Glow**: `0 0 20px rgba(59, 130, 246, 0.3)`

## Animations

### Transitions
- **Base**: 150ms ease-in-out
- **Fast**: 100ms ease-in-out
- **Slow**: 300ms ease-in-out

### Keyframes
- `fadeIn` - Fade in animation
- `slideUp` - Slide up from bottom
- `slideDown` - Slide down from top
- `scaleIn` - Scale in animation

**Usage:**
```html
<div class="animate-fade-in">Content</div>
```

## Dark Mode

Dark mode is implemented using Tailwind's `class` strategy.

**Toggle:**
```typescript
document.documentElement.classList.toggle('dark');
```

**Usage:**
```html
<div class="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
  Content adapts to dark mode
</div>
```

## Responsive Breakpoints

- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1536px

**Mobile-first approach:**
```html
<div class="text-sm md:text-base lg:text-lg">
  Responsive text
</div>
```

## Accessibility

### Focus States
- All interactive elements have visible focus rings
- Focus ring color: Primary-500
- Focus offset: 2px

### Color Contrast
- All text meets WCAG AA standards (4.5:1)
- Large text meets WCAG AA standards (3:1)

### Keyboard Navigation
- All interactive elements are keyboard accessible
- Tab order follows visual flow
- Skip links for main content

## Best Practices

1. **Use utility classes** directly in templates for most styling
2. **Use `@apply`** in SCSS only for frequently repeated patterns
3. **Maintain consistency** with design tokens
4. **Test in dark mode** for all components
5. **Ensure accessibility** with proper ARIA labels
6. **Mobile-first** responsive design
7. **Performance** - Purge unused CSS in production

