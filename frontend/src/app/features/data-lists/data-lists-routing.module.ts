import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DataListsLayoutComponent } from './data-lists-layout.component';
import { DataListsListComponent } from './components/data-lists-list/data-lists-list.component';
import { DataListFormComponent } from './components/data-list-form/data-list-form.component';
import { AuthGuard } from '../../core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    component: DataListsLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: '',
        component: DataListsListComponent,
      },
      {
        path: 'new',
        component: DataListFormComponent,
      },
      {
        path: 'edit/:id',
        component: DataListFormComponent,
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DataListsRoutingModule { }

