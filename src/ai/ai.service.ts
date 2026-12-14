import { Injectable } from '@nestjs/common';
import { GeminiClient } from './clients/gemini.client';
import { ConfigService } from '@nestjs/config';
import { ConfigurationException } from '../exceptions/types/configuration.exception';
import { OpenAiClient } from './clients/openai.client';

@Injectable()
export class AiService {
  private readonly primaryGenerationProvider: string;

  constructor(
    private readonly geminiClient: GeminiClient,
    private readonly openAiClient: OpenAiClient,
    private readonly configService: ConfigService,
  ) {
    this.primaryGenerationProvider = this.configService.getOrThrow(
      'PRIMARY_GENERATION_PROVIDER',
    );
  }

  async generateResponse(message: string): Promise<string> {
    switch (this.primaryGenerationProvider) {
      case 'openai':
        return this.openAiClient.generateContent(message);
      case 'google':
        return this.geminiClient.generateContent(message);
      default:
        throw new ConfigurationException(
          `${this.primaryGenerationProvider} AI provider is not supported`,
        );
    }
  }
}
