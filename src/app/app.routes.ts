import { Routes } from '@angular/router';
import { authGuard, guestGuard } from '@/app/core/guards/auth.guard';
import { LoginPageComponent } from '@/app/features/auth/pages/login/login-page.component';
import { RegisterPageComponent } from '@/app/features/auth/pages/register/register-page.component';
import { ProfilePageComponent } from '@/app/features/auth/pages/profile/profile-page.component';
import { VerifyEmailPageComponent } from '@/app/features/auth/pages/verify-email/verify-email-page.component';

export const routes: Routes = [
	{
		path: '',
		pathMatch: 'full',
		redirectTo: 'auth/login',
	},
	{
		path: 'auth/login',
		canActivate: [guestGuard],
		component: LoginPageComponent,
	},
	{
		path: 'auth/register',
		canActivate: [guestGuard],
		component: RegisterPageComponent,
	},
	{
		path: 'auth/profile',
		canActivate: [authGuard],
		component: ProfilePageComponent,
	},
	{
		path: 'auth/verify-email',
		component: VerifyEmailPageComponent,
	},
	{
		path: '**',
		redirectTo: 'auth/login',
	},
];
