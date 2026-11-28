import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../users/enums/user-role.enum';
import { ROLES_KEY } from '../types/auth.decorators';
import { TokensService } from '../tokens.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokensService: TokensService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles: UserRole[] = this.reflector.getAllAndOverride<
      UserRole[]
    >(ROLES_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredRoles) {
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

    return requiredRoles.includes(userRole);
  }
}
