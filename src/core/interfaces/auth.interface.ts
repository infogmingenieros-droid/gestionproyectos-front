export interface SessionArea {
  id: number;
  name: string;
}

export interface SessionPermissions {
  manage_accounts: boolean;
  manage_projects?: boolean;
  supervise_projects?: boolean;
}

export interface SessionUser {
  id: number;
  name: string;
  role: string;
  areas: SessionArea[];
  all_areas: boolean;
  permissions: SessionPermissions;
}

export interface SessionProfile {
  id: number;
  name: string;
  first_names: string;
  last_names: string;
  email: string;
  role: string;
  weekly_hours: string;
  area_id: number | null;
  all_areas: boolean;
  areas: SessionArea[];
  permissions: SessionPermissions;
}

export interface SessionProfileUpdatePayload {
  first_names?: string;
  last_names?: string;
  email?: string;
  weekly_hours?: string;
  password?: string;
}

export type AccountStatus = "active" | "pending_activation" | "inactive";

export interface Account {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
  account_status: AccountStatus;
  all_areas: boolean;
  areas: SessionArea[];
  delivery_status: string | null;
  is_blocked: boolean;
  blocked_until: string | null;
}

export type RecoveryStatus = "resolved" | "pending";

export interface RecoveryRequest {
  id: number;
  account_id: number;
  name: string;
  email: string;
  requested_at: string;
  resolved_at: string | null;
  status: RecoveryStatus;
}

export interface DetailResult {
  detail: string;
}

export interface ActivationDetails {
  first_names: string;
  last_names: string;
  email: string;
  all_areas: boolean;
  areas: SessionArea[];
  role: string;
}

export interface AuthSessionPayload {
  access?: string;
  user: SessionUser;
}

export interface InvitationPayload {
  first_names: string;
  last_names: string;
  email: string;
  role: string;
  all_areas: boolean;
  area_ids: number[];
}

export interface PasswordPayload {
  token: string;
  password: string;
  password_confirmation: string;
}
