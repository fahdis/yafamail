import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RolesService } from '../../../../services/roles.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { PERMISSION_CATEGORIES } from '../../models/role.model';

@Component({
  selector: 'app-role-form',
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss']
})
export class RoleFormComponent implements OnInit {
  roleForm!: FormGroup;
  isEditMode = false;
  roleId: number | null = null;
  isSubmitting = false;
  isLoading = false;

  permissionCategories = PERMISSION_CATEGORIES;

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' }
  ];

  typeOptions = [
    { value: 'Team Based Role', label: 'Team Based Role' },
    { value: 'Admin Based Role', label: 'Admin Based Role' }
  ];

  constructor(
    private fb: FormBuilder,
    private rolesService: RolesService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  initForm(): void {
    this.roleForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      status: ['Inactivated', Validators.required],
      type: ['Team Based Role', Validators.required],
      permissions: [[], Validators.required]
    });
  }

  checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.roleId = parseInt(id, 10);
      this.loadRole();
    }
  }

  loadRole(): void {
    if (!this.roleId) return;

    this.isLoading = true;

    this.rolesService.getRole(this.roleId).subscribe({
      next: (response) => {
        const role = response.data;
        this.roleForm.patchValue({
          name: role.name,
          status: role.status,
          type: role.type,
          permissions: role.permissions || []
        });
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading role:', error);
        this.toast.error('Failed to load role');
        this.isLoading = false;
        this.router.navigate(['/roles']);
      }
    });
  }

  onSubmit(): void {
    if (this.roleForm.invalid) {
      this.markFormGroupTouched(this.roleForm);
      this.toast.error('Please fill in all required fields');
      return;
    }

    if (this.roleForm.value.permissions.length === 0) {
      this.toast.error('Please select at least one permission');
      return;
    }

    this.isSubmitting = true;

    const roleData = this.roleForm.value;

    const request = this.isEditMode && this.roleId
      ? this.rolesService.updateRole(this.roleId, roleData)
      : this.rolesService.createRole(roleData);

    request.subscribe({
      next: (response) => {
        this.toast.success(response.message || `Role ${this.isEditMode ? 'updated' : 'created'} successfully`);
        this.isSubmitting = false;
        this.router.navigate(['/roles']);
      },
      error: (error) => {
        console.error('Error saving role:', error);
        this.toast.error(error.error?.message || `Failed to ${this.isEditMode ? 'update' : 'create'} role`);
        this.isSubmitting = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/roles']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.roleForm.get(fieldName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (control.errors['minlength']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }

    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Role name',
      status: 'Status',
      type: 'Role type',
      permissions: 'Permissions'
    };
    return labels[fieldName] || fieldName;
  }
}
