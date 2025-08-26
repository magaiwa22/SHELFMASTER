
# Prompt for "SHELFMASTERS": An AI-Powered Point of Sale System

## 1. Core Concept

Build a modern, web-based Point of Sale (POS) system named "SHELFMASTERS". The application should be designed for a retail store, with a clean, intuitive user interface. It needs to be robust, support offline functionality, and include AI-powered features to assist cashiers. The system will have two main user roles: **Admin** and **Cashier**.

## 2. Technology Stack

-   **Frontend**: Next.js with the App Router, React with Hooks, TypeScript
-   **UI Components**: shadcn/ui
-   **Styling**: Tailwind CSS
-   **Charting**: Recharts
-   **AI Integration**: Genkit
-   **Offline Storage**: IndexedDB (using the `idb` library)

## 3. Key Features & Pages

### a. Authentication & User Roles

-   **Login Page**: A clean, professional login page for users to enter their username and password.
-   **User Roles**:
    -   **Admin**: Full access to all features, including user management, product management (add/edit/delete), and all reporting dashboards.
    -   **Cashier**: Access to the main POS interface, product viewing, and sales reports. Cannot manage users or delete/add products.
-   **Profile Page**: Allows a logged-in user to change their password.

### b. Point of Sale (POS) Interface (`/`)

-   This is the main page for cashiers.
-   Display a searchable grid of available products with images, names, and prices.
-   A persistent shopping cart on the side that updates as items are added.
-   Cart should show items, quantities (which can be adjusted), and the total price.
-   **Checkout Process**:
    -   Allow selection of payment method (Cash, M-Pesa).
    -   On checkout, record the sale, update product stock levels, and show a confirmation.
    -   Provide an option to print a simple, clean receipt for the transaction.
-   **AI Feature: Promo Suggester**:
    -   An "AI Promo Suggestion" section in the cart view.
    -   The cashier can input a seasonal trend (e.g., "Winter Sale," "Back to School").
    -   The AI should analyze the items in the cart, the time of day, and the seasonal trend to suggest a relevant promotional offer (e.g., "Since they're buying coffee, offer a discount on a croissant.").

### c. Product Management (`/products`)

-   Display all products in a data table with sorting and filtering.
-   Columns: Name, Price, Stock, Category, Size.
-   **Admins only**:
    -   "Add Product" button that opens a dialog to add a new product with all its details.
    -   Actions on each product row to "Edit," "Delete," or "Restock."
    -   The "Restock" action should open a dialog to update the stock quantity.
-   **Low Stock Indicator**: Products with stock below a certain threshold (e.g., 20 units) should be visually highlighted (e.g., with a red "Low" badge).

### d. Reporting & Analytics

-   **Admin Dashboard (`/admin`)**:
    -   At-a-glance summary cards: Total Revenue, Active Cashiers, Total Transactions.
    -   A bar chart showing "Cashier Activity Today" (logins and sales per hour).
-   **Sales Reports (`/reports`)**:
    -   Summary cards for All-Time Revenue, This Year's Revenue, and Total Sales.
    -   A bar chart showing sales overview for the last 6 months.
    -   A detailed "Monthly Performance" table showing: Month, Items Sold, Total Sales, and Top 3 Products for that month.
    -   Ability to export the raw sales data as a CSV file.
-   **Stock Reports (`/reports/stock`)** (Admin only):
    -   A card showing current inventory levels for all products.
    -   A card showing a chronological log of all stock movements (initial stock, sales, restocks).
    -   Ability to export the stock report (inventory and history) as a CSV file.

### e. User Management (`/admin/users`)

-   Admin-only page.
-   Display all users in a data table with their username, role, and last login time.
-   Ability to add new users (as either Admin or Cashier) and delete existing users.

### f. Navigation & UI/UX

-   A collapsible sidebar for navigation between pages.
-   The sidebar should adapt for mobile screens.
-   A "Low Stock Alert" notification bell in the sidebar that shows products running low on stock when clicked.
-   Use toasts for user feedback (e.g., "Login successful," "Product added").
-   The application should be fully responsive and work on desktop and tablet screens.

## 4. Offline Functionality

-   Use IndexedDB to store all application data (products, users, sales, stock logs).
-   This ensures that the application remains functional even if the user goes offline. Transactions made offline should be stored locally.
-   The application should load its initial state from IndexedDB. Any changes (like a new sale or product restock) should be written to IndexedDB immediately, ensuring data persistence.
