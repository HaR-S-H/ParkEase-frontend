import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
import { AuthService } from '@/app/core/services/auth.service';
import { AuthSessionService } from '@/app/core/services/auth-session.service';
import { GoogleIdentityService } from '@/app/core/services/google-identity.service';
import { SeparatorComponent } from '@/components/ui/separator.component';
import { environment } from '@/environments/environment';

@Component({
  selector: 'app-register-page',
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
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterPageComponent implements AfterViewInit {
  private readonly authService = inject(AuthService);
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly googleIdentity = inject(GoogleIdentityService);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly successMessage = signal('');
  protected readonly googleLoading = signal(false);
  protected readonly resendLoading = signal(false);
  protected readonly resendMessage = signal('');

  protected readonly fullName = signal('');
  protected readonly email = signal('');
  protected readonly phone = signal('');
  protected readonly role = signal<'DRIVER' | 'MANAGER' | 'ADMIN'>('DRIVER');
  protected readonly vehiclePlate = signal('');
  protected readonly password = signal('');
  protected readonly profilePic = signal<File | undefined>(undefined);

  protected readonly roleOptions: Array<'DRIVER' | 'MANAGER' | 'ADMIN'> = [
    'DRIVER',
    'MANAGER',
  ];

  private readonly googleButtonRef = viewChild<ElementRef<HTMLDivElement>>('googleButtonRef');

  async ngAfterViewInit(): Promise<void> {
    await this.setupGoogleButton();
  }

  protected onProfilePicChanged(event: Event): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0];
    this.profilePic.set(file);
  }

  protected onSubmit(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    this.resendMessage.set('');

    if (!this.fullName() || !this.email() || !this.password() || !this.phone() || !this.vehiclePlate()) {
      this.errorMessage.set('Please fill all required fields.');
      return;
    }

    this.loading.set(true);

    this.authService
      .register({
        fullName: this.fullName().trim(),
        email: this.email().trim(),
        password: this.password(),
        phone: this.phone().trim(),
        role: this.role(),
        vehiclePlate: this.vehiclePlate().trim(),
        profilePic: this.profilePic(),
      })
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.message || 'Registration successful. Please sign in.');
          this.router.navigateByUrl('/auth/login');
        },
        error: (error) => {
          this.errorMessage.set(error?.error?.message ?? 'Registration failed. Please try again.');
          this.loading.set(false);
        },
        complete: () => {
          this.loading.set(false);
        },
      });
  }

  protected resendVerification(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
    this.resendMessage.set('');

    if (!this.email()) {
      this.errorMessage.set('Enter your email first, then click Resend Verification.');
      return;
    }

    if (!this.isValidEmail(this.email())) {
      this.errorMessage.set('Please enter a valid email address.');
      return;
    }

    this.resendLoading.set(true);

    this.authService.resendVerification(this.email().trim()).subscribe({
      next: () => {
        this.resendMessage.set('Verification email sent. Check your inbox for the link.');
      },
      error: (error) => {
        this.errorMessage.set(
          error?.error?.message ?? 'Failed to resend verification email. Please try again.'
        );
      },
      complete: () => {
        this.resendLoading.set(false);
      },
    });
  }

  private async setupGoogleButton(): Promise<void> {
    try {
      this.googleLoading.set(true);
      await this.googleIdentity.loadSdk();

      if (!window.google?.accounts?.id) {
        this.googleLoading.set(false);
        return;
      }

      window.google.accounts.id.initialize({
        client_id: environment.googleClientId,
        callback: (response: { credential: string }) => {
          this.handleGoogleCredential(response.credential);
        },
        ux_mode: 'popup',
      });

      const buttonHost = this.googleButtonRef()?.nativeElement;
      if (buttonHost) {
        buttonHost.innerHTML = '';
        window.google.accounts.id.renderButton(buttonHost, {
          theme: 'outline',
          size: 'large',
          shape: 'pill',
          width: '320',
          text: 'continue_with',
        });
      }
    } catch {
      this.errorMessage.set('Could not initialize Google sign-up.');
    } finally {
      this.googleLoading.set(false);
    }
  }

  private handleGoogleCredential(idToken: string): void {
    this.errorMessage.set('');
    this.googleLoading.set(true);

    this.authService.googleLogin({ idToken }).subscribe({
      next: (response) => {
        this.authSession.setSession(response);
        this.router.navigateByUrl('/auth/profile');
      },
      error: (error) => {
        this.errorMessage.set(error?.error?.message ?? 'Google sign-up failed. Please try again.');
        this.googleLoading.set(false);
      },
      complete: () => {
        this.googleLoading.set(false);
      },
    });
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
