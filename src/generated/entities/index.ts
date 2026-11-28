import { buildEntitySchema } from '@vyapti/core';
import { WorkerProfile } from './worker_profile.entity';

export const entitySchemas = [buildEntitySchema(WorkerProfile)];
