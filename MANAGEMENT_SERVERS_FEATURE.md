# Management Servers Feature

## ✅ Completed

### Backend API

**Management Servers Endpoints:**
- `GET /api/v1/servers/management` - List management servers (with pagination, search, status filter)
- `GET /api/v1/servers/management/show` - Get single management server
- `POST /api/v1/servers/management` - Create new management server
- `PUT /api/v1/servers/management/update` - Update management server
- `DELETE /api/v1/servers/management/delete` - Delete management server

**Filtering Options:**
- Search (name, host_name, main_ip, provider_name)
- Status (Activated, Inactivated)
- Pagination (page, per_page)

### Frontend Module

**Components:**
- ✅ ManagementServersListComponent - List view with data table
- ✅ ManagementServerFormComponent - Create/Edit form

**Features:**
- ✅ List management servers with pagination
- ✅ Search functionality
- ✅ Status filtering
- ✅ Create new management server
- ✅ Edit existing management server
- ✅ Delete management server with confirmation
- ✅ Form validation
- ✅ SSH login type selection (Password/PEM)
- ✅ Conditional form fields based on login type
- ✅ Toast notifications
- ✅ Loading states

## 📊 Data Model

### Management Server
```typescript
interface ManagementServer {
  id: number;
  provider_id: number;
  provider_name: string;
  name: string;
  host_name?: string;
  main_ip: string;
  ssh_login_type: string;  // 'password' or 'pem'
  ssh_username: string;
  ssh_port: number;        // Default: 22
  status: string;
  expiration_date?: string;
  created_date?: string;
  last_updated_date?: string;
}
```

**Note:** SSH password and PEM content are not returned in GET requests for security.

## 🎯 Usage Examples

### List Management Servers
```typescript
this.serversService.getManagementServers(1, 20, 'search term', 'Activated')
  .subscribe(response => {
    // Handle response
  });
```

### Create Management Server
```typescript
const server: CreateManagementServerRequest = {
  name: 'Production Management Server 1',
  provider_id: 1,
  provider_name: 'AWS',
  main_ip: '192.168.1.100',
  ssh_username: 'admin',
  ssh_login_type: 'password',
  ssh_password: 'secure_password',
  ssh_port: 22,
  status: 'Activated'
};

this.serversService.createManagementServer(server)
  .subscribe(response => {
    // Handle response
  });
```

## 🔗 Integration

- **Servers Module**: Management servers are part of the servers module
- **Navigation**: Accessible from Servers menu → Management Servers
- **Statistics**: Included in server statistics endpoint

## 🚀 Next Steps

1. **Server Testing** - Test SSH connections
2. **Server Monitoring** - Monitor server health
3. **Bulk Operations** - Bulk activate/deactivate servers
4. **Server Actions** - Execute commands on servers

## 📝 Notes

- Management servers are similar to MTA servers (SSH access)
- SSH login types: Password or PEM Key
- PEM content and passphrase are optional when using PEM
- Default SSH port: 22
- Expiration date is optional
- Sensitive data (passwords, PEM keys) are not returned in GET requests
- All operations require authentication

