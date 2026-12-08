import { Injectable } from '@nestjs/common';
import { QdrantVectorStore } from '@langchain/qdrant';
import { Document } from 'langchain';

@Injectable()
export class VectorStorageService {
  constructor(private readonly vectorStore: QdrantVectorStore) {}

  async saveToDb(text: string): Promise<void> {
    const document = new Document({ pageContent: text });
    await this.vectorStore.addDocuments([document]);
  }
}
