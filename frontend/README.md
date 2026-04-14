# Smart Subscription Platform - Frontend

This project is a Smart Subscription & Auto-Reorder Platform that provides users with an easy way to manage their subscriptions and orders. The frontend is built using React and communicates with a Spring Boot backend.

## Project Structure

- **public/**: Contains static files like `index.html`.
- **src/**: Contains the main application code.
  - **components/**: Contains React components for displaying subscriptions, products, and order history.
  - **services/**: Contains API service for making requests to the backend.
  - **styles/**: Contains CSS styles for the application.

## Getting Started

1. **Clone the repository**:
   ```
   git clone <repository-url>
   cd smart-subscription-platform/frontend
   ```

2. **Install dependencies**:
   ```
   npm install
   ```

3. **Run the application**:
   ```
   npm start
   ```

   The application will be available at `http://localhost:3000`.

## API Endpoints

The frontend communicates with the backend through the following API endpoints:

- **Subscriptions**:
  - `GET /api/subscriptions`: Fetch all subscriptions.
  - `POST /api/subscriptions`: Create a new subscription.
  - `DELETE /api/subscriptions/{id}`: Cancel a subscription.

- **Products**:
  - `GET /api/products`: Fetch all products.
  - `GET /api/products/{id}`: Fetch a product by ID.

- **Orders**:
  - `GET /api/orders`: Fetch all orders.
  - `POST /api/orders`: Create a new order.
  - `GET /api/orders/{id}`: Fetch an order by ID.

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License.