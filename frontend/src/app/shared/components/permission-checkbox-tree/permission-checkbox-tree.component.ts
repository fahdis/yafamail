import { Component, Input, forwardRef, OnInit } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface PermissionCategory {
  name: string;
  label: string;
  permissions: Permission[];
}

export interface Permission {
  name: string;
  label: string;
  checked?: boolean;
}

@Component({
  selector: 'app-permission-checkbox-tree',
  templateUrl: './permission-checkbox-tree.component.html',
  styleUrls: ['./permission-checkbox-tree.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => PermissionCheckboxTreeComponent),
      multi: true
    }
  ]
})
export class PermissionCheckboxTreeComponent implements ControlValueAccessor, OnInit {
  @Input() categories: PermissionCategory[] = [];
  @Input() label = 'Permissions';
  @Input() helpText = '';

  selectedPermissions: string[] = [];
  expandedCategories: Set<string> = new Set();

  private onChange: (value: string[]) => void = () => {};
  private onTouched: () => void = () => {};
  disabled = false;

  ngOnInit() {
    // Expand all categories by default
    this.categories.forEach(cat => this.expandedCategories.add(cat.name));
  }

  writeValue(value: string[]): void {
    this.selectedPermissions = value || [];
    this.syncCheckboxes();
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggleCategory(categoryName: string): void {
    if (this.expandedCategories.has(categoryName)) {
      this.expandedCategories.delete(categoryName);
    } else {
      this.expandedCategories.add(categoryName);
    }
  }

  isCategoryExpanded(categoryName: string): boolean {
    return this.expandedCategories.has(categoryName);
  }

  togglePermission(permissionName: string): void {
    if (this.disabled) return;

    const index = this.selectedPermissions.indexOf(permissionName);
    if (index > -1) {
      this.selectedPermissions.splice(index, 1);
    } else {
      this.selectedPermissions.push(permissionName);
    }

    this.onChange(this.selectedPermissions);
    this.onTouched();
  }

  isPermissionChecked(permissionName: string): boolean {
    return this.selectedPermissions.includes(permissionName);
  }

  selectAllInCategory(category: PermissionCategory): void {
    if (this.disabled) return;

    const categoryPermissionNames = category.permissions.map(p => p.name);
    const allChecked = categoryPermissionNames.every(name =>
      this.selectedPermissions.includes(name)
    );

    if (allChecked) {
      // Deselect all
      this.selectedPermissions = this.selectedPermissions.filter(
        name => !categoryPermissionNames.includes(name)
      );
    } else {
      // Select all
      categoryPermissionNames.forEach(name => {
        if (!this.selectedPermissions.includes(name)) {
          this.selectedPermissions.push(name);
        }
      });
    }

    this.onChange(this.selectedPermissions);
    this.onTouched();
  }

  isCategoryFullyChecked(category: PermissionCategory): boolean {
    return category.permissions.every(p =>
      this.selectedPermissions.includes(p.name)
    );
  }

  isCategoryPartiallyChecked(category: PermissionCategory): boolean {
    const checkedCount = category.permissions.filter(p =>
      this.selectedPermissions.includes(p.name)
    ).length;
    return checkedCount > 0 && checkedCount < category.permissions.length;
  }

  selectAll(): void {
    if (this.disabled) return;

    const allPermissions = this.categories.flatMap(cat =>
      cat.permissions.map(p => p.name)
    );

    if (this.selectedPermissions.length === allPermissions.length) {
      // Deselect all
      this.selectedPermissions = [];
    } else {
      // Select all
      this.selectedPermissions = [...allPermissions];
    }

    this.onChange(this.selectedPermissions);
    this.onTouched();
  }

  private syncCheckboxes(): void {
    // Sync checked state with selected permissions
    this.categories.forEach(cat => {
      cat.permissions.forEach(perm => {
        perm.checked = this.selectedPermissions.includes(perm.name);
      });
    });
  }

  getSelectedCount(): number {
    return this.selectedPermissions.length;
  }

  getTotalCount(): number {
    return this.categories.reduce((total, cat) => total + cat.permissions.length, 0);
  }

  getCategoryCheckedCount(category: PermissionCategory): number {
    return category.permissions.filter(p =>
      this.selectedPermissions.includes(p.name)
    ).length;
  }
}
