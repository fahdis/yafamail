import { Component } from '@angular/core';
import { MenuItem } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-data-lists-layout',
  templateUrl: './data-lists-layout.component.html',
  styles: []
})
export class DataListsLayoutComponent {
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: '📊',
      route: '/dashboard',
    },
    {
      label: 'Production',
      icon: '📧',
      children: [
        { label: 'Overview', icon: '•', route: '/production' },
        { label: 'MTA Processes', icon: '•', route: '/production/mta' },
        { label: 'SMTP Processes', icon: '•', route: '/production/smtp' },
      ],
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
      children: [
        { label: 'Networks', icon: '•', route: '/affiliate-networks' },
        { label: 'Offers', icon: '•', route: '/offers' },
      ],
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

