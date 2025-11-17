import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RolesLayoutComponent } from './roles-layout.component';
import { RolesListComponent } from './components/roles-list/roles-list.component';
import { RoleFormComponent } from './components/role-form/role-form.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: RolesLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: RolesListComponent
      },
      {
        path: 'new',
        component: RoleFormComponent
      },
      {
        path: 'edit/:id',
        component: RoleFormComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RolesRoutingModule { }
