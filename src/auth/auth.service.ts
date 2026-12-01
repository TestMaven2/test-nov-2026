import { Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { TokensService } from '../tokens/tokens.service';
import { LoginRequestDto } from './dto/login-request.dto';
import { TokenResponseDto } from './dto/token-response.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly tokensService: TokensService,
  ) {}

  async getAuthenticatedUser(
    username: string,
    password: string,
  ): Promise<User> {
    const user = await this.usersService.getConfirmedByEmail(username);
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password,
    );

    if (!isPasswordCorrect) {
      throw new UnauthorizedException();
    }

    return user;
  }

  async login(loginDto: LoginRequestDto): Promise<TokenResponseDto> {
    const user = await this.getAuthenticatedUser(
      loginDto.email,
      loginDto.password,
    );

    const accessToken = this.tokensService.generateAccessToken(user.role);
    const refreshToken = this.tokensService.generateRefreshToken(user.role);

    const tokenDto = new TokenResponseDto();
    tokenDto.accessToken = accessToken;
    tokenDto.refreshToken = refreshToken;

    return tokenDto;
  }

  async refreshAccessToken(cookies: string | undefined): Promise<string> {
    if (cookies === undefined) {
      throw new UnauthorizedException();
    }

    const refreshToken = this.tokensService.getTokenFromCookies(
      cookies,
      'refresh-token',
    );

    if (!refreshToken) {
      throw new UnauthorizedException();
    }

    const userRole =
      this.tokensService.validateRefreshTokenAndGetRole(refreshToken);

    return this.tokensService.generateAccessToken(userRole);
  }
}
