# ✅ IELTS Platform Testing Checklist

Use this checklist to verify all the enhancements are working correctly.

---

## 🌐 **Homepage Testing** (http://localhost:5173)

### Hero Section
- [ ] See rotating graduate success stories
- [ ] Stories auto-advance every 5 seconds
- [ ] "Get Started" button is visible and clickable
- [ ] "View Demo" button is visible and clickable
- [ ] Background gradient displays correctly
- [ ] Section is responsive on mobile

### Statistics Section
- [ ] Four stat cards display (20,000+ Students, 95% Success Rate, 50+ Expert Tutors, 4.8★ Rating)
- [ ] Icons display correctly
- [ ] Cards animate on scroll
- [ ] Responsive grid layout works

### Features Section
- [ ] Four feature cards display (AI-Powered Tests, Expert Teachers, Progress Tracking, Flexible Learning)
- [ ] Icons and colors match design
- [ ] Hover effects work on cards
- [ ] Responsive on mobile (stacks vertically)

### How It Works Section
- [ ] Three steps display with numbers
- [ ] Icons show correctly
- [ ] Clear, readable text
- [ ] Responsive layout

### Testimonials Section
- [ ] Three student testimonials visible
- [ ] Profile images display (or placeholders)
- [ ] Readable quotes and names
- [ ] Cards have proper spacing

### Blog Section
- [ ] Blog posts load from API
- [ ] Category pills display
- [ ] Search bar visible
- [ ] "Read More" links work
- [ ] Featured images display

### FAQ Section
- [ ] Four questions display
- [ ] Click to expand/collapse works
- [ ] Smooth accordion animation
- [ ] Icons rotate on expand

### Newsletter Section ⭐ NEW
- [ ] Gradient background displays
- [ ] Email input field visible
- [ ] "Subscribe" button clickable
- [ ] Loading state shows on submission
- [ ] Success message appears
- [ ] Form validation works (try invalid email)

### CTA Section
- [ ] "Start Your IELTS Journey" heading visible
- [ ] Two buttons: "Get Started Free" and "View Sample Test"
- [ ] Trust badge shows "Trusted by 20,000+ students"
- [ ] Gradient background displays
- [ ] Responsive on mobile

### Footer
- [ ] Four columns of links display
  - [ ] Platform (Tests, Resources, AI Tutor, Mobile App)
  - [ ] Resources (Materials, Blog, Webinars, Downloads)
  - [ ] Company (About, Careers, Contact, Partners)
  - [ ] Legal (Privacy, Terms, Cookies)
- [ ] Newsletter subscription form works
- [ ] Contact information displays (email, phone, address)
- [ ] Social media icons visible
- [ ] Copyright notice at bottom
- [ ] All links are clickable
- [ ] Responsive (stacks on mobile)

---

## 🔐 **Login Page Testing** (http://localhost:5173/login)

### Visual Design
- [ ] Gradient background displays
- [ ] Animated background blobs visible
- [ ] Glassmorphism card effect works
- [ ] Dark mode support (toggle and check)
- [ ] Back to home arrow visible and works

### Social Login Buttons
- [ ] Google button displays with logo
- [ ] Facebook button displays with logo
- [ ] LinkedIn button displays with logo
- [ ] Twitter button displays with logo
- [ ] All buttons show "coming soon" notification when clicked
- [ ] Buttons are touch-friendly (44px minimum)

### Email Field
- [ ] Label "Email Address" visible
- [ ] Mail icon displays in input
- [ ] Placeholder text shows
- [ ] Field accepts input
- [ ] Invalid email shows red border and X icon
- [ ] Valid email shows green border and checkmark
- [ ] Error message appears on invalid email
- [ ] Error has helpful suggestion

### Password Field
- [ ] Label "Password" visible
- [ ] Lock icon displays in input
- [ ] Placeholder text shows
- [ ] Eye icon shows/hides password
- [ ] Password strength meter appears when typing
- [ ] Strength meter changes color:
  - [ ] Red for "Very Weak" (0-20%)
  - [ ] Orange for "Weak" (21-40%)
  - [ ] Yellow for "Fair" (41-60%)
  - [ ] Blue for "Good" (61-80%)
  - [ ] Green for "Strong" (81-100%)
- [ ] Error message shows for short passwords

### Form Features
- [ ] "Remember Me" checkbox works
- [ ] Email saved to localStorage when checked
- [ ] Saved email loads on next visit
- [ ] Security badges visible (Shield and Phone icons)
- [ ] CAPTCHA placeholder displays

### Form Validation
- [ ] Submit with empty fields shows errors
- [ ] Email validation works in real-time
- [ ] Password validation works in real-time
- [ ] Error messages are clear and helpful
- [ ] Form won't submit with validation errors

### Submit Button
- [ ] Button is prominent and clickable
- [ ] Loading spinner shows during submit
- [ ] Button disabled during loading
- [ ] Success toast appears on valid login
- [ ] Error toast appears on invalid login
- [ ] Redirects to correct dashboard after login

### Accessibility
- [ ] All fields have proper labels
- [ ] Tab order is logical
- [ ] Focus indicators visible
- [ ] ARIA labels present
- [ ] Screen reader friendly
- [ ] Keyboard navigation works

### Responsive Design
- [ ] 320px (iPhone SE) - Single column, readable
- [ ] 768px (iPad) - Centered form, good spacing
- [ ] 1024px+ (Desktop) - Optimal layout

---

## 📝 **Register Page Testing** (http://localhost:5173/register)

### Visual Design
- [ ] Similar design to login page
- [ ] Social registration buttons visible
- [ ] Gradient background and effects

### Form Fields
- [ ] All required fields present
- [ ] Role selector (Student/Instructor) works
- [ ] Conditional fields show based on role
- [ ] Phone number with country code
- [ ] Password strength meter
- [ ] Terms and conditions checkbox

### Validation
- [ ] Real-time validation on all fields
- [ ] Clear error messages
- [ ] Submit only when valid
- [ ] Success redirect after registration

## 🧭 **Navigation Testing**

### Desktop Navigation (≥1024px)
- [ ] Logo/brand name visible on left
- [ ] Main menu items in center
- [ ] User menu on right (when logged in)
- [ ] Dark mode toggle works
- [ ] Dropdown menus work