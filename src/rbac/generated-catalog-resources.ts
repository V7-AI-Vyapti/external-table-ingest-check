const GENERATED_CATALOG_RESOURCES = [
    { resource: 'external_table', actions: ['run'] },
    { resource: 'import_workers', actions: ['run'] },
    { resource: 'worker_profile', actions: ['create', 'delete', 'list', 'update', 'view'] },
] as const;

export { GENERATED_CATALOG_RESOURCES };
