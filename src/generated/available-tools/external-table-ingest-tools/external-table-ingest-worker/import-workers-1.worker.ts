import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { Client } from 'pg';
import { bulk_insert_entity_records } from '@vyapti/core';
import { map_dict_list_on_key_value } from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type ImportWorkersJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const IMPORT_WORKERS_QUEUE = 'data_ingestion_import_workers';
const IMPORT_WORKERS_JOB = 'external_table_ingest_protocol_import_workers_data';

@Processor(IMPORT_WORKERS_QUEUE)
export class ImportWorkersWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ImportWorkersJobData>): Promise<void> {
        if (job.name !== IMPORT_WORKERS_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runImportWorkers.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runImportWorkers(
        job: Job<ImportWorkersJobData>,
    ): Promise<Record<string, unknown>> {
        const { limit } = job.data;
        const client = new Client({
            host: 'host.docker.internal',
            port: 5433,
            database: 'external_source',
            user: 'source',
            password: 'source',
        });
        await client.connect();
        let sourceRows: Record<string, unknown>[] = [];
        try {
            const queryText =
                typeof limit === 'number'
                    ? 'SELECT * FROM "public"."worker" LIMIT $1'
                    : 'SELECT * FROM "public"."worker"';
            const queryResult =
                typeof limit === 'number'
                    ? await client.query(queryText, [limit])
                    : await client.query(queryText);
            sourceRows = queryResult.rows as Record<string, unknown>[];
        } finally {
            await client.end();
        }
        const records: Record<string, unknown>[] = [];
        for (const row of sourceRows) {
            const plain: Record<string, unknown> = {};
            for (const [key, value] of Object.entries(row)) {
                plain[key] =
                    value instanceof Date ? value.toISOString() : value;
            }
            records.push(plain);
        }

        // generated tool_details chain
        let rows = map_dict_list_on_key_value({
            records: records,
            field_mapping: '{"full_name":"full_name"}',
        });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker_profile',
            data: rows,
        });

        return {
            source_table: 'worker',
            source_record_count: sourceRows.length,
            ingested_record_count: Array.isArray(rows) ? rows.length : 1,
        };
    }
}

export { IMPORT_WORKERS_QUEUE, IMPORT_WORKERS_JOB };
