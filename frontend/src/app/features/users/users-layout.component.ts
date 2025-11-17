import { Component } from '@angular/core';
import { MenuItem } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-users-layout',
  templateUrl: './users-layout.component.html',
  styles: []
})
export class UsersLayoutComponent {
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: '📊',
      route: '/dashboard',
    },
    {
      label: 'Production',
      icon: '📧',
      route: '/production',
    },
    {
      label: 'Servers',
      icon: '🖥️',
      children: [
        { label: 'MTA Servers', icon: '•', route: '/mta-servers' },
        { label: 'SMTP Servers', icon: '•', route: '/smtp-servers' },
        { label: 'Management Servers', icon: '•', route: '/management-servers' },
      ],
    },
    {
      label: 'Affiliate Networks',
      icon: '🔗',
      route: '/affiliate-networks',
    },
    {
      label: 'Data Lists',
      icon: '📋',
      route: '/data-lists',
    },
    {
      label: 'Users',
      icon: '👥',
      route: '/users',
      badge: 'New',
    },
    {
      label: 'Settings',
      icon: '⚙️',
      route: '/settings',
    },
  ];
}

