# Muhizi Designing & Construction Website

A professional construction company website built with PHP, MySQL, and Bootstrap. Features a dynamic gallery system, admin panel, and responsive design.

## 🌐 Live Website
**Website:** [https://www.muhizidesigningconstruction.rw/](https://www.muhizidesigningconstruction.rw/)

## ✨ Features

### 🏠 **Frontend Features**
- **Responsive Design** - Mobile-friendly Bootstrap layout
- **Dynamic Carousel** - Image slider with multiple slides
- **Architectural Gallery** - Dynamic image gallery from database
- **Contact Form** - Database-integrated contact form
- **Training Department** - Interactive training cards
- **Services Section** - Company services showcase
- **About Us** - Company information and CEO remarks

### 🔧 **Backend Features**
- **Admin Panel** - Complete content management system
- **Image Gallery Management** - Upload and manage gallery images
- **Database Integration** - MySQL database with contact form storage
- **User Authentication** - Secure admin login system
- **Contact Form Processing** - Email notifications and database storage

### 🎨 **Design Features**
- **Modern UI/UX** - Clean and professional design
- **Bootstrap Framework** - Responsive grid system
- **Custom CSS** - Tailored styling for construction industry
- **Font Awesome Icons** - Professional iconography
- **Google Maps Integration** - Location mapping

## 🛠️ **Technology Stack**

- **Frontend:** HTML5, CSS3, JavaScript, Bootstrap 4
- **Backend:** PHP 7.4+
- **Database:** MySQL 5.7+
- **Server:** Apache/Nginx
- **Icons:** Font Awesome, Bootstrap Icons
- **Maps:** Google Maps API

## 📁 **Project Structure**

```
Muhizi-Designing-Construction-Website/
├── index.php                 # Homepage
├── about.php                 # About Us page
├── architecture.php          # Architectural Gallery
├── training.php              # Training Department
├── service.php               # Services page
├── contact.php               # Contact page
├── config.php                # Database configuration
├── somacvhe_muhizi.sql       # Database schema
├── admin-panel/              # Admin panel
│   ├── dashboard.php         # Admin dashboard
│   ├── manage-images.php     # Image management
│   ├── add-images.php        # Add new images
│   ├── requests.php          # Contact form submissions
│   └── includes/
│       └── config.php        # Admin database config
├── css/                      # Stylesheets
├── js/                       # JavaScript files
├── images/                   # Static images
├── img/                      # Carousel images
└── admin-panel/gallery/      # Dynamic gallery images
```

## 🚀 **Installation & Setup**

### **Local Development (XAMPP)**

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Telesphore-Uwabera/Muhizi-Designing-Construction-Website.git
   ```

2. **Setup XAMPP:**
   - Start Apache and MySQL services
   - Place project in `htdocs` folder

3. **Database Setup:**
   ```sql
   -- Import the database
   mysql -u root -p < somacvhe_muhizi.sql
   ```

4. **Access the website:**
   ```
   http://localhost/Muhizi-Designing-Construction-Website/
   ```

### **Production Deployment**

1. **Upload files** to your hosting server
2. **Import database** using `somacvhe_muhizi.sql`
3. **Update database credentials** in `config.php`
4. **Set file permissions:**
   - Directories: 755
   - Files: 644
   - `admin-panel/gallery/`: 755 (writable)

## ⚙️ **Configuration**

### **Database Configuration**
Update `config.php` with your database credentials:

```php
// For hosted server
$db_config = [
    'host' => 'localhost',
    'username' => 'your_database_username',
    'password' => 'your_database_password',
    'database' => 'somacvhe_muhizi'
];
```

### **Admin Panel Access**
- **URL:** `yourdomain.com/admin-panel/`
- **Default Login:** Check database `users` table

## 📊 **Database Schema**

### **Tables:**
- **`gallery`** - Image gallery storage
- **`muhizi_form`** - Contact form submissions
- **`users`** - Admin user authentication

### **Key Fields:**
```sql
gallery: id, caption, image_path, uploaded_at
muhizi_form: id, name, email, subject, message, submitted_at
users: id, username, password
```

## 🎯 **Key Features Explained**

### **Dynamic Gallery System**
- Images uploaded through admin panel
- Automatic display on architecture page
- Fallback to sample images if database fails
- Responsive grid layout

### **Contact Form Integration**
- Form validation and sanitization
- Database storage of submissions
- Email notifications
- Error handling

### **Admin Panel**
- Secure authentication
- Image upload and management
- Contact form submissions view
- Dashboard with statistics

## 🔧 **Customization**

### **Adding New Pages**
1. Create new PHP file in root directory
2. Include `config.php` for database access
3. Use existing header/footer structure
4. Update navigation menu

### **Modifying Gallery**
- Upload images through admin panel
- Images automatically appear on architecture page
- Supports JPG, PNG, GIF formats

### **Styling Changes**
- Main styles: `css/style.css`
- Responsive styles: `css/responsive.css`
- Bootstrap overrides in custom CSS

## 🐛 **Troubleshooting**

### **Common Issues:**

1. **Database Connection Failed**
   - Check database credentials in `config.php`
   - Verify database exists and is accessible
   - Ensure MySQL service is running

2. **Images Not Loading**
   - Check file permissions on `admin-panel/gallery/`
   - Verify image files exist on server
   - Check database connection

3. **Admin Panel Access**
   - Verify user credentials in database
   - Check session configuration
   - Ensure proper file permissions

## 📱 **Browser Support**

- Chrome 70+
- Firefox 65+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 **Contributing**

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 **Developer**

**Telesphore Uwabera**
- Portfolio: [https://uwaberatelesphore.netlify.app/](https://uwaberatelesphore.netlify.app/)
- LinkedIn: [Telesphore UWABERA](https://www.linkedin.com/in/telesphore-uwabera/)

## 📞 **Support**

For support and questions:
- **Email:** muhizidesigningacademy@gmail.com
- **Phone:** +250 780 620 735
- **Website:** [https://www.muhizidesigningconstruction.rw/](https://www.muhizidesigningconstruction.rw/)

---

**Muhizi Designing & Construction** - Building Dreams, Creating Futures 🏗️