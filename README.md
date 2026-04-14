# mahinatpurbazzar

## Overview
mahinatpurbazzar is your daily essentials delivery platform. This project consists of a backend built with Java and Spring Boot, utilizing a MySQL database, and a frontend developed with React that consumes the backend APIs.

## Project Structure
```
smart-subscription-platform
├── backend
│   ├── src
│   │   ├── main
│   │   │   ├── java
│   │   │   │   └── com
│   │   │   │       └── subscription
│   │   │   │           ├── SubscriptionApplication.java
│   │   │   │           ├── controller
│   │   │   │           │   ├── SubscriptionController.java
│   │   │   │           │   ├── ProductController.java
│   │   │   │           │   └── OrderController.java
│   │   │   │           ├── service
│   │   │   │           │   ├── SubscriptionService.java
│   │   │   │           │   ├── ProductService.java
│   │   │   │           │   └── OrderService.java
│   │   │   │           ├── repository
│   │   │   │           │   ├── SubscriptionRepository.java
│   │   │   │           │   ├── ProductRepository.java
│   │   │   │           │   └── OrderRepository.java
│   │   │   │           ├── model
│   │   │   │           │   ├── Subscription.java
│   │   │   │           │   ├── Product.java
│   │   │   │           │   └── Order.java
│   │   │   │           └── config
│   │   │   │               └── DatabaseConfig.java
│   │   │   └── resources
│   │   │       ├── application.properties
│   │   │       └── schema.sql
│   │   └── test
│   │       └── java
│   │           └── com
│   │               └── subscription
│   │                   └── SubscriptionApplicationTests.java
│   ├── pom.xml
│   └── README.md
├── frontend
│   ├── public
│   │   └── index.html
│   ├── src
│   │   ├── App.jsx
│   │   ├── index.jsx
│   │   ├── components
│   │   │   ├── SubscriptionList.jsx
│   │   │   ├── ProductList.jsx
│   │   │   └── OrderHistory.jsx
│   │   ├── services
│   │   │   └── api.js
│   │   └── styles
│   │       └── App.css
│   ├── package.json
│   └── README.md
└── README.md
```

## Backend
- **Technology**: Java, Spring Boot
- **Database**: MySQL
- **Key Components**:
  - Controllers for handling HTTP requests related to subscriptions, products, and orders.
  - Services for business logic.
  - Repositories for database interactions.
  - Models representing the core entities.

## Frontend
- **Technology**: React
- **Key Components**:
  - Components for displaying subscriptions, products, and order history.
  - API service for making requests to the backend.

## Getting Started
1. Clone the repository.
2. Set up the MySQL database and configure the connection in `backend/src/main/resources/application.properties`.
3. Run the backend application using Maven.
4. Navigate to the frontend directory and install dependencies using npm.
5. Start the frontend application.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License.# smart-subscription-platform
