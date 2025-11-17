import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AffiliateNetworksLayoutComponent } from './affiliate-networks-layout.component';
import { AffiliateNetworksListComponent } from './components/affiliate-networks-list/affiliate-networks-list.component';
import { AffiliateNetworkFormComponent } from './components/affiliate-network-form/affiliate-network-form.component';
import { AffiliateNetworksRoutingModule } from './affiliate-networks-routing.module';

@NgModule({
  declarations: [
    AffiliateNetworksLayoutComponent,
    AffiliateNetworksListComponent,
    AffiliateNetworkFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    AffiliateNetworksRoutingModule,
  ]
})
export class AffiliateNetworksModule { }

