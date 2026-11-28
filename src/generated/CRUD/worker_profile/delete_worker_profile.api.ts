import {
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

export const WorkerProfileIdParamsSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export class WorkerProfileIdParamsDto extends createZodDto(
    WorkerProfileIdParamsSchema,
) {}

@Injectable()
export class DeleteWorkerProfileService {
    async remove(id: number) {
        const record = await WorkerProfile.getByPk(id);
        if (!record || record['deleted_at'] != null) {
            throw new NotFoundException('worker_profile not found');
        }
        await WorkerProfile.updateByPk(id, {
            deleted_at: Date.now(),
        });
        return { deleted: true };
    }
}

@Controller({
    path: VULCAN_API_CONFIG.path,
    version: VULCAN_API_CONFIG.version,
})
export class DeleteWorkerProfileController {
    constructor(private readonly service: DeleteWorkerProfileService) {}

    @RequirePermission('worker_profile', 'delete')
    @buildEndpoint({
        method: API_METHOD_TYPES.DELETE,
        path: '/worker_profile/:id',
        tags: ['worker_profile'],
        responses: {
            [HTTP_STATUS_CODES.OK]: 'worker_profile deleted',
            [HTTP_STATUS_CODES.NOT_FOUND]: 'worker_profile not found',
            [HTTP_STATUS_CODES.UNAUTHORIZED]: AUTH_MESSAGES.UNAUTHORIZED,
        },
        decorators: AUTH_BEARER_DECORATORS,
    })
    async deleteWorkerProfile(
        @Param() params: WorkerProfileIdParamsDto,
    ): Promise<ApiSuccessResponse<{ deleted: boolean }>> {
        const data = await this.service.remove(params.id);
        return apiSuccess(data, {
            message: 'worker_profile deleted',
        });
    }
}
