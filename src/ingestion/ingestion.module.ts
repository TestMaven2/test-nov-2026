import { Module } from '@nestjs/common';
import { IngestionController } from './ingestion.controller';
import { IngestionService } from './ingestion.service';
import { VectorStorageModule } from '../vector-storage/vector-storage.module';

@Module({
  controllers: [IngestionController],
  providers: [IngestionService],
  imports: [VectorStorageModule],
})
export class IngestionModule {}
