# Affiliate Networks Feature

## ✅ Completed

### Backend API

**Affiliate Networks Endpoints:**
- `GET /api/v1/affiliate-networks` - List networks (with pagination, search, status filter)
- `GET /api/v1/affiliate-networks/show` - Get single network
- `POST /api/v1/affiliate-networks` - Create new network
- `PUT /api/v1/affiliate-networks/update` - Update network
- `DELETE /api/v1/affiliate-networks/delete` - Delete network
- `GET /api/v1/affiliate-networks/statistics` - Get network statistics

### Frontend Module

**Components:**
- ✅ AffiliateNetworksLayoutComponent - Layout wrapper
- ✅ AffiliateNetworksListComponent - List view with data table
- ✅ AffiliateNetworkFormComponent - Create/Edit form

**Features:**
- ✅ List affiliate networks with pagination
- ✅ Search functionality
- ✅ Status filtering
- ✅ Create new network
- ✅ Edit existing network
- ✅ Delete network with confirmation
- ✅ Form validation
- ✅ API key/secret management
- ✅ Badge component for status display
- ✅ Toast notifications
- ✅ Loading states

### New Components

**Badge Component:**
- ✅ Multiple variants (primary, secondary, success, warning, error, info, gray)
- ✅ Three sizes (sm, md, lg)
- ✅ Dark mode support
- ✅ Status indicator styling

## 📊 Data Model

### Affiliate Network
```typescript
interface AffiliateNetwork {
  id: number;
  status: string;
  affiliate_id?: number;
  name: string;
  network_id?: string;
  api_type?: string;
  website?: string;
  created_by?: number;
  created?: string;
  updated?: string;
}
```

**Note:** API key and secret are not returned in GET requests for security.

## 🎯 Usage Examples

### List Networks
```typescript
this.networksService.getNetworks(1, 20, 'search term', 'Activated')
  .subscribe(response => {
    // Handle response
  });
```

### Create Network
```typescript
const network: CreateAffiliateNetworkRequest = {
  name: 'MaxBounty',
  network_id: 'MB123',
  api_type: 'HasOffers',
  api_key: 'your-api-key',
  api_secret: 'your-api-secret',
  website: 'https://maxbounty.com',
  status: 'Activated'
};

this.networksService.createNetwork(network)
  .subscribe(response => {
    // Handle response
  });
```

### Badge Usage
```html
<app-badge variant="success" size="sm">Activated</app-badge>
<app-badge variant="error" size="md">Error</app-badge>
<app-badge variant="warning" size="lg">Pending</app-badge>
```

## 🚀 Next Steps

1. **Offers Management** - Manage offers within networks
2. **API Integration** - Connect to affiliate network APIs
3. **Offer Sync** - Sync offers from networks
4. **Performance Tracking** - Track network performance
5. **Network Testing** - Test API connections

## 📝 Notes

- API keys and secrets are stored securely
- Sensitive data is not returned in GET requests
- Status can be Activated or Inactivated
- API types: HasOffers, Cake, Everflow, Custom
- All operations require authentication
- Network statistics include offers count

