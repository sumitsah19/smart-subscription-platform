# Backend Overview

This document lists the backend packages, files and their responsibilities for the smart-subscription-platform project.

## Entry
- `SubscriptionApplication.java` — Spring Boot application entry point.

## Packages

### config
- `AsyncConfig.java` — async executor / thread pool configuration.
- `DatabaseConfig.java` — database / datasource configuration.
- `DataLoader.java` — initial data loader / bootstrap helper.
- `SecurityConfig.java` — Spring Security configuration (http, auth providers).

### controller
Controllers expose REST endpoints and map requests/responses to services.
- `AdminAnalyticsController.java`
- `AdminController.java`
- `AuthController.java`
- `CartController.java`
- `OrderController.java`
- `PaymentController.java`
- `ProductController.java`
- `RecommendationController.java`
- `SubscriptionController.java`
- `UserController.java`

### dto
Data Transfer Objects used for API request and response payloads.
- `AddCartItemRequest.java`
- `AdminDashboardResponse.java`
- `AdminOrderDetailResponse.java`
- `AdminOrderItemResponse.java`
- `AdminOrderResponse.java`
- `AdminProductRequest.java`
- `AdminProductResponse.java`
- `AnalyticsOverviewResponse.java`
- `AuthResponse.java`
- `BuyNowRequest.java`
- `BuyNowResponse.java`
- `CartItemDto.java`
- `CartResponse.java`
- `ChangePasswordRequest.java`
- `ErrorResponse.java`
- `LoginRequest.java`
- `OrderResponse.java`
- `PaymentResponse.java`
- `ProductResponse.java`
- `RegisterRequest.java`
- `SubscriptionBatchResult.java`
- `SubscriptionRequest.java`
- `SubscriptionResponse.java`
- `TrendsResponse.java`
- `UpdateCartItemRequest.java`
- `UpdateOrderStatusRequest.java`
- `UpdateProfileRequest.java`
- `UpiInitiateRequest.java`
- `UpiPaymentResponse.java`
- `UserAnalyticsResponse.java`
- `UserProfileResponse.java`

### exception
Custom exceptions and global exception handling.
- `BadRequestException.java`
- `GlobalExceptionHandler.java`
- `InsufficientStockException.java`
- `ResourceNotFoundException.java`
- `UnauthorizedAccessException.java`

### model
JPA entities / domain models persisted to the database.
- `Cart.java`
- `CartItem.java`
- `Category.java`
- `Order.java`
- `OrderItem.java`
- `Payment.java`
- `PaymentRetry.java`
- `Product.java`
- `Subscription.java`
- `User.java`
- `UserBehavior.java`

### repository
Spring Data JPA repositories for CRUD and queries.
- `CartItemRepository.java`
- `CartRepository.java`
- `CategoryRepository.java`
- `OrderItemRepository.java`
- `OrderRepository.java`
- `PaymentRepository.java`
- `PaymentRetryRepository.java`
- `ProductRepository.java`
- `SubscriptionRepository.java`
- `UserBehaviorRepository.java`
- `UserRepository.java`

### scheduler
Scheduled jobs and retry/background processing.
- `AutoOrderScheduler.java` — creates automated orders for active subscriptions.
- `PaymentRetryScheduler.java` — retries failed payments on a schedule.

### security
Classes handling authentication and JWT support.
- `CustomUserDetailsService.java`
- `JwtAuthenticationFilter.java`
- `JwtUtil.java`

### service
Business logic and orchestration used by controllers.
- `AdminAnalyticsService.java`
- `AdminService.java`
- `AuthService.java`
- `CartService.java`
- `OrderService.java`
- `PaymentService.java`
- `ProductService.java`
- `RecommendationService.java`
- `SubscriptionService.java`
- `UpiPaymentService.java`

## How to view files
Open the source files under `smart-subscription-platform/backend/src/main/java/com/subscription/`.

## Run backend locally
From the workspace root run the Maven wrapper in the backend folder:

```powershell
cd smart-subscription-platform/backend
.\mvnw.cmd spring-boot:run
```

Default server port: `8080` (configured in `src/main/resources/application.properties`).

## Notes & next steps
- If you want, I can: generate a more detailed file with class-level summaries (public methods, DTO fields), add links to each file, or produce a UML diagram of the domain model.
