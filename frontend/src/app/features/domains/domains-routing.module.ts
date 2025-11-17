import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DomainsLayoutComponent } from './domains-layout.component';
import { DomainsListComponent } from './components/domains-list/domains-list.component';
import { DomainFormComponent } from './components/domain-form/domain-form.component';
import { DNSRecordsComponent } from './components/dns-records/dns-records.component';
import { CategoriesBrandsComponent } from './components/categories-brands/categories-brands.component';
import { RegistrarsListComponent } from './components/registrars-list/registrars-list.component';
import { RegistrarFormComponent } from './components/registrar-form/registrar-form.component';

const routes: Routes = [
  {
    path: '',
    component: DomainsLayoutComponent,
    children: [
      {
        path: '',
        component: DomainsListComponent,
      },
      {
        path: 'new',
        component: DomainFormComponent,
      },
      {
        path: 'edit/:id',
        component: DomainFormComponent,
      },
      {
        path: ':id/dns',
        component: DNSRecordsComponent,
      },
      {
        path: 'categories-brands',
        component: CategoriesBrandsComponent,
      },
      {
        path: 'registrars',
        component: RegistrarsListComponent,
      },
      {
        path: 'registrars/new',
        component: RegistrarFormComponent,
      },
      {
        path: 'registrars/edit/:id',
        component: RegistrarFormComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DomainsRoutingModule { }
