import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { RolesRoutingModule } from './roles-routing.module';
import { RolesLayoutComponent } from './roles-layout.component';
import { RolesListComponent } from './components/roles-list/roles-list.component';
import { RoleFormComponent } from './components/role-form/role-form.component';

@NgModule({
  declarations: [
    RolesLayoutComponent,
    RolesListComponent,
    RoleFormComponent
  ],
  imports: [
    SharedModule,
    RolesRoutingModule
  ]
})
export class RolesModule { }
