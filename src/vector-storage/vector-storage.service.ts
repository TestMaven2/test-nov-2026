import { Injectable } from '@nestjs/common';
import { Document } from 'langchain';
import { QdrantVectorStore } from '@langchain/qdrant';

@Injectable()
export class VectorStorageService {

  constructor(
    private readonly vectorStore: QdrantVectorStore,
  ) {}

  async saveToDb(text: string): Promise<void> {
    const document: Document = new Document({ pageContent: text });
    await this.vectorStore.addDocuments([document]);
  }
}
