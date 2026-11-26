export type UserRole = 'SALESMAN' | 'ADMIN' | 'PRODUCTION' | 'AUDITOR' | 'OWNER';

export interface RolePermissions {
  canCreateOrders: boolean;
  canViewAllOrders: boolean;
  canApproveOrders: boolean;
  canGenerateInvoices: boolean;
  canRecordDispatch: boolean;
  canRecordPayments: boolean;
  canExecuteProduction: boolean;
  canViewBOM: boolean;
  canAccessAuditorReports: boolean;
  canExportTallyXML: boolean;
  canViewExecutiveCockpit: boolean;
  canAccessMLPredictions: boolean;
  canUseAIAssistant: boolean;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  SALESMAN: {
    canCreateOrders: true,
    canViewAllOrders: false, // only their own
    canApproveOrders: false,
    canGenerateInvoices: false,
    canRecordDispatch: false,
    canRecordPayments: false,
    canExecuteProduction: false,
    canViewBOM: false,
    canAccessAuditorReports: false,
    canExportTallyXML: false,
    canViewExecutiveCockpit: false,
    canAccessMLPredictions: false,
    canUseAIAssistant: true,
  },
  PRODUCTION: {
    canCreateOrders: false,
    canViewAllOrders: false,
    canApproveOrders: false,
    canGenerateInvoices: false,
    canRecordDispatch: false,
    canRecordPayments: false,
    canExecuteProduction: true,
    canViewBOM: true,
    canAccessAuditorReports: false,
    canExportTallyXML: false,
    canViewExecutiveCockpit: false,
    canAccessMLPredictions: true, // accesses Material Requirements Planning
    canUseAIAssistant: true,
  },
  ADMIN: {
    canCreateOrders: true,
    canViewAllOrders: true,
    canApproveOrders: true,
    canGenerateInvoices: true,
    canRecordDispatch: true,
    canRecordPayments: true,
    canExecuteProduction: false,
    canViewBOM: true,
    canAccessAuditorReports: false,
    canExportTallyXML: false,
    canViewExecutiveCockpit: false,
    canAccessMLPredictions: true, // credit risk scoring & stockouts
    canUseAIAssistant: true,
  },
  AUDITOR: {
    canCreateOrders: false,
    canViewAllOrders: true,
    canApproveOrders: false,
    canGenerateInvoices: false,
    canRecordDispatch: false,
    canRecordPayments: false,
    canExecuteProduction: false,
    canViewBOM: true,
    canAccessAuditorReports: true,
    canExportTallyXML: true,
    canViewExecutiveCockpit: false,
    canAccessMLPredictions: false,
    canUseAIAssistant: true,
  },
  OWNER: {
    canCreateOrders: true,
    canViewAllOrders: true,
    canApproveOrders: true,
    canGenerateInvoices: true,
    canRecordDispatch: true,
    canRecordPayments: true,
    canExecuteProduction: true,
    canViewBOM: true,
    canAccessAuditorReports: true,
    canExportTallyXML: true,
    canViewExecutiveCockpit: true,
    canAccessMLPredictions: true,
    canUseAIAssistant: true,
  },
};

export function checkPermission(role: UserRole, permission: keyof RolePermissions): boolean {
  return !!ROLE_PERMISSIONS[role]?.[permission];
}

export function assertPermission(role: UserRole, permission: keyof RolePermissions): void {
  if (!checkPermission(role, permission)) {
    throw new Error(`Access Denied: Role '${role}' lacks permission '${permission}'`);
  }
}
