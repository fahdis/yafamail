import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ServersLayoutComponent } from './servers-layout.component';
import { MtaServersListComponent } from './components/mta-servers-list/mta-servers-list.component';
import { MtaServerFormComponent } from './components/mta-server-form/mta-server-form.component';
import { SmtpServersListComponent } from './components/smtp-servers-list/smtp-servers-list.component';
import { SmtpServerFormComponent } from './components/smtp-server-form/smtp-server-form.component';
import { ManagementServersListComponent } from './components/management-servers-list/management-servers-list.component';
import { ManagementServerFormComponent } from './components/management-server-form/management-server-form.component';
import { AuthGuard } from '../../core/guards/auth.guard';
import { MtaServerShowComponent } from './components/mta-server-show/mta-server-show.component';

const routes: Routes = [
  {
    path: '',
    component: ServersLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'mta',
        component: MtaServersListComponent,
      },
      {
        path: 'mta/new',
        component: MtaServerFormComponent,
      },
      {
        path: 'mta/edit/:id',
        component: MtaServerFormComponent,
      },
      {
        path: 'mta/show/:id',
        component: MtaServerShowComponent,
      },
      {
        path: 'smtp',
        component: SmtpServersListComponent,
      },
      {
        path: 'smtp/new',
        component: SmtpServerFormComponent,
      },
      {
        path: 'smtp/edit/:id',
        component: SmtpServerFormComponent,
      },
      {
        path: 'management',
        component: ManagementServersListComponent,
      },
      {
        path: 'management/new',
        component: ManagementServerFormComponent,
      },
      {
        path: 'management/edit/:id',
        component: ManagementServerFormComponent,
      },
      {
        path: '',
        redirectTo: 'mta',
        pathMatch: 'full',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ServersRoutingModule { }

