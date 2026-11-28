import { CustomTypeormEntityBase, CustomTypeormFields } from '@vyapti/core';
export class WorkerProfile extends CustomTypeormEntityBase {
    static tableName = 'worker_profile';
    worker_profile_id = CustomTypeormFields.AutoPK({
        db_column: 'worker_profile_id',
    });
    full_name = CustomTypeormFields.Text({ db_column: 'full_name' });
    deleted_at = CustomTypeormFields.Integer({
        db_column: 'deleted_at',
        null: true,
    });
}
