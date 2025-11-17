import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { MenuItem } from '../sidebar/sidebar.component';

@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styles: []
})
export class LayoutComponent implements OnInit {
  @Input() appName = 'Yafamail';
  @Input() pageTitle = 'Dashboard';
  @Input() menuItems: MenuItem[] = [];

  sidebarOpen = true;
  userMenuOpen = false;
  currentUser: any = null;
  userInitials = 'U';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.getStoredUser();
    if (this.currentUser) {
      const first = this.currentUser.first_name?.[0] || '';
      const last = this.currentUser.last_name?.[0] || '';
      this.userInitials = (first + last).toUpperCase() || 'U';
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  toggleUserMenu(): void {
    this.userMenuOpen = !this.userMenuOpen;
  }

  onMenuItemClick(item: MenuItem): void {
    if (item.route) {
      this.router.navigate([item.route]);
    }
  }

  onLogout(event: Event): void {
    event.preventDefault();
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/auth/login']);
      }
    });
  }
}

