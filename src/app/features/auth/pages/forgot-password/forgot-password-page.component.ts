import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '@/components/ui/button.component';
import {
  CardComponent,
  CardContentComponent,
  CardDescriptionComponent,
  CardFooterComponent,
  CardHeaderComponent,
  CardTitleComponent,
} from '@/components/ui/card.component';
import { InputComponent } from '@/components/ui/input.component';
import { LabelComponent } from '@/components/ui/label.component';
import { AlertComponent } from '@/components/ui/alert.component';
import { SeparatorComponent } from '@/components/ui/separator.component';
import { AuthService } from '@/app/core/services/auth.service';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardDescriptionComponent,
    CardContentComponent,
    CardFooterComponent,
    InputComponent,
    LabelComponent,
    AlertComponent,
    SeparatorComponent,
  ],
  templateUrl: './forgot-password-page.component.html',
  styleUrl: './forgot-password-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPageComponent {
  private readonly authService = inject(AuthService);

  protected readonly loading = signal(false);
  protected readonly successMessage = signal('');
  protected readonly errorMessage = signal('');
  protected readonly email = signal('');

  protected onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');

    if (!this.email()) {
      this.errorMessage.set('Email is required.');
      return;
    }

    if (!this.isValidEmail(this.email())) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }

    this.loading.set(true);

    this.authService.forgotPassword(this.email().trim()).subscribe({
      next: () => {
        this.successMessage.set(
          'Password reset link has been sent to your email. Please check your inbox and follow the instructions.'
        );
        this.email.set('');
      },
      error: (error) => {
        this.errorMessage.set(
          error?.error?.message ?? 'Failed to send reset link. Please try again.'
        );
      },
      complete: () => {
        this.loading.set(false);
      },
    });
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
