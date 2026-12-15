import { Injectable } from '@nestjs/common';
import { VectorStorageService } from '../vector-storage/vector-storage.service';

@Injectable()
export class ChatService {
  constructor(private readonly storageService: VectorStorageService) {}

  async generateResponse(request: string): Promise<string> {
    const relevantChunks = await this.storageService.getRelevantChunks(request);

    console.log('Question:');
    console.log(request + '\n');
    console.log('Relevant chunks:' + '\n');
    relevantChunks.forEach(c => console.log(c + '\n'));

    return 'Здесь будет ответ ИИ';
  }
}
