import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-verify-email',
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.scss']
})
export class VerifyEmailComponent implements OnInit {
  isVerifying = true;
  verificationSuccess = false;
  verificationMessage = '';
  token: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.paramMap.get('token');

    if (!this.token) {
      this.isVerifying = false;
      this.verificationSuccess = false;
      this.verificationMessage = 'Invalid verification link';
      this.toast.error('Invalid verification link');
      return;
    }

    this.verifyEmail();
  }

  verifyEmail(): void {
    if (!this.token) return;

    this.authService.verifyEmail(this.token).subscribe({
      next: (response) => {
        this.isVerifying = false;
        this.verificationSuccess = true;
        this.verificationMessage = response.message || 'Email verified successfully!';
        this.toast.success(this.verificationMessage);
      },
      error: (error) => {
        console.error('Email verification error:', error);
        this.isVerifying = false;
        this.verificationSuccess = false;
        this.verificationMessage = error.error?.message || 'Email verification failed. The link may be invalid or expired.';
        this.toast.error(this.verificationMessage);
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  resendVerification(): void {
    // Implement resend verification email logic if needed
    this.toast.info('Please contact support to resend verification email');
  }
}
