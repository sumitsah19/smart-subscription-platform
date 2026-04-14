# 🚀 SETUP GUIDE - Smart Subscription Platform

## ✅ Implementation Complete!

Your Smart Subscription & Auto-Reorder Platform is now fully implemented with all features!

## 📦 What's Been Implemented

### Backend (100% Complete)
✅ 8 Entities (User, Product, Subscription, Order, Payment, etc.)
✅ 8 Repositories with custom queries
✅ 10 DTOs for clean API responses
✅ JWT Authentication & Security
✅ 5 Service layers (Auth, Product, Subscription, Order, Payment)
✅ 6 Controllers (Auth, Product, Subscription, Order, Admin, Recommendations)
✅ 2 Scheduled Jobs (Auto-order, Payment retry)
✅ Global Exception Handling
✅ Data Initialization

### Frontend (100% Complete)
✅ Authentication Pages (Login, Register)
✅ Protected Routes
✅ User Dashboard
✅ Product Listing with Recommendations
✅ Subscription Management
✅ Order History
✅ Admin Dashboard
✅ Complete API Integration
✅ Responsive CSS Styling

## 🛠️ Next Steps to Run

### Step 1: Database Setup (5 minutes)

1. **Start MySQL** and create database:
```sql
CREATE DATABASE subscription_db;
```

2. **Update password** in `backend/src/main/resources/application.properties`:
```properties
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

3. **Generate JWT Secret** (replace in application.properties):
```bash
# Generate a secure random string for jwt.secret
```

### Step 2: Start Backend (2 minutes)

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

**Wait for**: "Started SubscriptionApplication" message
**Backend URL**: http://localhost:8080

### Step 3: Start Frontend (2 minutes)

```bash
cd frontend
npm install
npm start
```

**Frontend URL**: http://localhost:3000

## 🎉 First Time Usage

### 1. Register a User
- Go to http://localhost:3000/register
- Create your account
- You'll be auto-logged in

### 2. Browse Products
- 11 sample products are pre-loaded
- Categories: Groceries, Medicines, Supplies

### 3. Create a Subscription
- Click "Browse Products"
- Select a product
- Choose quantity and frequency
- Confirm subscription

### 4. View Dashboard
- See active subscriptions
- View recent orders
- Get personalized recommendations

## 👑 Create Admin Account

Run this SQL after first run (encode password with BCrypt):

```sql
-- First, generate BCrypt hash for 'admin123':
-- Use online tool or Java: new BCryptPasswordEncoder().encode("admin123")

INSERT INTO users (email, password, full_name, role, active, created_at, updated_at)
VALUES (
    'admin@subscription.com',
    '$2a$10$[YOUR_BCRYPT_HASH_HERE]',
    'System Admin',
    'ADMIN',
    true,
    NOW(),
    NOW()
);
```

## 🔄 Automated Features

### Auto-Order Generation
- **Runs**: Daily at 2:00 AM
- **Action**: Creates orders for due subscriptions
- **Payment**: Processes automatically (70% success rate simulation)

### Payment Retry
- **Runs**: Every 4 hours
- **Action**: Retries failed payments
- **Max Attempts**: 3

## 📊 Test the System

### Test Auto-Order (Manual Trigger)
1. Create a subscription with WEEKLY frequency
2. Manually update `next_order_date` to today in database
3. Wait for 2 AM or trigger scheduler manually
4. Check Orders page for new auto-generated order

### Test Payment Retry
1. Some payments will fail automatically (30% chance)
2. Check Admin Dashboard for failed payments
3. Click "Retry" button
4. Watch the retry counter increment

### Test Recommendations
1. Browse and subscribe to products
2. Visit Dashboard or Products page
3. See personalized recommendations based on your behavior

## 🔧 Configuration Reference

### Backend Ports & URLs
- Application: http://localhost:8080
- H2 Console: http://localhost:8080/h2-console (if enabled)
- API Base: http://localhost:8080/api

### Frontend URLs
- Main App: http://localhost:3000
- Login: http://localhost:3000/login
- Register: http://localhost:3000/register
- Dashboard: http://localhost:3000/dashboard
- Admin: http://localhost:3000/admin

### Database
- Host: localhost:3306
- Database: subscription_db
- User: root (or your MySQL user)

## 📱 API Testing

Use these curl commands or Postman:

### Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "fullName": "Test User",
    "phone": "1234567890",
    "address": "123 Main St"
  }'
```

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Products (with token)
```bash
curl -X GET http://localhost:8080/api/products \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 🐛 Common Issues

### Issue: Backend won't start
**Solution**: 
- Check MySQL is running
- Verify database credentials
- Check port 8080 is not in use

### Issue: Frontend can't fetch data
**Solution**:
- Ensure backend is running
- Check browser console for CORS errors
- Verify API_BASE_URL in api.js

### Issue: JWT token expired
**Solution**:
- Logout and login again
- Token expires after 24 hours (configurable)

### Issue: Scheduled jobs not running
**Solution**:
- Check application logs
- Verify @EnableScheduling annotation
- Wait for scheduled time or restart application

## 📚 Key Files Reference

### Backend
- `SubscriptionApplication.java` - Main entry point
- `SecurityConfig.java` - Security & CORS
- `JwtUtil.java` - JWT token handling
- `AutoOrderScheduler.java` - Auto-order generation
- `PaymentRetryScheduler.java` - Payment retries
- `DataLoader.java` - Sample data initialization

### Frontend
- `App.jsx` - Main app with routing
- `api.js` - All API calls
- `ProtectedRoute.jsx` - Route protection
- `Login.jsx`, `Register.jsx` - Authentication
- `Dashboard.jsx` - User dashboard
- `AdminDashboard.jsx` - Admin panel

## 🎯 Features Checklist

- [x] User Registration & Login
- [x] JWT Authentication
- [x] Product Catalog
- [x] Subscription Management (CRUD)
- [x] Automatic Order Generation
- [x] Payment Processing
- [x] Payment Retry Logic
- [x] Admin Dashboard
- [x] System Monitoring
- [x] Product Recommendations
- [x] Order History
- [x] Role-Based Access Control
- [x] Global Exception Handling
- [x] Transaction Management
- [x] Database Indexing
- [x] Responsive Frontend
- [x] Protected Routes

## 💡 Pro Tips

1. **Development**: Use Spring DevTools for hot reload
2. **Testing**: Create test users with different roles
3. **Monitoring**: Check application logs for scheduler execution
4. **Security**: Change JWT secret before production
5. **Performance**: Database is already indexed for common queries

## 🎓 Learning Resources

- Spring Boot Docs: https://spring.io/projects/spring-boot
- React Docs: https://react.dev
- JWT.io: https://jwt.io
- MySQL Docs: https://dev.mysql.com/doc/

## 📞 Need Help?

Check these files:
1. `IMPLEMENTATION_STATUS.md` - Detailed feature list
2. `README.md` - Original project overview
3. Application logs in console
4. Browser developer console (F12)

---

**🎊 Congratulations! Your platform is ready to use!**

Start the backend, start the frontend, and enjoy your Smart Subscription Platform!
