import { Injectable } from '@nestjs/common';
import { VectorStorageService } from '../vector-storage/vector-storage.service';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly storageService: VectorStorageService,
    private readonly aiService: AiService,
  ) {}

  async generateResponse(request: string): Promise<string> {
    const relevantChunks = await this.storageService.getRelevantChunks(request);

    console.log('Question:');
    console.log(request + '\n');
    console.log('Relevant chunks:' + '\n');
    relevantChunks.forEach((c) => console.log(c + '\n'));

    const prompt: string = this.createPrompt(relevantChunks, request);

    console.log('\nCreated prompt:\n');
    console.log(prompt + '\n');

    const response = await this.aiService.generateResponse(prompt);

    console.log('\nAI response:\n');
    console.log(response + '\n');

    return response
  }

  private createPrompt(chunks: string[], request: string): string {
    return `Сгенерируй ответ, основываясь только на предоставленном контексте.
Дай только ответ, не упоминай в ответе контекст.

Контекст:

${chunks.join('\n\n')}

Конец контекста.

Вопрос:
${request}`;
  }
}
