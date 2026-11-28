import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { externalTableIngestApiControllers } from '@available-tools/external-table-ingest-tools/external-table-ingest-api';
import {
    ExternalTableWorker,
    EXTERNAL_TABLE_QUEUE,
} from '@available-tools/external-table-ingest-tools/external-table-ingest-worker/external-table-2.worker';
import {
    ImportWorkersWorker,
    IMPORT_WORKERS_QUEUE,
} from '@available-tools/external-table-ingest-tools/external-table-ingest-worker/import-workers-1.worker';

@Module({
    imports: [
        BullModule.forRoot({
            connection: {
                host: process.env.QUEUE_REDIS_HOST ?? '127.0.0.1',
                port: Number.parseInt(
                    process.env.QUEUE_REDIS_PORT ?? '6379',
                    10,
                ),
                username: process.env.QUEUE_REDIS_USERNAME || undefined,
                password: process.env.QUEUE_REDIS_PASSWORD || undefined,
                db: Number.parseInt(process.env.QUEUE_REDIS_DB ?? '0', 10),
                maxRetriesPerRequest: null,
            },
        }),
        BullModule.registerQueue({ name: EXTERNAL_TABLE_QUEUE }),
        BullModule.registerQueue({ name: IMPORT_WORKERS_QUEUE }),
    ],
    controllers: [...externalTableIngestApiControllers],
    providers: [ExternalTableWorker, ImportWorkersWorker],
    exports: [],
})
export class ExternalTableIngestToolsModule {}
