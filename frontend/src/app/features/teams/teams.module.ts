import { NgModule } from '@angular/core';
import { SharedModule } from '../../shared/shared.module';
import { TeamsRoutingModule } from './teams-routing.module';
import { TeamsLayoutComponent } from './teams-layout.component';
import { TeamsListComponent } from './components/teams-list/teams-list.component';
import { TeamFormComponent } from './components/team-form/team-form.component';
import { TeamAuthorizationsComponent } from './components/team-authorizations/team-authorizations.component';

@NgModule({
  declarations: [
    TeamsLayoutComponent,
    TeamsListComponent,
    TeamFormComponent,
    TeamAuthorizationsComponent
  ],
  imports: [
    SharedModule,
    TeamsRoutingModule
  ]
})
export class TeamsModule { }
