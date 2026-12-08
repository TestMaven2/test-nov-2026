import { Body, Controller, Post } from '@nestjs/common';
import { IngestDocumentDto } from './dto/ingest-document.dto';
import { IngestionService } from './ingestion.service';
import { Public } from '../auth/types/auth.decorators';

@Controller('ingestion')
export class IngestionController {
  constructor(private readonly service: IngestionService) {}

  @Public()
  @Post()
  async upload(@Body() ingestDocumentDto: IngestDocumentDto): Promise<void> {
    await this.service.ingest(ingestDocumentDto);
  }
}
