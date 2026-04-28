import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  GoogleLoginRequest,
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RegisterRequest,
  RegisterResponse,
  UserResponse,
  ValidateTokenRequest,
  ValidateTokenResponse,
} from '@/app/core/models/auth.models';
import { environment } from '@/environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly authBaseUrl = `${environment.apiGatewayBaseUrl}/auth`;

  register(payload: RegisterRequest) {
    const formData = new FormData();
    formData.append('fullName', payload.fullName);
    formData.append('email', payload.email);
    formData.append('password', payload.password);
    formData.append('phone', payload.phone);
    formData.append('role', payload.role);
    formData.append('vehiclePlate', payload.vehiclePlate);

    if (payload.profilePic) {
      formData.append('profilePic', payload.profilePic);
    }

    return this.http.post<RegisterResponse>(`${this.authBaseUrl}/register`, formData);
  }

  login(payload: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.authBaseUrl}/login`, payload);
  }

  googleLogin(payload: GoogleLoginRequest) {
    return this.http.post<LoginResponse>(`${this.authBaseUrl}/google-login`, payload);
  }

  logout() {
    return this.http.post<{ message: string }>(`${this.authBaseUrl}/logout`, {});
  }

  refresh(payload: RefreshTokenRequest) {
    return this.http.post<LoginResponse>(`${this.authBaseUrl}/refresh`, payload);
  }

  profile() {
    return this.http.get<UserResponse>(`${this.authBaseUrl}/profile`);
  }

  validate(payload: ValidateTokenRequest) {
    return this.http.post<ValidateTokenResponse>(`${this.authBaseUrl}/validate`, payload);
  }

  verifyEmail(email: string, token: string) {
    const params = new HttpParams().set('email', email).set('token', token);
    return this.http.get<{ message: string }>(`${this.authBaseUrl}/verify-email`, { params });
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>(`${this.authBaseUrl}/forgot-password`, { email });
  }

  resendVerification(email: string) {
    return this.http.post<{ message: string }>(`${this.authBaseUrl}/resend-verification`, { email });
  }
}
