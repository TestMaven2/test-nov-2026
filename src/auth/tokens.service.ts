import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import { UserRole } from '../users/enums/user-role.enum';

@Injectable()
export class TokensService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;

  constructor(private readonly configService: ConfigService) {
    this.accessSecret = this.configService.getOrThrow('JWT_ACCESS_SECRET');
    this.refreshSecret = this.configService.getOrThrow('JWT_REFRESH_SECRET');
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
