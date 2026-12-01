import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { TokensModule } from '../tokens/tokens.module';

@Module({
  providers: [AuthService],
  exports: [AuthService],
  imports: [UsersModule, TokensModule],
  controllers: [AuthController],
})
export class AuthModule {}
