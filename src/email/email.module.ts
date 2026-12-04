import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { MailerModule } from '@nestjs-modules/mailer/dist/mailer.module';
import { ConfigService } from '@nestjs/config';
import { TokensModule } from '../tokens/tokens.module';

@Module({
  providers: [EmailService],
  exports: [EmailService],
  imports: [
    TokensModule,
    MailerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        transport: {
          host: configService.getOrThrow('SMTP_HOST'),
          port: configService.getOrThrow('SMTP_PORT'),
          secure: false,
          auth: {
            user: configService.getOrThrow('SMTP_USER'),
            pass: configService.getOrThrow('SMTP_PASS'),
          },
          tls: {
            rejectUnauthorized: false,
          },
        },
        defaults: {
          from: '"Insurance company" <ait.andrey.mailer@gmail.com>',
        },
      }),
    }),
  ],
})
export class EmailModule {}
