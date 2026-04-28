import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnInit,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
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
import { AuthSessionService } from '@/app/core/services/auth-session.service';
import { GoogleIdentityService } from '@/app/core/services/google-identity.service';
import { environment } from '@/environments/environment';

@Component({
  selector: 'app-login-page',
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
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent implements OnInit, AfterViewInit {
  private readonly authService = inject(AuthService);
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly googleIdentity = inject(GoogleIdentityService);

  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly inlineMessage = signal('');
  protected readonly googleLoading = signal(false);

  protected readonly email = signal('');
  protected readonly password = signal('');

  private readonly googleButtonRef = viewChild<ElementRef<HTMLDivElement>>('googleButtonRef');

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const email = params['email'];
      if (typeof email === 'string' && email.trim()) {
        this.email.set(email.trim());
      }
    });
  }

  async ngAfterViewInit(): Promise<void> {
    await this.setupGoogleButton();
  }

  protected onSubmit(): void {
    this.errorMessage.set('');
    this.inlineMessage.set('');

    if (!this.email() || !this.password()) {
      this.errorMessage.set('Email and password are required.');
      return;
    }

    this.loading.set(true);

    this.authService
      .login({
        email: this.email().trim(),
        password: this.password(),
      })
      .subscribe({
        next: (response) => {
          this.authSession.setSession(response);
          this.router.navigateByUrl('/auth/profile');
        },
        error: (error) => {
          this.errorMessage.set(error?.error?.message ?? 'Login failed. Please try again.');
          this.loading.set(false);
        },
        complete: () => {
          this.loading.set(false);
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
      this.errorMessage.set('Could not initialize Google login.');
    } finally {
      this.googleLoading.set(false);
    }
  }

  private handleGoogleCredential(idToken: string): void {
    this.errorMessage.set('');
    this.googleLoading.set(true);

    this.authService
      .googleLogin({ idToken })
      .subscribe({
        next: (response) => {
          this.authSession.setSession(response);
          this.router.navigateByUrl('/auth/profile');
        },
        error: (error) => {
          this.errorMessage.set(error?.error?.message ?? 'Google login failed. Please try again.');
          this.googleLoading.set(false);
        },
        complete: () => {
          this.googleLoading.set(false);
        },
      });
  }

  protected triggerForgotPassword(): void {
    this.errorMessage.set('');
    this.inlineMessage.set('');

    if (!this.email()) {
      this.errorMessage.set('Enter your email address first.');
      return;
    }

    this.authService.forgotPassword(this.email().trim()).subscribe({
      next: () => {
        this.inlineMessage.set('Password reset link sent to your inbox.');
      },
      error: (error) => {
        this.errorMessage.set(error?.error?.message ?? 'Failed to send password reset link.');
      },
    });
  }
}
