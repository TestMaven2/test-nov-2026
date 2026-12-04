import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import { UserRole } from '../users/enums/user-role.enum';
import { RegistrationException } from '../exceptions/types/registration.exception';

@Injectable()
export class TokensService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly emailSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.accessSecret = this.configService.getOrThrow('JWT_ACCESS_SECRET');
    this.refreshSecret = this.configService.getOrThrow('JWT_REFRESH_SECRET');
    this.emailSecret = this.configService.getOrThrow('JWT_EMAIL_SECRET');
  }

  generateEmailToken(userId: number): string {
    return jwt.sign({ userId }, this.emailSecret, {
      expiresIn: '12h',
    });
  }

  validateEmailTokenAndGetUserId(token: string): number {
    const payload = jwt.verify(token, this.emailSecret);
    if (
      payload !== null &&
      typeof payload === 'object' &&
      'userId' in payload
    ) {
      return payload.userId;
    }
    throw new RegistrationException(
      'Confirmation error. Please register again.'
    );
  }

  generateAccessToken(userRole: UserRole): string {
    return jwt.sign({ role: userRole }, this.accessSecret, {
      expiresIn: '15m',
    });
  }

  generateRefreshToken(userRole: UserRole): string {
    return jwt.sign({ role: userRole }, this.refreshSecret, {
      expiresIn: '12h',
    });
  }

  isUserRole(value: unknown): value is UserRole {
    return Object.values(UserRole).includes(value as UserRole);
  }

  validateTokenAndGetRole(token: string, secret: string): UserRole {
    const payload = jwt.verify(token, secret);
    if (
      payload !== null &&
      typeof payload === 'object' &&
      'role' in payload &&
      this.isUserRole(payload.role)
    ) {
      return payload.role;
    }
    throw new UnauthorizedException();
  }

  validateAccessTokenAndGetRole(accessToken: string): UserRole {
    return this.validateTokenAndGetRole(accessToken, this.accessSecret);
  }

  validateRefreshTokenAndGetRole(refreshToken: string): UserRole {
    return this.validateTokenAndGetRole(refreshToken, this.refreshSecret);
  }

  getTokenFromCookies(
    cookies: string | undefined,
    tokenTitle: string,
  ): string | null {
    if (cookies === undefined) {
      return null;
    }

    const cookiesList: string[] = cookies.split('; ');
    for (const cookie of cookiesList) {
      if (cookie.startsWith(`${tokenTitle}=`)) {
        return cookie.split('=', 2)[1];
      }
    }
    return null;
  }
}
