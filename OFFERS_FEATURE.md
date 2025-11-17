# Offers Management Feature

## ✅ Completed

### Backend API

**Offers Endpoints:**
- `GET /api/v1/offers` - List offers (with pagination, search, status filter, network filter)
- `GET /api/v1/offers/show` - Get single offer
- `POST /api/v1/offers` - Create new offer
- `PUT /api/v1/offers/update` - Update offer
- `DELETE /api/v1/offers/delete` - Delete offer

**Filtering Options:**
- Search (name, campaign_id, production_id)
- Status (Activated, Inactivated)
- Network ID (filter by affiliate network)
- Pagination (page, per_page)

### Frontend Module

**Components:**
- ✅ OffersLayoutComponent - Layout wrapper
- ✅ OffersListComponent - List view with data table
- ✅ OfferFormComponent - Create/Edit form

**Features:**
- ✅ List offers with pagination
- ✅ Search functionality
- ✅ Status filtering
- ✅ Network filtering
- ✅ Create new offer
- ✅ Edit existing offer
- ✅ Delete offer with confirmation
- ✅ Form validation
- ✅ Comprehensive offer fields
- ✅ Network selection dropdown
- ✅ Toast notifications
- ✅ Loading states

## 📊 Data Model

### Offer
```typescript
interface Offer {
  id: number;
  status: string;
  affiliate_network_id: number;
  affiliate_network_name: string;
  production_id: string;
  campaign_id: string;
  verticals_ids?: string;
  name: string;
  countries: string;
  description?: string;
  rules?: string;
  expiration_date?: string;
  type: string;
  payout: string;
  available_days?: string;
  auto_sup?: boolean;
  default_suppression_link?: string;
  suppression_file?: string;
  created_by?: string;
  last_updated_by?: string;
  created_date?: string;
  last_updated_date?: string;
}
```

## 🎯 Usage Examples

### List Offers
```typescript
this.offersService.getOffers(1, 20, 'search term', 'Activated', networkId)
  .subscribe(response => {
    // Handle response
  });
```

### Create Offer
```typescript
const offer: CreateOfferRequest = {
  name: 'Weight Loss Offer',
  affiliate_network_id: 1,
  production_id: 'PROD123',
  campaign_id: 'CAM456',
  countries: 'US,CA,UK',
  type: 'CPA',
  payout: '$5.00',
  status: 'Activated',
  description: 'Weight loss offer description',
  expiration_date: '2024-12-31',
  auto_sup: true
};

this.offersService.createOffer(offer)
  .subscribe(response => {
    // Handle response
  });
```

## 🔗 Integration

- **Affiliate Networks**: Offers are linked to affiliate networks
- **Production**: Offers use production IDs
- **Campaigns**: Offers have campaign IDs
- **Navigation**: Offers accessible from Affiliate Networks menu

## 🚀 Next Steps

1. **Offer Details View** - Detailed view with performance metrics
2. **Offer Performance** - Track clicks, conversions, revenue
3. **Offer Sync** - Sync offers from affiliate networks
4. **Bulk Operations** - Bulk activate/deactivate offers
5. **Offer Templates** - Create offer templates

## 📝 Notes

- Offers are linked to affiliate networks
- Network name is automatically updated when network changes
- All required fields are validated
- Expiration dates are optional
- Auto suppression can be enabled per offer
- All operations require authentication

