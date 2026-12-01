import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../types/auth.decorators';
import { TokensService } from '../../tokens/tokens.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokensService: TokensService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic: boolean = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const accessToken = this.tokensService.getTokenFromCookies(
      request.headers.cookie,
      'access-token',
    );

    if (!accessToken) {
      throw new UnauthorizedException();
    }

    const userRole =
      this.tokensService.validateAccessTokenAndGetRole(accessToken);
    request.user = { role: userRole };
    return true;
  }
}
