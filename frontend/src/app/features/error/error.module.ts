import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ErrorFallbackComponent } from '../../shared/components/error-boundary/error-boundary.component';

const routes: Routes = [
  {
    path: '',
    component: ErrorFallbackComponent,
  },
];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    SharedModule,
    RouterModule.forChild(routes),
  ]
})
export class ErrorModule { }

