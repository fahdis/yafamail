import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  isSubmitting = false;
  showPassword = false;
  showPasswordConfirmation = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.registerForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.minLength(2)]],
      last_name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), this.passwordStrengthValidator]],
      password_confirmation: ['', Validators.required],
      agree_to_terms: [false, Validators.requiredTrue]
    }, { validators: this.passwordMatchValidator });
  }

  passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) {
      return null;
    }

    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumeric = /[0-9]/.test(value);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(value);

    const passwordValid = hasUpperCase && hasLowerCase && hasNumeric && hasSpecialChar;

    if (!passwordValid) {
      return {
        passwordStrength: {
          hasUpperCase,
          hasLowerCase,
          hasNumeric,
          hasSpecialChar
        }
      };
    }

    return null;
  }

  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const passwordConfirmation = group.get('password_confirmation')?.value;

    if (password && passwordConfirmation && password !== passwordConfirmation) {
      return { passwordMismatch: true };
    }

    return null;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched(this.registerForm);
      this.toast.error('Please fill in all required fields correctly');
      return;
    }

    this.isSubmitting = true;

    const { password_confirmation, agree_to_terms, ...registrationData } = this.registerForm.value;

    this.authService.register(registrationData).subscribe({
      next: (response) => {
        this.toast.success('Registration successful! Please check your email to verify your account.');
        this.isSubmitting = false;
        this.router.navigate(['/auth/login'], {
          queryParams: { message: 'Please verify your email before logging in' }
        });
      },
      error: (error) => {
        console.error('Registration error:', error);
        const errorMessage = error.error?.message || error.error?.errors?.email?.[0] || 'Registration failed';
        this.toast.error(errorMessage);
        this.isSubmitting = false;
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  togglePasswordConfirmationVisibility(): void {
    this.showPasswordConfirmation = !this.showPasswordConfirmation;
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

  getPasswordStrengthText(): string {
    const password = this.registerForm.get('password');
    if (!password || !password.value) {
      return '';
    }

    const errors = password.errors?.['passwordStrength'];
    if (!errors) {
      return 'Strong password';
    }

    const missing = [];
    if (!errors.hasUpperCase) missing.push('uppercase letter');
    if (!errors.hasLowerCase) missing.push('lowercase letter');
    if (!errors.hasNumeric) missing.push('number');
    if (!errors.hasSpecialChar) missing.push('special character');

    return missing.length > 0 ? `Missing: ${missing.join(', ')}` : '';
  }

  getPasswordStrengthClass(): string {
    const password = this.registerForm.get('password');
    if (!password || !password.value) {
      return '';
    }

    const errors = password.errors?.['passwordStrength'];
    if (!errors) {
      return 'text-green-600 dark:text-green-400';
    }

    const strength = [
      errors.hasUpperCase,
      errors.hasLowerCase,
      errors.hasNumeric,
      errors.hasSpecialChar
    ].filter(Boolean).length;

    if (strength <= 1) return 'text-red-600 dark:text-red-400';
    if (strength <= 2) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-blue-600 dark:text-blue-400';
  }
}
