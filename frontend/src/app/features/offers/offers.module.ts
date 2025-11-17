import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { OffersLayoutComponent } from './offers-layout.component';
import { OffersListComponent } from './components/offers-list/offers-list.component';
import { OfferFormComponent } from './components/offer-form/offer-form.component';
import { OffersRoutingModule } from './offers-routing.module';

@NgModule({
  declarations: [
    OffersLayoutComponent,
    OffersListComponent,
    OfferFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    OffersRoutingModule,
  ]
})
export class OffersModule { }

