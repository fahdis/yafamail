import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { OffersLayoutComponent } from './offers-layout.component';
import { OffersListComponent } from './components/offers-list/offers-list.component';
import { OfferFormComponent } from './components/offer-form/offer-form.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: OffersLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: OffersListComponent,
      },
      {
        path: 'new',
        component: OfferFormComponent,
      },
      {
        path: 'edit/:id',
        component: OfferFormComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class OffersRoutingModule { }

