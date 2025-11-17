# SMTP Servers Feature

## ✅ Completed

### Backend API

**SMTP Servers Endpoints:**
- `GET /api/v1/servers/smtp` - List SMTP servers (with pagination, search, status filter)
- `GET /api/v1/servers/smtp/show` - Get single SMTP server
- `POST /api/v1/servers/smtp` - Create new SMTP server
- `PUT /api/v1/servers/smtp/update` - Update SMTP server
- `DELETE /api/v1/servers/smtp/delete` - Delete SMTP server

**Filtering Options:**
- Search (name, host_name, provider_name)
- Status (Activated, Inactivated)
- Pagination (page, per_page)

### Frontend Module

**Components:**
- ✅ SmtpServersListComponent - List view with data table
- ✅ SmtpServerFormComponent - Create/Edit form

**Features:**
- ✅ List SMTP servers with pagination
- ✅ Search functionality
- ✅ Status filtering
- ✅ Create new SMTP server
- ✅ Edit existing SMTP server
- ✅ Delete SMTP server with confirmation
- ✅ Form validation
- ✅ Encryption type selection (TLS, SSL, None)
- ✅ Toast notifications
- ✅ Loading states

## 📊 Data Model

### SMTP Server
```typescript
interface SmtpServer {
  id: number;
  provider_id: number;
  provider_name: string;
  name: string;
  host_name?: string;
  encryption_type: string;  // TLS, SSL, None
  smtp_port: number;        // Default: 587
  users_count: number;
  status: string;
  expiration_date?: string;
  created?: string;
  last_updated?: string;
}
```

## 🎯 Usage Examples

### List SMTP Servers
```typescript
this.serversService.getSmtpServers(1, 20, 'search term', 'Activated')
  .subscribe(response => {
    // Handle response
  });
```

### Create SMTP Server
```typescript
const server: CreateSmtpServerRequest = {
  name: 'Production SMTP Server 1',
  provider_id: 1,
  provider_name: 'SendGrid',
  host_name: 'smtp.sendgrid.net',
  encryption_type: 'TLS',
  smtp_port: 587,
  users_count: 0,
  status: 'Activated'
};

this.serversService.createSmtpServer(server)
  .subscribe(response => {
    // Handle response
  });
```

## 🔗 Integration

- **Servers Module**: SMTP servers are part of the servers module
- **Navigation**: Accessible from Servers menu → SMTP Servers
- **Statistics**: Included in server statistics endpoint

## 🚀 Next Steps

1. **SMTP Users Management** - Manage users for SMTP servers
2. **SMTP Testing** - Test SMTP server connections
3. **SMTP Monitoring** - Monitor SMTP server health
4. **Bulk Operations** - Bulk activate/deactivate servers

## 📝 Notes

- SMTP servers are simpler than MTA servers (no SSH credentials)
- Encryption types: TLS (default), SSL, None
- Default SMTP port: 587
- Users count tracks number of SMTP users on the server
- Expiration date is optional
- All operations require authentication

