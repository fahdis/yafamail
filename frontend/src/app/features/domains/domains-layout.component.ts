import { Component } from '@angular/core';

@Component({
  selector: 'app-domains-layout',
  template: `
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
      <router-outlet></router-outlet>
    </div>
  `
})
export class DomainsLayoutComponent {}
