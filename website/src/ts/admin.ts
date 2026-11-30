
import type { Product, Order } from "./types.js";

// ========================================
// 1. RETRIEVE SAVED STORE DATA
// ========================================

const products: Product[] = JSON.parse(
    localStorage.getItem("tianas_inn_products") || "[]"
);

const orders: Order[] = JSON.parse(
    localStorage.getItem("orders") || "[]"
);

// ========================================
// 2. FIND DASHBOARD ELEMENTS
// ========================================

const totalProductsElement = document.querySelector<HTMLElement>(
    "#dashboard-total-products"
);

const pendingProductsElement = document.querySelector<HTMLElement>(
    "#dashboard-pending-products"
);

const totalOrdersElement = document.querySelector<HTMLElement>(
    "#dashboard-total-orders"
);

const totalCustomersElement = document.querySelector<HTMLElement>(
    "#dashboard-total-customers"
);

const recentActivityContainer = document.querySelector<HTMLDivElement>(
    "#recent-activity"
);

// ========================================
// 3. COUNT UNIQUE CUSTOMERS
// ========================================

function countCustomers(): number {

    const customerIdentifiers = new Set<string>();

    orders.forEach(function (order) {

        const phone = order.customer.phone.trim();
        const email = order.customer.email.trim().toLowerCase();

        const identifier = phone
            ? "phone:" + phone
            : email
                ? "email:" + email
                : "order:" + order.reference;

        customerIdentifiers.add(identifier);
    });

    return customerIdentifiers.size;
}

// ========================================
// 4. UPDATE DASHBOARD STATISTICS
// ========================================

function updateDashboard(): void {

    const totalProducts = products.length;

    const pendingProducts = products.filter(function (product) {
        return product.status === "pending";
    }).length;

    const totalOrders = orders.length;

    const totalCustomers = countCustomers();

    if (totalProductsElement) {
        totalProductsElement.textContent =
            totalProducts.toString();
    }

    if (pendingProductsElement) {
        pendingProductsElement.textContent =
            pendingProducts.toString();
    }

    if (totalOrdersElement) {
        totalOrdersElement.textContent =
            totalOrders.toString();
    }

    if (totalCustomersElement) {
        totalCustomersElement.textContent =
            totalCustomers.toString();
    }
}

// ========================================
// 5. DISPLAY RECENT ORDER ACTIVITY
// ========================================

function displayRecentActivity(): void {

    if (!recentActivityContainer) {
        return;
    }

    recentActivityContainer.innerHTML = "";

    if (orders.length === 0) {
        recentActivityContainer.textContent =
            "No recent activity yet.";

        return;
    }

    // Sort orders from newest to oldest
    const recentOrders = [...orders].sort(function (a, b) {

        return new Date(b.orderDate).getTime() -
            new Date(a.orderDate).getTime();

    }).slice(0, 5);

    recentOrders.forEach(function (order) {

        const activityItem = document.createElement("article");

        activityItem.classList.add("admin-section");

        const heading = document.createElement("h3");

        heading.textContent = "Order received: " + order.reference;

        const customer = document.createElement("p");

        customer.textContent =
            "Customer: " + order.customer.name;

        const amount = document.createElement("p");

        amount.textContent =
            "Order Total: GH₵" + order.total.toFixed(2);

        const status = document.createElement("p");

        status.textContent =
            "Current Status: " + order.status;

        const date = document.createElement("p");

        date.textContent =
            "Order Date: " + order.orderDate;

        activityItem.append(
            heading,
            customer,
            amount,
            status,
            date
        );

        recentActivityContainer.appendChild(activityItem);
    });
}

// ========================================
// 6. LOAD DASHBOARD
// ========================================

updateDashboard();
displayRecentActivity();
