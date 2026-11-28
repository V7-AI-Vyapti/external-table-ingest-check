import { Module } from '@nestjs/common';
import {
    CreateWorkerProfileController,
    CreateWorkerProfileService,
} from '@generated-crud/worker_profile/create_worker_profile.api';
import {
    DeleteWorkerProfileController,
    DeleteWorkerProfileService,
} from '@generated-crud/worker_profile/delete_worker_profile.api';
import {
    ListWorkerProfileController,
    ListWorkerProfileService,
} from '@generated-crud/worker_profile/list_worker_profile.api';
import {
    UpdateWorkerProfileController,
    UpdateWorkerProfileService,
} from '@generated-crud/worker_profile/update_worker_profile.api';
import {
    ViewWorkerProfileController,
    ViewWorkerProfileService,
} from '@generated-crud/worker_profile/view_worker_profile.api';

@Module({
    controllers: [
        CreateWorkerProfileController,
        DeleteWorkerProfileController,
        ListWorkerProfileController,
        UpdateWorkerProfileController,
        ViewWorkerProfileController,
    ],
    providers: [
        CreateWorkerProfileService,
        DeleteWorkerProfileService,
        ListWorkerProfileService,
        UpdateWorkerProfileService,
        ViewWorkerProfileService,
    ],
})
export class GeneratedCrudApiModule {}
