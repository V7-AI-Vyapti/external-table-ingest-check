import { Body, Controller, Inject } from '@nestjs/common';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { DataSource } from 'typeorm';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import {
    createProcessEntity,
    PROCESS_STATUS,
} from '@vyapti/core/entity-ingest-tool-utils';
import {
    EXTERNAL_TABLE_QUEUE,
    EXTERNAL_TABLE_JOB,
} from '@available-tools/external-table-ingest-tools/external-table-ingest-worker/external-table-2.worker';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const TriggerExternalTableRequestSchema = z.object({
    limit: z.coerce.number().int().min(1).optional(),
});

export class TriggerExternalTableRequestDto extends createZodDto(
    TriggerExternalTableRequestSchema,
) {}

type TriggerExternalTableResponseDto = {
    source_table: 'skill';
    process_id: number;
    job_id: string;
    status: 'INITIATED';
};

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class TriggerExternalTableController {
    constructor(
        @InjectQueue(EXTERNAL_TABLE_QUEUE)
        private readonly dataIngestionQueue: Queue,
        @Inject(DataSource)
        private readonly dataSource: DataSource,
    ) {}

    @RequirePermission('external_table', 'run')
    @buildEndpoint({
        method: API_METHOD_TYPES.POST,
        path: '/external-tables/ingest/external-table',
        tags: ['External Table Ingest'],
        responses: {
            [HTTP_STATUS_CODES.CREATED]: ' initiated',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async triggerExternalTable(
        @Body() body: TriggerExternalTableRequestDto,
    ): Promise<ApiSuccessResponse<TriggerExternalTableResponseDto>> {
        const limit = body.limit;
        const processName = `external_table_skill_${Date.now()}`;
        const currentTimestamp = new Date().toISOString();
        const processMetadata = {
            source_table: 'skill',
            target_entity_name: 'worker_profile',
            triggered_at: currentTimestamp,
            limit: limit ?? null,
        };
        const processId = await createProcessEntity({
            dataSource: this.dataSource,
            process_name: processName,
            process_status_name: PROCESS_STATUS.QUEUED,
            tool_type_name: 'external_table_ingest_protocol',
            tool_name: 'external_table',
            process_metadata: processMetadata,
            description: '',
        });
        const job = await this.dataIngestionQueue.add(EXTERNAL_TABLE_JOB, {
            process_id: processId,
            source_entity_name: 'skill',
            limit,
        });
        return apiSuccess({
            source_table: 'skill',
            process_id: processId,
            job_id: String(job.id),
            status: 'INITIATED',
        });
    }
}
