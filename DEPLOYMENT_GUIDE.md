# Yafamail Deployment Guide

## 📋 Prerequisites

### Backend Requirements
- PHP 8.1 or higher
- PostgreSQL 12+ (or compatible database)
- Composer 2.0+
- Web server (Apache/Nginx)
- PHP extensions: `pdo_pgsql`, `json`, `mbstring`, `openssl`

### Frontend Requirements
- Node.js 18+ and npm 9+
- Angular CLI 17+

### Database
- PostgreSQL with two databases:
  - `system1` (or configured name)
  - `ir_clients1` (or configured name)

---

## 🚀 Backend Deployment

### 1. Clone and Setup

```bash
cd /usr/yafamail/backend
composer install --no-dev --optimize-autoloader
```

### 2. Environment Configuration

Create `.env` file in `/usr/yafamail/backend/`:

```env
# Database Configuration
DB_SYSTEM_HOST=localhost
DB_SYSTEM_PORT=5432
DB_SYSTEM_NAME=system1
DB_SYSTEM_USER=admin
DB_SYSTEM_PASSWORD=L5Map$cWmq@3UkXE2NSPn

DB_CLIENTS_HOST=localhost
DB_CLIENTS_PORT=5432
DB_CLIENTS_NAME=ir_clients1
DB_CLIENTS_USER=admin
DB_CLIENTS_PASSWORD=L5Map$cWmq@3UkXE2NSPn

# Application Configuration
APP_DEBUG=false
APP_TIMEZONE=UTC
APP_VERSION=1.0.0

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRY=86400

# CORS Configuration
CORS_ALLOWED_ORIGINS=http://localhost:4200,https://yourdomain.com
```

### 3. Directory Permissions

```bash
# Create necessary directories
mkdir -p /usr/yafamail/backend/config
mkdir -p /usr/yafamail/backend/assets/templates/production
mkdir -p /usr/yafamail/backend/logs

# Set permissions
chmod 755 /usr/yafamail/backend/public
chmod 755 /usr/yafamail/backend/config
chmod 755 /usr/yafamail/backend/assets
chmod 600 /usr/yafamail/backend/.env
```

### 4. Web Server Configuration

#### Apache (.htaccess)

Ensure mod_rewrite is enabled and create `.htaccess` in `public/`:

```apache
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /api/v1/
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule ^(.*)$ index.php [QSA,L]
</IfModule>
```

#### Nginx Configuration

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;
    root /usr/yafamail/backend/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

### 5. Security Checklist

- [ ] Change JWT_SECRET to a strong random string
- [ ] Set APP_DEBUG=false in production
- [ ] Restrict database user permissions
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Set secure file permissions (600 for .env)
- [ ] Enable CORS only for your frontend domain
- [ ] Regular security updates

---

## 🎨 Frontend Deployment

### 1. Build for Production

```bash
cd /usr/yafamail/frontend
npm install
ng build --configuration production
```

### 2. Environment Configuration

Update `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://api.yourdomain.com/api/v1',
  appName: 'Yafamail',
  version: '1.0.0'
};
```

### 3. Build Output

The build output will be in `dist/yafamail/`. Deploy these files to your web server.

### 4. Web Server Configuration

#### Apache Configuration

```apache
<VirtualHost *:80>
    ServerName yourdomain.com
    DocumentRoot /usr/yafamail/frontend/dist/yafamail
    
    <Directory /usr/yafamail/frontend/dist/yafamail>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
        
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
</VirtualHost>
```

#### Nginx Configuration

