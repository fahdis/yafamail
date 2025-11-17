export interface Domain {
  id: number;
  name: string;
  registrar_id?: number;
  registrar_name?: string;
  category_id?: number;
  category_name?: string;
  brand_id?: number;
  brand_name?: string;
  status: 'Active' | 'Inactive' | 'Pending' | 'Suspended';
  type: 'Primary' | 'Subdomain' | 'Addon';
  ns1?: string;
  ns2?: string;
  ns3?: string;
  ns4?: string;
  auto_renew: boolean;
  expiry_date?: string;
  created_at?: string;
  updated_at?: string;
  notes?: string;
}

export interface DNSRecord {
  id: number;
  domain_id: number;
  type: 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT' | 'NS' | 'PTR' | 'SRV' | 'SPF' | 'DKIM' | 'DMARC';
  name: string;
  value: string;
  ttl: number;
  priority?: number;
  status: 'Active' | 'Inactive';
  created_at?: string;
  updated_at?: string;
}

export interface DomainCategory {
  id: number;
  name: string;
  description?: string;
  domain_count?: number;
  created_at?: string;
}

export interface DomainBrand {
  id: number;
  name: string;
  description?: string;
  domain_count?: number;
  created_at?: string;
}

export interface Registrar {
  id: number;
  name: string;
  website?: string;
  api_endpoint?: string;
  api_key?: string;
  username?: string;
  status: 'Active' | 'Inactive';
  domain_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateDomainRequest {
  name: string;
  registrar_id?: number;
  category_id?: number;
  brand_id?: number;
  status?: string;
  type?: string;
  ns1?: string;
  ns2?: string;
  ns3?: string;
  ns4?: string;
  auto_renew?: boolean;
  expiry_date?: string;
  notes?: string;
}

export interface UpdateDomainRequest {
  name?: string;
  registrar_id?: number;
  category_id?: number;
  brand_id?: number;
  status?: string;
  type?: string;
  ns1?: string;
  ns2?: string;
  ns3?: string;
  ns4?: string;
  auto_renew?: boolean;
  expiry_date?: string;
  notes?: string;
}

export interface CreateDNSRecordRequest {
  domain_id: number;
  type: string;
  name: string;
  value: string;
  ttl?: number;
  priority?: number;
  status?: string;
}

export interface BatchDNSRecordRequest {
  domain_id: number;
  records: Array<{
    type: string;
    name: string;
    value: string;
    ttl?: number;
    priority?: number;
  }>;
}

export interface DomainFilterParams {
  status?: string;
  type?: string;
  registrar_id?: number;
  category_id?: number;
  brand_id?: number;
  search?: string;
  page?: number;
  per_page?: number;
}

export const DNS_RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'PTR', 'SRV', 'SPF', 'DKIM', 'DMARC'] as const;

export const DOMAIN_STATUSES = ['Active', 'Inactive', 'Pending', 'Suspended'] as const;

export const DOMAIN_TYPES = ['Primary', 'Subdomain', 'Addon'] as const;
