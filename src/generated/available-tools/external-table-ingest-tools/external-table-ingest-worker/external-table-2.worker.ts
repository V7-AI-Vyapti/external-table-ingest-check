import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Job } from 'bullmq';
import { Client } from 'pg';
import { bulk_insert_entity_records } from '@vyapti/core';
import { multiply } from '@vyapti/function-registry';
import {
    bindUpdateProcessStatus,
    PROCESS_STATUS,
    runWithEntityIngestProcessStatus,
} from '@vyapti/core/entity-ingest-tool-utils';

type ExternalTableJobData = {
    process_id: number;
    source_entity_name: string;
    limit: number | undefined;
};

const EXTERNAL_TABLE_QUEUE = 'data_ingestion_external_table';
const EXTERNAL_TABLE_JOB = 'external_table_ingest_protocol_external_table_data';

@Processor(EXTERNAL_TABLE_QUEUE)
export class ExternalTableWorker extends WorkerHost {
    constructor(
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {
        super();
    }

    async process(job: Job<ExternalTableJobData>): Promise<void> {
        if (job.name !== EXTERNAL_TABLE_JOB) {
            return;
        }

        const updateProcessStatusForJob = bindUpdateProcessStatus({
            dataSource: this.dataSource,
        });

        await runWithEntityIngestProcessStatus({
            job: job,
            task: this.runExternalTable.bind(this),
            updateProcessStatus: updateProcessStatusForJob,
            runningStatus: PROCESS_STATUS.RUNNING,
            successStatus: PROCESS_STATUS.SUCCESS,
            failedStatus: PROCESS_STATUS.FAILED,
        });
    }

    private async runExternalTable(
        job: Job<ExternalTableJobData>,
    ): Promise<Record<string, unknown>> {
        const { limit } = job.data;
        const client = new Client({
            host: 'external-postgres',
            port: 5432,
            database: 'external_source',
            user: 'source',
            password: 'source',
        });
        await client.connect();
        let sourceRows: Record<string, unknown>[] = [];
        try {
            const queryText =
                typeof limit === 'number'
                    ? 'SELECT * FROM "public"."skill" LIMIT $1'
                    : 'SELECT * FROM "public"."skill"';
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
        let result = multiply({ a: 2, b: 3 });

        await bulk_insert_entity_records({
            dataSource: this.dataSource,
            entityName: 'worker_profile',
            data: result,
        });

        return {
            source_table: 'skill',
            source_record_count: sourceRows.length,
            ingested_record_count: Array.isArray(result) ? result.length : 1,
        };
    }
}

export { EXTERNAL_TABLE_QUEUE, EXTERNAL_TABLE_JOB };
