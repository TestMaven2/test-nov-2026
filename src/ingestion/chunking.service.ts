import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfigurationException } from '../exceptions/types/configuration.exception';
import { Document } from 'langchain';

@Injectable()
export class ChunkingService {
  constructor(private readonly configService: ConfigService) {}

  chunkBySentences(text: string): string[] {
    return text.split(/(?<=[.!?])(?: |\r?\n)+/);
  }

  chunkByParagraphs(text: string): string[] {
    return text.split(/(?:\r?\n){2,}/);
  }

  chunkBySize(text: string): string[] {
    const chunkSize = this.getChunkSize();

    const result: string[] = [];
    const allWords = text.split(/\s+/);
    let start = 0;

    while (start < allWords.length) {
      const end = start + chunkSize;
      const chunk = allWords.slice(start, end).join(' ').trim();
      result.push(chunk);
      start = end;
    }

    return result;
  }

  chunkBySizeWithOverlap(texts: string[], fileName: string): Document[] {
    const chunks: Document[] = [];

    for (let i: number = 0; i < texts.length; i++) {
      const currentText: string = texts[i];

      if (currentText && currentText.trim() !== '') {
        const textParts: string[] =
          this.chunkOneTextBySizeWithOverlap(currentText);

        for (const textPart of textParts) {
          const chunk: Document = new Document({ pageContent: textPart });
          chunk.metadata.docTitle = fileName;
          chunk.metadata.page = i + 1;
          chunks.push(chunk);
        }
      }
    }

    return chunks;
  }

  chunkOneTextBySizeWithOverlap(text: string): string[] {
    const chunkSize = this.getChunkSize();
    const overlap = this.getOverlap(chunkSize);

    const result: string[] = [];
    const allWords = text.split(/\s+/);
    let start = 0;

    while (start < allWords.length) {
      const end = start + chunkSize;
      const chunk = allWords.slice(start, end).join(' ').trim();
      result.push(chunk);
      start = end - overlap;
    }

    return result;
  }

  private getChunkSize(): number {
    const chunkSize = Number(
      this.configService.getOrThrow('CHUNK_SIZE_IN_WORDS'),
    );

    if (chunkSize < 1) {
      throw new ConfigurationException(
        'CHUNK_SIZE_IN_WORDS should be greater than zero',
      );
    }

    return chunkSize;
  }

  private getOverlap(chunkSize: number): number {
    const overlap = Number(
      this.configService.getOrThrow('CHUNK_OVERLAP_IN_WORDS'),
    );

    if (overlap < 1) {
      throw new ConfigurationException(
        'CHUNK_OVERLAP_IN_WORDS should be greater than zero',
      );
    }

    if (overlap >= chunkSize) {
      throw new ConfigurationException(
        'CHUNK_OVERLAP_IN_WORDS should be less than CHUNK_SIZE_IN_WORDS',
      );
    }

    return overlap;
  }
}
