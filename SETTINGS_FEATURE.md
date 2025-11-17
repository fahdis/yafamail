# Settings Feature

## ✅ Completed

### Backend API

**Settings Endpoints:**
- `GET /api/v1/settings` - Get application settings
- `PUT /api/v1/settings` - Update application settings
- `GET /api/v1/settings/servers` - Get management servers for dropdowns
- `GET /api/v1/settings/templates` - Get template files (MTA header, SMTP header, G-Cloud cert)

**Settings Storage:**
- Settings are stored in `config/application.json`
- Templates are stored in `assets/templates/production/`
- G-Cloud certificate is stored in `config/gcloud.crd.json`

### Frontend Module

**Components:**
- ✅ SettingsFormComponent - Comprehensive settings form

**Features:**
- ✅ General Settings (Company, Application Name, PMTA Version, Behaviors)
- ✅ Application Settings (Upload Center, WebMail Server, Suppression Timer, Tracking Key)
- ✅ Production Settings (Optizmo Token, Bitly Token, SSL Email, G-Cloud sizes)
- ✅ PowerMTA Settings (Config Type, HTTP Port, Firewall IPs/Domains)
- ✅ Templates (MTA Header, SMTP Header, G-Cloud Certificate)
- ✅ Form validation
- ✅ Server dropdowns (populated from Management Servers)
- ✅ Toast notifications
- ✅ Loading states

## 📊 Settings Structure

### General Settings
- **Company Name** - Company/organization name
- **Application Name** - Application display name
- **PowerMTA Version** - v4, v4.5, or v5
- **Page Open Behavior** - Same tab or new tab
- **Menu Behavior** - Closed or expanded sidebar

### Application Settings
- **Upload Center Server** - Management server for uploads
- **WebMail Server** - Management server for webmail
- **Suppression Interval** - 1, 5, 7, 10, 15, 20, or 30 days
- **Tracking Encryption Key** - 64-character encryption key (required)

### Production Settings
- **Optizmo Token** - Optizmo API token
- **Bitly Token** - Bitly API token for short links
- **SSL Email** - Email for SSL certificate management
- **G-Cloud Bucket Size** - Google Cloud bucket size limit
- **G-Cloud Object Size** - Google Cloud object size limit

### PowerMTA Settings
- **PMTA Config Type** - Default or Custom
- **PMTA HTTP Port** - HTTP port for PowerMTA (default: 8080)
- **PMTA Firewall IPs/Domains** - Whitelist IPs and domains (one per line)

### Templates
- **MTA Header** - Default MTA header template
- **SMTP Header** - Default SMTP header template
- **G-Cloud Certificate** - Google Cloud service account JSON

## 🎯 Usage Examples

### Get Settings
```typescript
this.settingsService.getSettings()
  .subscribe(response => {
    if (response.success) {
      const settings = response.data;
      // Use settings
    }
  });
```

### Update Settings
```typescript
const updateData: UpdateSettingsRequest = {
  name: 'Yafamail',
  company: 'My Company',
  pmta_version: 'v5',
  tracking_enc_key: '64-character-encryption-key-here...',
  // ... other settings
};

this.settingsService.updateSettings(updateData)
  .subscribe(response => {
    if (response.success) {
      // Settings updated
    }
  });
```

### Get Servers for Dropdowns
```typescript
this.settingsService.getServers()
  .subscribe(response => {
    if (response.success) {
      const servers = response.data;
      // Populate dropdown
    }
  });
```

## 🔗 Integration

- **Settings Module**: Standalone module accessible from Settings menu
- **Navigation**: Accessible from main sidebar
- **Management Servers**: Used for Upload Center and WebMail server selection
- **Templates**: Used in production processes

## 🚀 Next Steps

1. **Settings Validation** - Enhanced validation rules
2. **Settings Categories** - Tabbed interface for better organization
3. **Settings Import/Export** - Backup and restore settings
4. **Settings History** - Track changes over time
5. **Settings Permissions** - Role-based access control

## 📝 Notes

- Tracking encryption key must be exactly 64 characters
- Settings are stored in JSON format for easy editing
- Templates are stored as separate files
- Server dropdowns only show activated management servers
- All settings updates require authentication
- Settings are validated before saving
- Base URL is automatically set if not provided

## 🔒 Security

- All settings endpoints require authentication
- Tracking encryption key is sanitized (quotes replaced with underscores)
- Sensitive data (tokens, certificates) should be encrypted at rest
- Settings file permissions should be restricted (chmod 600)

