import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AffiliateNetworksLayoutComponent } from './affiliate-networks-layout.component';
import { AffiliateNetworksListComponent } from './components/affiliate-networks-list/affiliate-networks-list.component';
import { AffiliateNetworkFormComponent } from './components/affiliate-network-form/affiliate-network-form.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: AffiliateNetworksLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: AffiliateNetworksListComponent,
      },
      {
        path: 'new',
        component: AffiliateNetworkFormComponent,
      },
      {
        path: 'edit/:id',
        component: AffiliateNetworkFormComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AffiliateNetworksRoutingModule { }

