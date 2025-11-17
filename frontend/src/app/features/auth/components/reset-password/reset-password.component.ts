import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  resetPasswordForm!: FormGroup;
  isSubmitting = false;
  showPassword = false;
  showPasswordConfirmation = false;
  token: string | null = null;
  tokenValid = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token');

    if (!this.token) {
      this.tokenValid = false;
      this.toast.error('Invalid reset link');
      return;
    }

    this.initForm();
    this.verifyToken();
  }

  initForm(): void {
    this.resetPasswordForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8), this.passwordStrengthValidator]],
      password_confirmation: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  verifyToken(): void {
    if (!this.token) return;

    this.authService.verifyResetToken(this.token).subscribe({
      next: () => {
        this.tokenValid = true;
      },
      error: (error) => {
        console.error('Token verification error:', error);
        this.tokenValid = false;
        this.toast.error('This reset link is invalid or has expired');
      }
    });
  }

  passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (!value) return null;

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
    if (this.resetPasswordForm.invalid || !this.token) {
      this.markFormGroupTouched(this.resetPasswordForm);
      this.toast.error('Please fill in all required fields correctly');
      return;
    }

    this.isSubmitting = true;

    const { password } = this.resetPasswordForm.value;

    this.authService.resetPassword(this.token, password).subscribe({
      next: (response) => {
        this.toast.success('Password reset successfully! You can now log in with your new password.');
        this.isSubmitting = false;
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Reset password error:', error);
        const errorMessage = error.error?.message || 'Failed to reset password';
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
    const password = this.resetPasswordForm.get('password');
    if (!password || !password.value) return '';

    const errors = password.errors?.['passwordStrength'];
    if (!errors) return 'Strong password';

    const missing = [];
    if (!errors.hasUpperCase) missing.push('uppercase letter');
    if (!errors.hasLowerCase) missing.push('lowercase letter');
    if (!errors.hasNumeric) missing.push('number');
    if (!errors.hasSpecialChar) missing.push('special character');

    return missing.length > 0 ? `Missing: ${missing.join(', ')}` : '';
  }

  getPasswordStrengthClass(): string {
    const password = this.resetPasswordForm.get('password');
    if (!password || !password.value) return '';

    const errors = password.errors?.['passwordStrength'];
    if (!errors) return 'text-green-600 dark:text-green-400';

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

  backToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
