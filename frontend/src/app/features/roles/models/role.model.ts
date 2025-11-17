export interface Role {
  id?: number;
  name: string;
  status: 'Activated' | 'Inactivated';
  type: 'Team Based Role' | 'Admin Based Role';
  permissions: string[];
  permissions_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface RoleListResponse {
  data: Role[];
  total: number;
  page: number;
  per_page: number;
}

export const PERMISSION_CATEGORIES = [
  {
    name: 'main',
    label: 'Main Permissions',
    permissions: [
      { name: 'show-dashboard', label: 'Show Dashboard' },
      { name: 'show-reports', label: 'Show Reports' },
      { name: 'show-statistics', label: 'Show Statistics' },
      { name: 'manage-settings', label: 'Manage Settings' },
      { name: 'manage-database', label: 'Manage Database' },
      { name: 'show-backend-logs', label: 'Show Backend Logs' },
      { name: 'show-frontend-logs', label: 'Show Frontend Logs' },
      { name: 'show-auditlogs', label: 'Show Audit Logs' },
      { name: 'manage-sessions', label: 'Manage Sessions' },
    ]
  },
  {
    name: 'tools',
    label: 'Tools Permissions',
    permissions: [
      { name: 'use-spf-lookup', label: 'Use SPF Lookup Tool' },
      { name: 'use-blacklist-checker', label: 'Use Blacklist Checker' },
      { name: 'use-mailbox-extractor', label: 'Use Mailbox Extractor' },
      { name: 'use-extractor-tools', label: 'Use Extractor Tools' },
    ]
  },
  {
    name: 'aws',
    label: 'AWS Permissions',
    permissions: [
      { name: 'show-amazon-accounts', label: 'Show AWS Accounts' },
      { name: 'add-amazon-accounts', label: 'Add AWS Accounts' },
      { name: 'edit-amazon-accounts', label: 'Edit AWS Accounts' },
      { name: 'delete-amazon-accounts', label: 'Delete AWS Accounts' },
      { name: 'show-amazon-instances', label: 'Show AWS Instances' },
      { name: 'create-amazon-instances', label: 'Create AWS Instances' },
      { name: 'delete-amazon-instances', label: 'Delete AWS Instances' },
      { name: 'manage-amazon-processes', label: 'Manage AWS Processes' },
    ]
  },
  {
    name: 'digital-ocean',
    label: 'Digital Ocean Permissions',
    permissions: [
      { name: 'show-digital-ocean-accounts', label: 'Show Digital Ocean Accounts' },
      { name: 'add-digital-ocean-accounts', label: 'Add Digital Ocean Accounts' },
      { name: 'edit-digital-ocean-accounts', label: 'Edit Digital Ocean Accounts' },
      { name: 'delete-digital-ocean-accounts', label: 'Delete Digital Ocean Accounts' },
      { name: 'show-digital-ocean-droplets', label: 'Show Digital Ocean Droplets' },
      { name: 'create-digital-ocean-droplets', label: 'Create Digital Ocean Droplets' },
      { name: 'delete-digital-ocean-droplets', label: 'Delete Digital Ocean Droplets' },
    ]
  },
  {
    name: 'linode',
    label: 'Linode Permissions',
    permissions: [
      { name: 'show-linode-accounts', label: 'Show Linode Accounts' },
      { name: 'add-linode-accounts', label: 'Add Linode Accounts' },
      { name: 'edit-linode-accounts', label: 'Edit Linode Accounts' },
      { name: 'delete-linode-accounts', label: 'Delete Linode Accounts' },
      { name: 'show-linode-instances', label: 'Show Linode Instances' },
      { name: 'create-linode-instances', label: 'Create Linode Instances' },
      { name: 'delete-linode-instances', label: 'Delete Linode Instances' },
    ]
  },
  {
    name: 'hetzner',
    label: 'Hetzner Permissions',
    permissions: [
      { name: 'show-hetzner-accounts', label: 'Show Hetzner Accounts' },
      { name: 'add-hetzner-accounts', label: 'Add Hetzner Accounts' },
      { name: 'edit-hetzner-accounts', label: 'Edit Hetzner Accounts' },
      { name: 'delete-hetzner-accounts', label: 'Delete Hetzner Accounts' },
      { name: 'show-hetzner-instances', label: 'Show Hetzner Instances' },
      { name: 'create-hetzner-instances', label: 'Create Hetzner Instances' },
      { name: 'delete-hetzner-instances', label: 'Delete Hetzner Instances' },
    ]
  },
  {
    name: 'atlantic',
    label: 'Atlantic Permissions',
    permissions: [
      { name: 'show-atlantic-accounts', label: 'Show Atlantic Accounts' },
      { name: 'add-atlantic-accounts', label: 'Add Atlantic Accounts' },
      { name: 'edit-atlantic-accounts', label: 'Edit Atlantic Accounts' },
      { name: 'delete-atlantic-accounts', label: 'Delete Atlantic Accounts' },
      { name: 'show-atlantic-instances', label: 'Show Atlantic Instances' },
      { name: 'create-atlantic-instances', label: 'Create Atlantic Instances' },
      { name: 'delete-atlantic-instances', label: 'Delete Atlantic Instances' },
    ]
  },
  {
    name: 'scaleway',
    label: 'Scaleway Permissions',
    permissions: [
      { name: 'show-scaleway-accounts', label: 'Show Scaleway Accounts' },
      { name: 'add-scaleway-accounts', label: 'Add Scaleway Accounts' },
      { name: 'edit-scaleway-accounts', label: 'Edit Scaleway Accounts' },
      { name: 'delete-scaleway-accounts', label: 'Delete Scaleway Accounts' },
      { name: 'show-scaleway-instances', label: 'Show Scaleway Instances' },
      { name: 'create-scaleway-instances', label: 'Create Scaleway Instances' },
      { name: 'delete-scaleway-instances', label: 'Delete Scaleway Instances' },
    ]
  },
  {
    name: 'vultr',
    label: 'Vultr Permissions',
    permissions: [
      { name: 'show-vultr-accounts', label: 'Show Vultr Accounts' },
      { name: 'add-vultr-accounts', label: 'Add Vultr Accounts' },
      { name: 'edit-vultr-accounts', label: 'Edit Vultr Accounts' },
      { name: 'delete-vultr-accounts', label: 'Delete Vultr Accounts' },
      { name: 'show-vultr-instances', label: 'Show Vultr Instances' },
      { name: 'create-vultr-instances', label: 'Create Vultr Instances' },
      { name: 'delete-vultr-instances', label: 'Delete Vultr Instances' },
    ]
  },
  {
    name: 'servers',
    label: 'Server Management Permissions',
    permissions: [
      { name: 'show-servers-providers', label: 'Show Server Providers' },
      { name: 'add-servers-providers', label: 'Add Server Providers' },
      { name: 'edit-servers-providers', label: 'Edit Server Providers' },
      { name: 'delete-servers-providers', label: 'Delete Server Providers' },
      { name: 'show-management-servers', label: 'Show Management Servers' },
      { name: 'add-management-servers', label: 'Add Management Servers' },
      { name: 'edit-management-servers', label: 'Edit Management Servers' },
      { name: 'delete-management-servers', label: 'Delete Management Servers' },
      { name: 'show-mta-servers', label: 'Show MTA Servers' },
      { name: 'add-mta-servers', label: 'Add MTA Servers' },
      { name: 'edit-mta-servers', label: 'Edit MTA Servers' },
      { name: 'delete-mta-servers', label: 'Delete MTA Servers' },
      { name: 'install-mta-servers', label: 'Install MTA Servers' },
      { name: 'show-smtp-servers', label: 'Show SMTP Servers' },
      { name: 'add-smtp-servers', label: 'Add SMTP Servers' },
      { name: 'edit-smtp-servers', label: 'Edit SMTP Servers' },
      { name: 'delete-smtp-servers', label: 'Delete SMTP Servers' },
      { name: 'show-gapi-servers', label: 'Show GAPI Servers' },
      { name: 'add-gapi-servers', label: 'Add GAPI Servers' },
      { name: 'edit-gapi-servers', label: 'Edit GAPI Servers' },
      { name: 'delete-gapi-servers', label: 'Delete GAPI Servers' },
      { name: 'show-domains', label: 'Show Domains' },
      { name: 'add-domains', label: 'Add Domains' },
      { name: 'edit-domains', label: 'Edit Domains' },
      { name: 'delete-domains', label: 'Delete Domains' },
      { name: 'show-registrars', label: 'Show Registrars' },
      { name: 'add-registrars', label: 'Add Registrars' },
      { name: 'edit-registrars', label: 'Edit Registrars' },
      { name: 'delete-registrars', label: 'Delete Registrars' },
    ]
  },
  {
    name: 'users',
    label: 'User, Role & Team Management',
    permissions: [
      { name: 'show-users', label: 'Show Users' },
      { name: 'add-users', label: 'Add Users' },
      { name: 'edit-users', label: 'Edit Users' },
      { name: 'delete-users', label: 'Delete Users' },
      { name: 'show-roles', label: 'Show Roles' },
      { name: 'add-roles', label: 'Add Roles' },
      { name: 'edit-roles', label: 'Edit Roles' },
      { name: 'delete-roles', label: 'Delete Roles' },
      { name: 'assign-roles', label: 'Assign Roles to Users' },
      { name: 'show-teams', label: 'Show Teams' },
      { name: 'add-teams', label: 'Add Teams' },
      { name: 'edit-teams', label: 'Edit Teams' },
      { name: 'delete-teams', label: 'Delete Teams' },
      { name: 'manage-team-users', label: 'Manage Team Users' },
      { name: 'manage-team-authorisations', label: 'Manage Team Authorisations' },
    ]
  },
  {
    name: 'affiliate',
    label: 'Affiliate Management',
    permissions: [
      { name: 'show-affiliate-networks', label: 'Show Affiliate Networks' },
      { name: 'add-affiliate-networks', label: 'Add Affiliate Networks' },
      { name: 'edit-affiliate-networks', label: 'Edit Affiliate Networks' },
      { name: 'delete-affiliate-networks', label: 'Delete Affiliate Networks' },
      { name: 'show-offers', label: 'Show Offers' },
      { name: 'add-offers', label: 'Add Offers' },
      { name: 'edit-offers', label: 'Edit Offers' },
      { name: 'delete-offers', label: 'Delete Offers' },
      { name: 'show-verticals', label: 'Show Verticals' },
      { name: 'add-verticals', label: 'Add Verticals' },
    ]
  },
  {
    name: 'email',
    label: 'Email Management',
    permissions: [
      { name: 'show-data-lists', label: 'Show Data Lists' },
      { name: 'add-data-lists', label: 'Add Data Lists' },
      { name: 'edit-data-lists', label: 'Edit Data Lists' },
      { name: 'delete-data-lists', label: 'Delete Data Lists' },
      { name: 'show-data-providers', label: 'Show Data Providers' },
      { name: 'add-data-providers', label: 'Add Data Providers' },
      { name: 'edit-data-providers', label: 'Edit Data Providers' },
      { name: 'delete-data-providers', label: 'Delete Data Providers' },
      { name: 'show-isps', label: 'Show ISPs' },
      { name: 'add-isps', label: 'Add ISPs' },
      { name: 'show-mailboxes', label: 'Show Mailboxes' },
      { name: 'create-mailboxes', label: 'Create Mailboxes' },
      { name: 'manage-blacklists', label: 'Manage Blacklists' },
      { name: 'manage-whitelists', label: 'Manage Whitelists' },
    ]
  },
  {
    name: 'autoresponders',
    label: 'Auto-Responders',
    permissions: [
      { name: 'show-auto-responders', label: 'Show Auto-Responders' },
      { name: 'create-auto-responders', label: 'Create Auto-Responders' },
      { name: 'delete-auto-responders', label: 'Delete Auto-Responders' },
    ]
  },
  {
    name: 'production',
    label: 'Production',
    permissions: [
      { name: 'show-production', label: 'Show Production Statistics' },
      { name: 'send-mta-drops', label: 'Send MTA Drops' },
      { name: 'send-smtp-drops', label: 'Send SMTP Drops' },
      { name: 'send-gapi-drops', label: 'Send GAPI Drops' },
      { name: 'show-mta-processes', label: 'Show MTA Processes' },
      { name: 'show-smtp-processes', label: 'Show SMTP Processes' },
    ]
  },
  {
    name: 'pmta',
    label: 'PMTA Management',
    permissions: [
      { name: 'show-pmta-commands', label: 'Show PMTA Commands' },
      { name: 'execute-pmta-commands', label: 'Execute PMTA Commands' },
      { name: 'show-pmta-configs', label: 'Show PMTA Configs' },
      { name: 'edit-pmta-configs', label: 'Edit PMTA Configs' },
      { name: 'show-pmta-vmtas', label: 'Show PMTA VMTAs' },
      { name: 'manage-pmta-vmtas', label: 'Manage PMTA VMTAs' },
      { name: 'schedule-pmta', label: 'Schedule PMTA Tasks' },
    ]
  }
];
