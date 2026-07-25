# 🛠️ Developer Cheat Sheet (Quick Reference)

This file provides quick technical snippets and commands for developers working on the IELTS Platform.

---

## 🏗️ Technical Stack
- **Frontend**: React 18, Tailwind CSS, Redux Toolkit
- **Backend**: Laravel 11 (PHP 8.3), MySQL 8.0
- **Media**: Cloudinary CDN (Audio/Images)
- **Auth**: JWT (JSON Web Tokens)

---

## 🚀 Common Commands

### Backend (Laravel)
```bash
# Start server
php artisan serve

# Run migrations
php artisan migrate

# Create a new controller
php artisan make:controller Admin/YourController

# Clear cache
php artisan optimize:clear
```

### Frontend (React)
```bash
# Start dev server
npm start

# Build for production
npm run build

# Install a new package
npm install <package-name>
```

---

## 🧪 Key Logic Snippets

### IELTS Band Rounding (PHP)
```php
// Standard IELTS 0.5 rounding logic
public function roundBand($score) {
    return round($score * 2) / 2;
}
```

### Practice Time Calculation (JS)
```javascript
// Calculate duration in hours
const duration = Math.abs(endTime - startTime) / 36e5;
```

---

## 📂 Documentation Map
- [PROJECT_REPORT.md](UNIVERSITY_PROJECT_REPORT.md) - Formal University Report
- [PROJECT_EXPLANATION.md](PROJECT_EXPLANATION.md) - Line-to-line code walkthrough
- [ER_DIAGRAM_VISUAL.html](ER_DIAGRAM_VISUAL.html) - Graphical database schema
- [project_structure.md](project_structure.md) - File/Folder hierarchy

---
*Last Updated: Feb 11, 2026*
