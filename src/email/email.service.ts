import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer/dist/mailer.service';
import { ConfigService } from '@nestjs/config';
import { User } from '../users/user.entity';
import { TokensService } from '../tokens/tokens.service';

@Injectable()
export class EmailService {
  // http://localhost:3000/users/confirm/8f7s7tf8s7f66saf
  private readonly host: string;
  private readonly port: string;
  
  constructor(
    private readonly mailerService: MailerService,
    private readonly configService: ConfigService,
    private readonly tokensService: TokensService,
  ) {
    this.host = this.configService.getOrThrow('SERVER_HOST');
    this.port = this.configService.getOrThrow('SERVER_PORT');
  }

  async sendConfirmationEmail(user: User): Promise<void> {
    const token = this.tokensService.generateEmailToken(user.id);
    const link = `http://${this.host}:${this.port}/users/confirm/${token}`;

    await this.mailerService.sendMail({
      to: user.email,
      subject: 'Confirm your registration',
      text:
        `Hello, ${user.name}! To confirm you registration click the link - ${link}`,
    });
  }
}
