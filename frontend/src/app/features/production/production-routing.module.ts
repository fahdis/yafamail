import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProductionLayoutComponent } from './production-layout.component';
import { ProductionDashboardComponent } from './components/production-dashboard/production-dashboard.component';
import { MtaProcessesComponent } from './components/mta-processes/mta-processes.component';
import { SmtpProcessesComponent } from './components/smtp-processes/smtp-processes.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: ProductionLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: ProductionDashboardComponent,
      },
      {
        path: 'mta',
        component: MtaProcessesComponent,
      },
      {
        path: 'smtp',
        component: SmtpProcessesComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductionRoutingModule { }

