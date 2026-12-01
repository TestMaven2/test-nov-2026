import { Injectable } from '@nestjs/common';
import { User } from '../users/user.entity';
import { MailerService } from '@nestjs-modules/mailer';
import { ConfigService } from '@nestjs/config';
import { TokensService } from '../tokens/tokens.service';

@Injectable()
export class EmailService {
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
      text: `To confirm your registration click the link - ${link}`,
    });
  }
}
