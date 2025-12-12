# Deployment Guide

## 🚀 **Production Deployment Steps**

### **1. Database Setup**

#### **Local to Production:**
```sql
-- Export from local
mysqldump -u root -p somacvhe_muhizi > somacvhe_muhizi.sql

-- Import to production
mysql -u your_username -p your_database_name < somacvhe_muhizi.sql
```

#### **Via cPanel:**
1. Go to **cPanel** → **phpMyAdmin**
2. Select your database
3. Click **Import** tab
4. Upload `somacvhe_muhizi.sql` file
5. Click **Go** to import

### **2. File Upload**

#### **Via cPanel File Manager:**
1. Navigate to **public_html** (or your domain folder)
2. Upload all project files
3. Extract if uploaded as ZIP
4. Set proper permissions

#### **Via FTP:**
```bash
# Upload all files to your domain directory
ftp your-domain.com
# Upload all files maintaining directory structure
```

### **3. Configuration**

#### **Update Database Credentials:**
Edit `config.php` with your hosting database details:

```php
} else {
    $db_config = [
        'host' => 'localhost',
        'username' => 'your_cpanel_username_dbuser',
        'password' => 'your_database_password',
        'database' => 'your_database_name'
    ];
}
```

#### **Get Database Credentials:**
1. **cPanel** → **MySQL Databases**
2. Note your database name, username, and password
3. Update `config.php` accordingly

### **4. File Permissions**

Set proper permissions via cPanel File Manager:

```bash
# Directories
chmod 755 admin-panel/
chmod 755 admin-panel/gallery/
chmod 755 css/
chmod 755 js/
chmod 755 images/

# Files
chmod 644 *.php
chmod 644 css/*.css
chmod 644 js/*.js
```

### **5. Testing**

#### **Test Database Connection:**
1. Visit: `yourdomain.com/config.php` (temporarily)
2. Check for database connection errors
3. Remove or secure after testing

#### **Test Gallery:**
1. Visit: `yourdomain.com/architecture.php`
2. Check if gallery images load
3. Test admin panel image upload

#### **Test Contact Form:**
1. Visit: `yourdomain.com/contact.php`
2. Submit test message
3. Check database for new record

### **6. Security**

#### **Secure Configuration:**
```php
// Remove error reporting in production
ini_set('display_errors', 0);
error_reporting(0);
```

#### **Admin Panel Security:**
- Change default admin password
- Use strong passwords
- Enable HTTPS
- Regular backups

### **7. Performance Optimization**

#### **Enable Caching:**
```apache
# .htaccess
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType image/jpg "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
    ExpiresByType image/gif "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/pdf "access plus 1 month"
    ExpiresByType text/javascript "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
</IfModule>
```

#### **Image Optimization:**
- Compress images before upload
- Use appropriate image formats
- Implement lazy loading

### **8. Backup Strategy**

#### **Database Backup:**
```bash
# Daily backup script
mysqldump -u username -p database_name > backup_$(date +%Y%m%d).sql
```

#### **File Backup:**
- Regular file system backups
- Version control with Git
- Cloud storage backup

### **9. Monitoring**

#### **Error Logging:**
```php
// Add to config.php
ini_set('log_errors', 1);
ini_set('error_log', '/path/to/error.log');
```

#### **Performance Monitoring:**
- Monitor page load times
- Check database performance
- Monitor server resources

### **10. Troubleshooting**

#### **Common Issues:**

**Database Connection Failed:**
- Check credentials in `config.php`
- Verify database exists
- Check MySQL service status

**Images Not Loading:**
- Check file permissions
- Verify image paths
- Check database connection

**Admin Panel Issues:**
- Check user credentials
- Verify session configuration
- Check file permissions

#### **Debug Steps:**
1. Check error logs
2. Test database connection
3. Verify file permissions
4. Check PHP configuration
5. Test individual components

### **11. Maintenance**

#### **Regular Tasks:**
- Update PHP and MySQL versions
- Backup database and files
- Monitor disk space
- Check for security updates
- Review error logs

#### **Content Updates:**
- Use admin panel for content changes
- Regular image optimization
- Update contact information
- Monitor form submissions

---

## 📞 **Support**

For deployment issues:
- **Email:** muhizidesigningacademy@gmail.com
- **Phone:** +250 780 620 735
- **Website:** [https://www.muhizidesigningconstruction.rw/](https://www.muhizidesigningconstruction.rw/)

---

**Happy Deploying!** 🚀
