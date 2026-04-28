import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonComponent } from '@/components/ui/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '@/components/ui/card.component';
import { AlertComponent } from '@/components/ui/alert.component';
import { AuthService } from '@/app/core/services/auth.service';

@Component({
  selector: 'app-verify-email-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardDescriptionComponent,
    CardContentComponent,
    AlertComponent,
  ],
  templateUrl: './verify-email-page.component.html',
  styleUrl: './verify-email-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyEmailPageComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly isLoading = signal(true);
  protected readonly isSuccess = signal(false);
  protected readonly isError = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly email = signal('');

  ngOnInit(): void {
    this.verifyEmail();
  }

  private verifyEmail(): void {
    this.route.queryParams.subscribe((params) => {
      const email = params['email'];
      const token = params['token'];

      if (!email || !token) {
        this.setError('Invalid verification link. Missing email or token.');
        return;
      }

      this.email.set(email);
      this.authService.verifyEmail(email, token).subscribe({
        next: () => {
          this.isSuccess.set(true);
          this.isLoading.set(false);
          // Auto-redirect after 3 seconds
          setTimeout(() => {
            this.router.navigateByUrl('/auth/login');
          }, 3000);
        },
        error: (error) => {
          this.setError(
            error?.error?.message ??
              'Email verification failed. The link may have expired. Please request a new verification link.'
          );
        },
      });
    });
  }

  private setError(message: string): void {
    this.isError.set(true);
    this.isLoading.set(false);
    this.errorMessage.set(message);
  }

  protected redirectToResend(): void {
    this.router.navigate(['/auth/login'], {
      queryParams: { email: this.email() },
    });
  }
}
