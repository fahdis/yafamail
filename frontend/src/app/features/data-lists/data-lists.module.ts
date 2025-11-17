import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { DataListsLayoutComponent } from './data-lists-layout.component';
import { DataListsListComponent } from './components/data-lists-list/data-lists-list.component';
import { DataListFormComponent } from './components/data-list-form/data-list-form.component';
import { DataListsRoutingModule } from './data-lists-routing.module';

@NgModule({
  declarations: [
    DataListsLayoutComponent,
    DataListsListComponent,
    DataListFormComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    SharedModule,
    DataListsRoutingModule,
  ]
})
export class DataListsModule { }

