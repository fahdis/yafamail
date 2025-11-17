import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ButtonComponent } from './components/button/button.component';
import { CardComponent } from './components/card/card.component';
import { InputComponent } from './components/input/input.component';
import { ModalComponent } from './components/modal/modal.component';
import { ToastComponent } from './components/toast/toast.component';
import { LoadingComponent } from './components/loading/loading.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { SidebarIconComponent } from './components/sidebar-icon/sidebar-icon.component';
import { LayoutComponent } from './components/layout/layout.component';
import { DataTableComponent } from './components/data-table/data-table.component';
import { SelectComponent } from './components/select/select.component';
import { BadgeComponent } from './components/badge/badge.component';
import { ErrorBoundaryComponent, ErrorFallbackComponent } from './components/error-boundary/error-boundary.component';
import { PermissionCheckboxTreeComponent } from './components/permission-checkbox-tree/permission-checkbox-tree.component';
import { DualListSelectorComponent } from './components/dual-list-selector/dual-list-selector.component';
import { MultiSelectComponent } from './components/multi-select/multi-select.component';
import { FileUploadComponent } from './components/file-upload/file-upload.component';

const COMPONENTS = [
  ButtonComponent,
  CardComponent,
  InputComponent,
  ModalComponent,
  ToastComponent,
  LoadingComponent,
  SidebarComponent,
  SidebarIconComponent,
  LayoutComponent,
  DataTableComponent,
  SelectComponent,
  BadgeComponent,
  ErrorBoundaryComponent,
  ErrorFallbackComponent,
  PermissionCheckboxTreeComponent,
  DualListSelectorComponent,
  MultiSelectComponent,
  FileUploadComponent,
];

@NgModule({
  declarations: COMPONENTS,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
  ],
  providers: [FormsModule],
  exports: [
    ...COMPONENTS,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
  ]
})
export class SharedModule { }

