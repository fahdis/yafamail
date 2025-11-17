import { Component } from '@angular/core';
import { MenuItem } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-servers-layout',
  templateUrl: './servers-layout.component.html',
  styles: []
})
export class ServersLayoutComponent {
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
        { label: 'MTA Servers', icon: '•', route: '/servers/mta' },
        { label: 'SMTP Servers', icon: '•', route: '/servers/smtp' },
        { label: 'Management Servers', icon: '•', route: '/servers/management' },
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
    },
    {
      label: 'Settings',
      icon: '⚙️',
      route: '/settings',
    },
  ];
}

