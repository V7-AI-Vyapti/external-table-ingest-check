import { TriggerExternalTableController } from '@available-tools/external-table-ingest-tools/external-table-ingest-api/trigger-external-table-2.controller';
import { TriggerImportWorkersController } from '@available-tools/external-table-ingest-tools/external-table-ingest-api/trigger-import-workers-1.controller';

export const externalTableIngestApiControllers = [
    TriggerExternalTableController,
    TriggerImportWorkersController,
];
