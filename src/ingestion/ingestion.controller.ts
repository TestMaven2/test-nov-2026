import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';
import { Public } from '../auth/types/auth.decorators';
import { IngestionService } from './ingestion.service';
import { IngestDocumentDto } from './dto/ingest-document.dto';

@Controller('ingestion')
export class IngestionController {
  constructor(private readonly service: IngestionService) {}

  @Public()
  @Post()
  async upload(@Body() ingestDocumentDto: IngestDocumentDto): Promise<void> {
    await this.service.ingest(ingestDocumentDto);
  }
}
