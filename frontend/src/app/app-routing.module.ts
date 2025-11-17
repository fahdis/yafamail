import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'dashboard',
    loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule)
  },
  {
    path: 'users',
    loadChildren: () => import('./features/users/users.module').then(m => m.UsersModule)
  },
  {
    path: 'roles',
    loadChildren: () => import('./features/roles/roles.module').then(m => m.RolesModule)
  },
  {
    path: 'teams',
    loadChildren: () => import('./features/teams/teams.module').then(m => m.TeamsModule)
  },
  {
    path: 'servers',
    loadChildren: () => import('./features/servers/servers.module').then(m => m.ServersModule)
  },
  {
    path: 'production',
    loadChildren: () => import('./features/production/production.module').then(m => m.ProductionModule)
  },
  {
    path: 'affiliate-networks',
    loadChildren: () => import('./features/affiliate-networks/affiliate-networks.module').then(m => m.AffiliateNetworksModule)
  },
  {
    path: 'offers',
    loadChildren: () => import('./features/offers/offers.module').then(m => m.OffersModule)
  },
  {
    path: 'domains',
    loadChildren: () => import('./features/domains/domains.module').then(m => m.DomainsModule)
  },
        {
          path: 'data-lists',
          loadChildren: () => import('./features/data-lists/data-lists.module').then(m => m.DataListsModule)
        },
        {
          path: 'settings',
          loadChildren: () => import('./features/settings/settings.module').then(m => m.SettingsModule)
        },
        {
          path: 'error',
          loadChildren: () => import('./features/error/error.module').then(m => m.ErrorModule)
        },
        {
          path: '**',
          redirectTo: '/dashboard'
        }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    enableTracing: false,
    scrollPositionRestoration: 'top',
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }

