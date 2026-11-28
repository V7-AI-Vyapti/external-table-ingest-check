import { Module } from '@nestjs/common';
import { ExternalTableIngestToolsModule } from '@available-tools/external-table-ingest-tools/external-table-ingest-tools.module';
import { WorkerQueueInfrastructureModule } from '../../workers/worker-queue-infrastructure.module';

/**
 * External-table-ingest BullMQ processors (codegen):
 * - ExternalTableWorker → available-tools/external-table-ingest-tools/external-table-ingest-worker/external-table-2.worker.ts
 * - ImportWorkersWorker → available-tools/external-table-ingest-tools/external-table-ingest-worker/import-workers-1.worker.ts
 */

@Module({
    imports: [WorkerQueueInfrastructureModule, ExternalTableIngestToolsModule],
    providers: [],
    exports: [ExternalTableIngestToolsModule],
})
export class GeneratedExternalTableIngestBackgroundWorkersModule {}
