export interface Team {
  id?: number;
  name: string;
  description?: string;
  status: 'Activated' | 'Inactivated';
  user_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface TeamListResponse {
  data: Team[];
  total: number;
  page: number;
  per_page: number;
}

export interface TeamUser {
  id: number;
  user_id: number;
  team_id: number;
  user_name?: string;
  user_email?: string;
  joined_at?: string;
}

export interface TeamAuthorization {
  team_id: number;
  resource_type: 'mta_server' | 'smtp_server' | 'gapi_server' | 'affiliate_network' | 'offer' | 'data_list' | 'data_provider';
  authorized_ids: number[];
}

export interface AuthorizationResource {
  id: number;
  label: string;
  subtitle?: string;
  icon?: string;
  metadata?: any;
}

export const AUTHORIZATION_TABS = [
  { id: 'mta_servers', label: 'MTA Servers / VMTAs', icon: 'server', resource_type: 'mta_server' },
  { id: 'smtp_servers', label: 'SMTP Servers', icon: 'mail', resource_type: 'smtp_server' },
  { id: 'gapi_servers', label: 'GAPI Servers', icon: 'cloud', resource_type: 'gapi_server' },
  { id: 'affiliate_networks', label: 'Affiliate Networks / Offers', icon: 'briefcase', resource_type: 'affiliate_network' },
  { id: 'data_lists', label: 'Data Providers / Lists', icon: 'database', resource_type: 'data_list' }
];
