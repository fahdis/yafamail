# Yafamail Frontend

Modern Angular frontend application with Tailwind CSS.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm start
```

The application will be available at `http://localhost:4200`

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── app/
│   ├── core/           # Singleton services, guards, interceptors
│   ├── shared/         # Reusable components, directives, pipes
│   ├── features/       # Feature modules (lazy loaded)
│   ├── models/         # TypeScript interfaces
│   └── services/       # API services
├── assets/             # Static assets
├── styles/            # Global styles and Tailwind configuration
└── environments/      # Environment configurations
```

## Design System

The application uses Tailwind CSS with a custom design system:

- **Colors**: Primary (blue), Secondary (purple), Accent (teal), Success, Warning, Error
- **Typography**: Inter (sans), Poppins (display), JetBrains Mono (mono)
- **Spacing**: 8px base grid system
- **Components**: Buttons, Forms, Cards, Modals, etc.

## Features

- ✅ Tailwind CSS v3+ configured
- ✅ Dark mode support
- ✅ Responsive design
- ✅ Lazy loading modules
- ✅ TypeScript strict mode
- ✅ Reactive forms
- ✅ HTTP interceptors (to be implemented)

