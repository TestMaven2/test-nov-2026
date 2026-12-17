import { Injectable } from '@nestjs/common';
import { VectorStorageService } from '../vector-storage/vector-storage.service';
import { AiService } from '../ai/ai.service';
import { PromptService } from './prompt.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly storageService: VectorStorageService,
    private readonly aiService: AiService,
    private readonly promptService: PromptService,
  ) {}

  async generateResponse(request: string): Promise<string> {
    let prompt = this.promptService.createPromptForInsuranceType(request);

    console.log('\nPrompt:\n');
    console.log(prompt + '\n');

    const insuranceType = await this.aiService.generateResponse(prompt);

    console.log('\nInsurance type:\n');
    console.log(insuranceType + '\n');

    const relevantChunks = await this.storageService.getRelevantChunks(
      request,
      insuranceType,
    );

    console.log('Question:');
    console.log(request + '\n');
    console.log('Relevant chunks:' + '\n');
    relevantChunks.forEach((c) => console.log(c + '\n'));

    prompt = this.promptService.createPromptForUserRequest(
      relevantChunks,
      request,
    );

    console.log('\nCreated prompt:\n');
    console.log(prompt + '\n');

    const response = await this.aiService.generateResponse(prompt);

    console.log('\nAI response:\n');
    console.log(response + '\n');

    return response;
  }
}
