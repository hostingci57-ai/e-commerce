export enum Role {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  EDITOR = 'editor',
  VIEWER = 'viewer',
}

export const Permissions = {
  // Catalog
  CATALOG_VIEW: 'catalog:view',
  CATALOG_CREATE: 'catalog:create',
  CATALOG_EDIT: 'catalog:edit',
  CATALOG_DELETE: 'catalog:delete',

  // Orders
  ORDER_VIEW: 'order:view',
  ORDER_CREATE: 'order:create',
  ORDER_EDIT: 'order:edit',
  ORDER_DELETE: 'order:delete',

  // Customers
  CUSTOMER_VIEW: 'customer:view',
  CUSTOMER_CREATE: 'customer:create',
  CUSTOMER_EDIT: 'customer:edit',
  CUSTOMER_DELETE: 'customer:delete',

  // Marketing
  MARKETING_VIEW: 'marketing:view',
  MARKETING_CREATE: 'marketing:create',
  MARKETING_EDIT: 'marketing:edit',
  MARKETING_DELETE: 'marketing:delete',

  // CMS
  CMS_VIEW: 'cms:view',
  CMS_CREATE: 'cms:create',
  CMS_EDIT: 'cms:edit',
  CMS_DELETE: 'cms:delete',

  // Design
  DESIGN_VIEW: 'design:view',
  DESIGN_EDIT: 'design:edit',

  // Settings
  SETTINGS_VIEW: 'settings:view',
  SETTINGS_EDIT: 'settings:edit',

  // Users
  USER_VIEW: 'user:view',
  USER_CREATE: 'user:create',
  USER_EDIT: 'user:edit',
  USER_DELETE: 'user:delete',

  // Reports
  REPORT_VIEW: 'report:view',

  // Localisation
  LOCALISATION_VIEW: 'localisation:view',
  LOCALISATION_EDIT: 'localisation:edit',

  // Tenant management (super admin only)
  TENANT_VIEW: 'tenant:view',
  TENANT_CREATE: 'tenant:create',
  TENANT_EDIT: 'tenant:edit',
  TENANT_DELETE: 'tenant:delete',
} as const

export type Permission = (typeof Permissions)[keyof typeof Permissions]

/** Default permissions per role */
export const RolePermissions: Record<Role, Permission[]> = {
  [Role.SUPER_ADMIN]: Object.values(Permissions),
  [Role.ADMIN]: Object.values(Permissions).filter(p => !p.startsWith('tenant:')),
  [Role.EDITOR]: [
    Permissions.CATALOG_VIEW,
    Permissions.CATALOG_CREATE,
    Permissions.CATALOG_EDIT,
    Permissions.ORDER_VIEW,
    Permissions.ORDER_EDIT,
    Permissions.CUSTOMER_VIEW,
    Permissions.CMS_VIEW,
    Permissions.CMS_CREATE,
    Permissions.CMS_EDIT,
    Permissions.MARKETING_VIEW,
    Permissions.DESIGN_VIEW,
    Permissions.REPORT_VIEW,
  ],
  [Role.VIEWER]: [
    Permissions.CATALOG_VIEW,
    Permissions.ORDER_VIEW,
    Permissions.CUSTOMER_VIEW,
    Permissions.CMS_VIEW,
    Permissions.MARKETING_VIEW,
    Permissions.DESIGN_VIEW,
    Permissions.REPORT_VIEW,
  ],
}
