import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UsersService, CreateUserRequest, UpdateUserRequest } from '../../../../services/users.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styles: []
})
export class UserFormComponent implements OnInit {
  userForm: FormGroup;
  isEditMode = false;
  userId?: number;
  loading = false;
  selectedAvatar: File | null = null;
  selectedAvatarPreview: string | null = null;
  currentAvatarUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private usersService: UsersService,
    private toast: ToastService
  ) {
    this.userForm = this.fb.group({
      first_name: ['', [Validators.required]],
      last_name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', this.isEditMode ? [] : [Validators.required, Validators.minLength(6)]],
      production_id: [''],
      status: ['Inactivated'],
      master_access: ['Disabled'],
      super_user: [false],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.userId = +id;
      this.loadUser();
      // Remove password requirement in edit mode
      this.userForm.get('password')?.clearValidators();
      this.userForm.get('password')?.updateValueAndValidity();
    }
  }

  loadUser(): void {
    if (!this.userId) return;

    this.usersService.getUser(this.userId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.userForm.patchValue({
            first_name: response.data.first_name,
            last_name: response.data.last_name,
            email: response.data.email,
            production_id: response.data.production_id || '',
            status: response.data.status,
            master_access: response.data.master_access,
            super_user: response.data.super_user || false,
          });
          this.currentAvatarUrl = response.data.avatar_url || null;
        }
      },
      error: (err) => {
        this.toast.error('Failed to load user');
        this.router.navigate(['/users']);
      }
    });
  }

  onAvatarSelected(file: File | File[]): void {
    if (file) {
      this.selectedAvatar = Array.isArray(file) ? file[0] : file;
      if (this.selectedAvatar) {
        this.selectedAvatarPreview = URL.createObjectURL(this.selectedAvatar);
      }
    }
  }

  getFieldError(fieldName: string): string {
    const field = this.userForm.get(fieldName);
    if (field?.hasError('required') && field.touched) {
      return `${fieldName.charAt(0).toUpperCase() + fieldName.slice(1).replace('_', ' ')} is required`;
    }
    if (field?.hasError('email') && field.touched) {
      return 'Please enter a valid email';
    }
    if (field?.hasError('minlength') && field.touched) {
      return `Password must be at least ${field.errors?.['minlength'].requiredLength} characters`;
    }
    return '';
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.userForm.value;

    if (this.isEditMode && this.userId) {
      const updateData: UpdateUserRequest = {
        first_name: formValue.first_name,
        last_name: formValue.last_name,
        email: formValue.email,
        production_id: formValue.production_id || undefined,
        status: formValue.status,
        master_access: formValue.master_access,
        super_user: formValue.super_user,
      };
      if (formValue.password) {
        updateData.password = formValue.password;
      }
      if (this.selectedAvatar) {
        updateData.avatar = this.selectedAvatar;
      }

      this.usersService.updateUser(this.userId, updateData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('User updated successfully');
            this.router.navigate(['/users']);
          } else {
            this.toast.error(response.message || 'Failed to update user');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update user');
          this.loading = false;
        }
      });
    } else {
      const createData: CreateUserRequest = {
        first_name: formValue.first_name,
        last_name: formValue.last_name,
        email: formValue.email,
        password: formValue.password,
        production_id: formValue.production_id || undefined,
        status: formValue.status,
        master_access: formValue.master_access,
        super_user: formValue.super_user,
      };
      if (this.selectedAvatar) {
        createData.avatar = this.selectedAvatar;
      }

      this.usersService.createUser(createData).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('User created successfully');
            this.router.navigate(['/users']);
          } else {
            this.toast.error(response.message || 'Failed to create user');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create user');
          this.loading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/users']);
  }
}
