# Project Fixes Tracker

## Critical / High Priority

- [x] 1. **UserBehavior tracking** — Add code to record user behavior so recommendations work
- [x] 2. **OrderItems for subscription/UPI orders** — Create OrderItem records in OrderService and UpiPaymentService
- [x] 3. **Stock decrement on auto-orders** — Decrement stock in OrderService.createOrderFromSubscription
- [x] 4. **Hardcoded secrets** — Externalize JWT secret, admin creds, API URL using env variables
- [x] 5. **CORS conflict fix** — Remove @CrossOrigin("*") from all controllers, rely on SecurityConfig
- [x] 6. **Add unit tests** — 76 tests across 6 service test classes (Auth, Product, Order, Subscription, Cart, Payment)

## Medium Priority

- [x] 7. **Custom exceptions** — Replace RuntimeException with proper BadRequestException, etc.
- [x] 8. **AdminService dashboard fix** — Fix null userId in getDashboardStats active subscription count
- [x] 9. **UPI callback transaction safety** — Add @Transactional to simulateCallback
- [x] 10. **Update schema.sql** — Sync with current JPA entities or remove

## Low Priority / Nice-to-have

- [x] 11. **Dashboard.jsx route** — Add /dashboard route in App.jsx, fix currency to Rs.
- [x] 12. **Home page search** — Make search bar functional
- [x] 13. **Password change** — Add endpoint and UI for password change
- [x] 14. **Product delete/deactivate** — Add admin DELETE endpoint
- [x] 15. **Order cancellation** — Add cancel order endpoint and UI
- [x] 16. **Spring profiles** — Add application-dev.properties and application-prod.properties
- [x] 17. **Disable debug logging** — Remove show-sql and security debug for production
