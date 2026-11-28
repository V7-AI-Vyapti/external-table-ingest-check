import {
    Body,
    Controller,
    Injectable,
    NotFoundException,
    Param,
} from '@nestjs/common';
import { buildEndpoint } from '@vyapti/core/custom_api';
import {
    apiSuccess,
    type ApiSuccessResponse,
} from '@vyapti/core/custom_api_response';
import { WorkerProfile } from '@entities/worker_profile.entity';
import { API_METHOD_TYPES, HTTP_STATUS_CODES } from '@vulcan/shared/constants';
import { VULCAN_API_CONFIG } from '@vulcan/vulcan.config';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { AUTH_BEARER_DECORATORS, AUTH_MESSAGES } from '@vyapti/auth';
import { RequirePermission } from '@vyapti/rbac';

export const UpdateWorkerProfileRequestSchema = z
    .object({
        full_name: z.string(),
    })
    .partial();

export class UpdateWorkerProfileRequestDto extends createZodDto(
    UpdateWorkerProfileRequestSchema,
) {}

export const WorkerProfileIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerProfileIdParamsDto extends createZodDto(
    WorkerProfileIdParamsSchema,
) {}

@Injectable()
export class UpdateWorkerProfileService {
    async update(id: number, body: UpdateWorkerProfileRequestDto) {
        const record = await WorkerProfile.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('worker_profile not found');
        }
        const parsed = UpdateWorkerProfileRequestSchema.parse(body);
        await WorkerProfile.updateByPk(id, parsed);
        return await WorkerProfile.getByPk(id);
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class UpdateWorkerProfileController {
    constructor(private readonly service: UpdateWorkerProfileService) {}

    @RequirePermission('worker_profile', 'update')
    @buildEndpoint({
        method: API_METHOD_TYPES.PATCH,
        path: '/worker_profile/:id',
        tags: ['worker_profile'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_profile updated',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_profile not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async updateWorkerProfile(
        @Param() params: WorkerProfileIdParamsDto,
        @Body() body: UpdateWorkerProfileRequestDto,
    ): Promise<ApiSuccessResponse<unknown>> {
        const data = await this.service.update(params.id, body);
        return apiSuccess(data, {
            message: 'worker_profile updated',
        });
    }
}