```nginx
server {
    listen 80;
    server_name yourdomain.com;
    root /usr/yafamail/frontend/dist/yafamail;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(jpg|jpeg|png|gif|ico|css|js|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 5. Production Optimizations

- [ ] Enable gzip compression
- [ ] Enable HTTP/2
- [ ] Set up CDN for static assets
- [ ] Configure caching headers
- [ ] Enable HTTPS/SSL
- [ ] Set up monitoring and logging

---

## 🔄 Database Migration

### 1. Backup Existing Database

```bash
pg_dump -U admin -d system1 > system1_backup.sql
pg_dump -U admin -d ir_clients1 > ir_clients1_backup.sql
```

### 2. Verify Database Schema

Ensure all required tables exist:
- `admin.users`
- `admin.mta_servers`
- `admin.smtp_servers`
- `admin.management_servers`
- `affiliate.affiliate_networks`
- `affiliate.offers`
- `lists.data_lists`

### 3. Test Database Connections

```bash
php /usr/yafamail/backend/public/index.php
# Should return health check response
```

---

## 🔐 SSL/HTTPS Setup

### Using Let's Encrypt (Certbot)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Manual SSL Configuration

Update your web server configuration to:
- Redirect HTTP to HTTPS
- Use strong SSL/TLS protocols
- Enable HSTS headers

---

## 📊 Monitoring & Logging

### Backend Logging

Logs are stored in `/usr/yafamail/backend/logs/`. Configure log rotation:

```bash
# /etc/logrotate.d/yafamail-backend
/usr/yafamail/backend/logs/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
}
```

### Frontend Error Tracking

Consider integrating:
- Sentry for error tracking
- Google Analytics for usage analytics
- LogRocket for session replay

---

## 🧪 Testing Deployment

### 1. Health Check

```bash
curl https://api.yourdomain.com/api/v1/health
# Should return: {"success":true,"data":{"status":"running","version":"1.0.0"}}
```

### 2. API Endpoints

Test key endpoints:
- `POST /api/v1/auth/login`
- `GET /api/v1/dashboard/stats`
- `GET /api/v1/users`

### 3. Frontend

- [ ] Login page loads
- [ ] Can authenticate
- [ ] Dashboard displays data
- [ ] All routes work
- [ ] API calls succeed
- [ ] Error handling works

---

## 🔄 Update Process

### Backend Updates

```bash
cd /usr/yafamail/backend
git pull origin main
composer install --no-dev --optimize-autoloader
# Restart PHP-FPM or web server
sudo systemctl restart php8.1-fpm
# or
sudo systemctl restart nginx
```

### Frontend Updates

```bash
cd /usr/yafamail/frontend
git pull origin main
npm install
ng build --configuration production
# Copy dist/yafamail/* to web server
```

---

## 🐛 Troubleshooting

### Common Issues

**1. CORS Errors**
- Check `CORS_ALLOWED_ORIGINS` in backend `.env`
- Verify frontend `apiUrl` matches backend domain

**2. Database Connection Errors**
- Verify database credentials in `.env`
- Check PostgreSQL is running
- Verify database exists

**3. 404 Errors on Frontend Routes**
- Ensure web server rewrite rules are configured
- Check `index.html` is served for all routes

**4. JWT Token Errors**
- Verify `JWT_SECRET` matches between environments
- Check token expiration settings

**5. File Permission Errors**
- Ensure web server user has read access
- Check directory permissions (755 for dirs, 644 for files)

---

## 📝 Post-Deployment Checklist

- [ ] Backend API is accessible
- [ ] Frontend loads correctly
- [ ] Authentication works
- [ ] Database connections successful
- [ ] SSL/HTTPS configured
- [ ] Error logging works
- [ ] Monitoring set up
- [ ] Backups configured
- [ ] Security headers configured
- [ ] Performance tested
- [ ] Documentation updated

---

## 🚨 Rollback Procedure

### Backend Rollback

```bash
cd /usr/yafamail/backend
git checkout <previous-version-tag>
composer install --no-dev --optimize-autoloader
sudo systemctl restart php8.1-fpm
```

### Frontend Rollback

```bash
cd /usr/yafamail/frontend
git checkout <previous-version-tag>
npm install
ng build --configuration production
# Deploy dist/yafamail/*
```

### Database Rollback

```bash
psql -U admin -d system1 < system1_backup.sql
psql -U admin -d ir_clients1 < ir_clients1_backup.sql
```

---

## 📞 Support

For deployment issues:
1. Check logs: `/usr/yafamail/backend/logs/`
2. Review error messages
3. Verify configuration files
4. Test database connectivity
5. Check web server error logs

---

## 🎉 Success Criteria

Your deployment is successful when:
- ✅ Health check endpoint returns 200 OK
- ✅ Frontend loads without errors
- ✅ Login works
- ✅ Dashboard displays data
- ✅ All CRUD operations work
- ✅ No console errors
- ✅ SSL certificate valid
- ✅ Performance is acceptable

