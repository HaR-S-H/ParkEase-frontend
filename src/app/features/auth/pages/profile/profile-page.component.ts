import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Router } from '@angular/router';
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
import { AuthSessionService } from '@/app/core/services/auth-session.service';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    ButtonComponent,
    CardComponent,
    CardHeaderComponent,
    CardTitleComponent,
    CardDescriptionComponent,
    CardContentComponent,
    AlertComponent,
  ],
  templateUrl: './profile-page.component.html',
  styleUrl: './profile-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePageComponent {
  private readonly authService = inject(AuthService);
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly message = signal('');
  protected readonly errorMessage = signal('');

  protected readonly user = computed(() => this.authSession.user());

  constructor() {
    this.fetchProfile();
  }

  protected fetchProfile(): void {
    this.errorMessage.set('');
    this.loading.set(true);

    this.authService.profile().subscribe({
      next: (profile) => {
        this.authSession.setSession({
          token: this.authSession.accessToken() || '',
          refreshToken: this.authSession.refreshToken() || '',
          expiresAt: this.authSession.expiresAt() || new Date(Date.now() + 10 * 60 * 1000).toISOString(),
          user: profile,
        });
        this.message.set('Profile synced with AuthService via API Gateway.');
      },
      error: () => {
        this.errorMessage.set('Failed to fetch profile. Your token may be expired.');
      },
      complete: () => {
        this.loading.set(false);
      },
    });
  }

  protected refreshToken(): void {
    const refreshToken = this.authSession.refreshToken();
    if (!refreshToken) {
      this.errorMessage.set('Refresh token not found. Please login again.');
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.refresh({ refreshToken }).subscribe({
      next: (response) => {
        this.authSession.setSession(response);
        this.message.set('Token refreshed successfully.');
      },
      error: () => {
        this.errorMessage.set('Refresh token failed. Please login again.');
      },
      complete: () => {
        this.loading.set(false);
      },
    });
  }

  protected logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.authSession.clearSession();
        this.router.navigateByUrl('/auth/login');
      },
      error: () => {
        this.authSession.clearSession();
        this.router.navigateByUrl('/auth/login');
      },
    });
  }
}
