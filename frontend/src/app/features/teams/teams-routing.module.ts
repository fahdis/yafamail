import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TeamsLayoutComponent } from './teams-layout.component';
import { TeamsListComponent } from './components/teams-list/teams-list.component';
import { TeamFormComponent } from './components/team-form/team-form.component';
import { TeamAuthorizationsComponent } from './components/team-authorizations/team-authorizations.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: TeamsLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: TeamsListComponent
      },
      {
        path: 'new',
        component: TeamFormComponent
      },
      {
        path: 'edit/:id',
        component: TeamFormComponent
      },
      {
        path: ':id/authorizations',
        component: TeamAuthorizationsComponent
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TeamsRoutingModule { }
