import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { DomainsLayoutComponent } from './domains-layout.component';
import { DomainsListComponent } from './components/domains-list/domains-list.component';
import { DomainFormComponent } from './components/domain-form/domain-form.component';
import { DNSRecordsComponent } from './components/dns-records/dns-records.component';
import { CategoriesBrandsComponent } from './components/categories-brands/categories-brands.component';
import { RegistrarsListComponent } from './components/registrars-list/registrars-list.component';
import { RegistrarFormComponent } from './components/registrar-form/registrar-form.component';
import { DomainsRoutingModule } from './domains-routing.module';

@NgModule({
  declarations: [
    DomainsLayoutComponent,
    DomainsListComponent,
    DomainFormComponent,
    DNSRecordsComponent,
    CategoriesBrandsComponent,
    RegistrarsListComponent,
    RegistrarFormComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    SharedModule,
    DomainsRoutingModule,
  ]
})
export class DomainsModule { }
