# Smart Subscription & Auto-Reorder Platform

## Overview
This project is a Smart Subscription & Auto-Reorder Platform designed to manage subscriptions, products, and orders efficiently. It consists of a backend built with Java and Spring Boot, utilizing a MySQL database, and a minimal frontend developed with React.

## Backend

### Technologies Used
- Java
- Spring Boot
- MySQL
- Maven

### Structure
The backend is structured as follows:
- **Controllers**: Handle HTTP requests for subscriptions, products, and orders.
- **Services**: Contain business logic for managing subscriptions, products, and orders.
- **Repositories**: Interface with the database for CRUD operations.
- **Models**: Define the data structures for subscriptions, products, and orders.
- **Configuration**: Contains database configuration settings.

### Running the Backend
1. Ensure you have Java and Maven installed.
2. Configure the database connection in `src/main/resources/application.properties`.
3. Run the application using the command:
   ```
   mvn spring-boot:run
   ```

### API Endpoints
- **Subscriptions**
  - `POST /subscriptions`: Create a new subscription
  - `GET /subscriptions`: Retrieve all subscriptions
  - `DELETE /subscriptions/{id}`: Cancel a subscription

- **Products**
  - `GET /products`: Retrieve all products
  - `GET /products/{id}`: Retrieve a product by ID

- **Orders**
  - `POST /orders`: Create a new order
  - `GET /orders`: Retrieve all orders
  - `GET /orders/{id}`: Retrieve an order by ID

## Frontend

### Technologies Used
- React
- JavaScript
- CSS

### Structure
The frontend is structured as follows:
- **Components**: Individual React components for displaying subscriptions, products, and order history.
- **Services**: Functions for making API calls to the backend.
- **Styles**: CSS styles for the application.

### Running the Frontend
1. Ensure you have Node.js and npm installed.
2. Navigate to the `frontend` directory.
3. Install dependencies using:
   ```
   npm install
   ```
4. Start the application using:
   ```
   npm start
   ```

## Conclusion
This Smart Subscription & Auto-Reorder Platform provides a comprehensive solution for managing subscriptions and orders, with a clean separation between the backend and frontend components.