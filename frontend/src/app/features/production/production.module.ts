import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ProductionLayoutComponent } from './production-layout.component';
import { ProductionDashboardComponent } from './components/production-dashboard/production-dashboard.component';
import { MtaProcessesComponent } from './components/mta-processes/mta-processes.component';
import { SmtpProcessesComponent } from './components/smtp-processes/smtp-processes.component';
import { ProductionRoutingModule } from './production-routing.module';

@NgModule({
  declarations: [
    ProductionLayoutComponent,
    ProductionDashboardComponent,
    MtaProcessesComponent,
    SmtpProcessesComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    ProductionRoutingModule,
  ]
})
export class ProductionModule { }

