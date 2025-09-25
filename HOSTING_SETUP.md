# Hosting Setup Guide

## Database Configuration for Hosted Environment

### 1. Update Database Credentials

Edit the `config.php` file and update the hosted server configuration section:

```php
} else {
    // Hosted server configuration
    $db_config = [
        'host' => 'your_hosting_database_server', // e.g., 'mysql.yourhosting.com'
        'username' => 'your_database_username', // Your hosting database username
        'password' => 'your_database_password', // Your hosting database password
        'database' => 'your_database_name' // Your hosting database name
    ];
}
```

### 2. Database Setup on Hosting Server

1. **Create Database:**
   - Log into your hosting control panel (cPanel, Plesk, etc.)
   - Create a new MySQL database named `somacvhe_muhizi`
   - Create a database user with full privileges
   - Note down the database credentials

2. **Import Database:**
   - Use phpMyAdmin or similar tool to import the `somacvhe_muhizi.sql` file
   - This will create all necessary tables and sample data

3. **Update Configuration:**
   - Update the `config.php` file with your hosting database credentials
   - Test the connection by visiting your website

### 3. File Permissions

Ensure the following directories have proper write permissions:
- `admin-panel/gallery/` (for image uploads)
- `admin-panel/` (for admin panel functionality)

### 4. Admin Panel Access

- **URL:** `yourdomain.com/admin-panel/`
- **Default Login:** 
  - Username: `admin`
  - Password: Check the database `users` table for the hashed password

### 5. Troubleshooting

#### Database Connection Issues:
1. Verify database credentials in `config.php`
2. Check if MySQL service is running on your hosting
3. Ensure database user has proper permissions
4. Check hosting provider's database connection limits

#### Image Upload Issues:
1. Check file permissions on `admin-panel/gallery/` directory
2. Verify PHP upload limits in hosting settings
3. Ensure image file sizes are within limits

#### Gallery Not Loading:
1. Check if database connection is working
2. Verify gallery table has data
3. Check image file paths in database

### 6. Testing Checklist

- [ ] Homepage loads without errors
- [ ] Carousel images display correctly
- [ ] Architecture gallery shows images
- [ ] Contact form submits successfully
- [ ] Admin panel login works
- [ ] Admin panel can upload images
- [ ] Gallery images appear on architecture page

### 7. Troubleshooting Gallery Issues

#### **If Architecture Gallery Shows "Sample Project" Images:**

1. **Run Diagnostic Script:**
   - Visit: `yourdomain.com/diagnostic.php`
   - Check the diagnostic report for specific issues

2. **Test Gallery Functionality:**
   - Visit: `yourdomain.com/test-gallery.php`
   - This will show exactly what's happening with the gallery

3. **Common Issues & Solutions:**

   **Issue: Database Connection Failed**
   - Update `config.php` with correct hosting database credentials
   - Ensure database exists on hosting server
   - Import `somacvhe_muhizi.sql` file

   **Issue: Gallery Table Empty**
   - Import the SQL file: `somacvhe_muhizi.sql`
   - Check if admin panel can upload images
   - Verify database permissions

   **Issue: Image Files Missing**
   - Upload all files from `admin-panel/gallery/` directory
   - Set proper file permissions (755 or 777)
   - Check if image files exist on server

   **Issue: Wrong File Paths**
   - Verify `admin-panel/gallery/` directory exists
   - Check if uploaded images are in correct location
   - Ensure file permissions allow reading

#### **Quick Fix Steps:**

1. **Upload Database:**
   ```sql
   -- Import this file to your hosting database
   somacvhe_muhizi.sql
   ```

2. **Upload Files:**
   - Upload entire project folder to hosting
   - Ensure `admin-panel/gallery/` directory exists
   - Set permissions: 755 for directories, 644 for files

3. **Update Configuration:**
   - Edit `config.php` with hosting database details
   - Test connection using diagnostic script

4. **Test Gallery:**
   - Visit `yourdomain.com/test-gallery.php`
   - Check if images load correctly

### 7. Performance Optimization

1. **Enable Caching:** Configure browser caching for static assets
2. **Image Optimization:** Compress images before upload
3. **Database Optimization:** Regular database maintenance
4. **CDN Setup:** Use CDN for faster image loading

## Support

If you encounter issues:
1. Check error logs in your hosting control panel
2. Verify all file permissions are correct
3. Ensure database credentials are accurate
4. Test database connection using phpMyAdmin
