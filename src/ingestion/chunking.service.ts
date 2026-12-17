import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfigurationException } from '../exceptions/types/configuration.exception';
import { Document } from 'langchain';
import { IngestDocumentDto } from './dto/ingest-document.dto';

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

  chunkBySizeWithOverlap(
    texts: string[],
    fileName: string,
    ingestDocumentDto: IngestDocumentDto,
  ): Document[] {
    const chunks: Document[] = [];

    for (let i: number = 0; i < texts.length; i++) {
      const currentText = texts[i];

      if (!currentText || currentText.trim() === '') {
        continue;
      }

      const textParts = this.chunkOneTextBySizeWithOverlap(currentText);

      for (const textPart of textParts) {
        const chunk: Document = this.createDocument(
          textPart,
          fileName,
          i + 1,
          ingestDocumentDto,
        );
        chunks.push(chunk);
      }
    }

    return chunks;
  }

  private createDocument(
    text: string,
    fileName: string,
    pageNumber: number,
    ingestDocumentDto: IngestDocumentDto,
  ): Document {
    const chunk: Document = new Document({ pageContent: text });
    chunk.metadata.docTitle = fileName;
    chunk.metadata.page = pageNumber;
    chunk.metadata.insuranceType = ingestDocumentDto.insuranceType;
    chunk.metadata.departments = ingestDocumentDto.departments;
    chunk.metadata.language = ingestDocumentDto.language;
    return chunk;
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
