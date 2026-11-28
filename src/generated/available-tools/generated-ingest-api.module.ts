import { Module } from '@nestjs/common';
import { ExternalTableIngestToolsModule } from '@available-tools/external-table-ingest-tools/external-table-ingest-tools.module';

@Module({
    imports: [ExternalTableIngestToolsModule],
})
export class GeneratedIngestApiModule {}
