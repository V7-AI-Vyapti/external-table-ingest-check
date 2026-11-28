import { Controller, Injectable, Query } from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
    buildPaginationMeta,
} from '@vyapti/core/custom_api_response';
import { WorkerProfile } from '@entities/worker_profile.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { ILike, IsNull } from 'typeorm';
import {
    buildAllowedOrder,
    normalizeSearch,
    resolvePagination,
} from '@vulcan/shared/utils/list-query';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const ListWorkerProfileQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    search: z.string().trim().optional().nullable(),
    sortBy: z
        .enum(['worker_profile_id', 'full_name'])
        .default('worker_profile_id'),
    sortOrder: z.preprocess(
        (value) => (typeof value === 'string' ? value.toUpperCase() : value),
        z.enum(['ASC', 'DESC']).default('DESC'),
    ),
});

export class ListWorkerProfileQueryDto extends createZodDto(
    ListWorkerProfileQuerySchema,
) {}

const LIST_WORKER_PROFILE_SORT_COLUMNS = {
    worker_profile_id: 'worker_profile_id',
    full_name: 'full_name',
} as const;

@Injectable()
export class ListWorkerProfileService {
    async list(query: ListWorkerProfileQueryDto) {
        const pagination = resolvePagination(query);
        const search = normalizeSearch(query.search);
        const where: Record<string, unknown> = {
            deleted_at: IsNull(),
        };
        if (search) {
            where.full_name = ILike(`%${search}%`);
        }
        const order = buildAllowedOrder({
            columns: LIST_WORKER_PROFILE_SORT_COLUMNS,
            sortBy: query.sortBy,
            sortOrder: query.sortOrder,
            defaultSortBy: 'worker_profile_id',
            defaultSortOrder: 'DESC',
        });
        const [rows, total] = await Promise.all([
            WorkerProfile.filter(where, {
                order,
                skip: pagination.skip,
                take: pagination.take,
            }),
            WorkerProfile.countOf(where),
        ]);
        return { items: rows, total, pagination };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class ListWorkerProfileController {
    constructor(private readonly service: ListWorkerProfileService) {}

    @RequirePermission('worker_profile', 'list')
    @buildEndpoint({
        method: API_METHOD_TYPES.GET,
        path: '/worker_profile',
        tags: ['worker_profile'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_profile list fetched',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async listWorkerProfile(
        @Query() query: ListWorkerProfileQueryDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const { items, total, pagination } = await this.service.list(query);
        return apiSuccess(items, {
            message: 'worker_profile list fetched',
            meta: buildPaginationMeta(pagination.page, pagination.limit, total),
        });
    }
}
