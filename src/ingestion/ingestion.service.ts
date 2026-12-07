import { Injectable } from '@nestjs/common';
import { VectorStorageService } from '../vector-storage/vector-storage.service';
import { IngestDocumentDto } from './dto/ingest-document.dto';

@Injectable()
export class IngestionService {
  constructor(private readonly storageService: VectorStorageService) {}

  async ingest(ingestDocumentDto: IngestDocumentDto): Promise<void> {
    await this.storageService.saveToDb(ingestDocumentDto.text);
  }
}
