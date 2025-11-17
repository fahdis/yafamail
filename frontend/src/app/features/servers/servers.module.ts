import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ServersLayoutComponent } from './servers-layout.component';
import { MtaServersListComponent } from './components/mta-servers-list/mta-servers-list.component';
import { MtaServerFormComponent } from './components/mta-server-form/mta-server-form.component';
import { SmtpServersListComponent } from './components/smtp-servers-list/smtp-servers-list.component';
import { SmtpServerFormComponent } from './components/smtp-server-form/smtp-server-form.component';
import { ManagementServersListComponent } from './components/management-servers-list/management-servers-list.component';
import { ManagementServerFormComponent } from './components/management-server-form/management-server-form.component';
import { ServersRoutingModule } from './servers-routing.module';
import { MtaServerShowComponent } from './components/mta-server-show/mta-server-show.component';

@NgModule({
  declarations: [
    ServersLayoutComponent,
    MtaServersListComponent,
    MtaServerFormComponent,
    MtaServerShowComponent,
    SmtpServersListComponent,
    SmtpServerFormComponent,
    ManagementServersListComponent,
    ManagementServerFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    ServersRoutingModule,
  ]
})
export class ServersModule { }

