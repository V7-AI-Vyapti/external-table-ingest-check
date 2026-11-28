import { Module } from '@nestjs/common';
import { ExternalTableIngestToolsModule } from '@available-tools/external-table-ingest-tools/external-table-ingest-tools.module';
import { GeneratedExternalTableIngestBackgroundWorkersModule } from './generated-external-table-ingest-background-workers.module';

@Module({
    imports: [
        ExternalTableIngestToolsModule,
        GeneratedExternalTableIngestBackgroundWorkersModule,
    ],
})
export class GeneratedIngestWorkersModule {}
