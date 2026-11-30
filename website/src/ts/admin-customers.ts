
import type { Order } from "./types.js";

// ========================================
// 1. CUSTOMER DATA STRUCTURE
// ========================================

interface CustomerRecord {
    name: string;
    phone: string;
    email: string;
    address: string;
    totalOrders: number;
    totalSpent: number;
}

// ========================================
// 2. RETRIEVE SAVED ORDERS
// ========================================

const orders: Order[] = JSON.parse(
    localStorage.getItem("orders") || "[]"
);

// ========================================
// 3. FIND HTML ELEMENTS
// ========================================

const customersContainer = document.querySelector<HTMLDivElement>(
    "#customers-container"
);

const totalCustomersElement = document.querySelector<HTMLElement>(
    "#total-customers"
);

const totalOrdersElement = document.querySelector<HTMLElement>(
    "#customer-total-orders"
);

const totalRevenueElement = document.querySelector<HTMLElement>(
    "#customer-total-revenue"
);

const customerSearch = document.querySelector<HTMLInputElement>(
    "#customer-search"
);

// ========================================
// 4. ORGANISE ORDERS INTO CUSTOMERS
// ========================================

function getCustomers(): CustomerRecord[] {

    const customers = new Map<string, CustomerRecord>();

    orders.forEach(function (order) {

        const phone = order.customer.phone.trim();
        const email = order.customer.email.trim().toLowerCase();

        // Use phone as the main identifier.
        // Use email if phone is unavailable.
        const customerKey = phone
            ? "phone:" + phone
            : "email:" + email;

        const existingCustomer = customers.get(customerKey);

        // Cancelled orders are not included in customer spending.
        const orderAmount =
            order.status === "cancelled" ? 0 : order.total;

        if (existingCustomer) {

            existingCustomer.totalOrders++;

            existingCustomer.totalSpent += orderAmount;

        } else {

            customers.set(customerKey, {

                name: order.customer.name,
                phone: phone,
                email: order.customer.email,
                address: order.customer.address,

                totalOrders: 1,
                totalSpent: orderAmount

            });
        }
    });

    return Array.from(customers.values());
}

// ========================================
// 5. UPDATE CUSTOMER STATISTICS
// ========================================

function updateCustomerStats(): void {

    const customers = getCustomers();

    const totalRevenue = orders.reduce(function (sum, order) {

        if (order.status === "cancelled") {
            return sum;
        }

        return sum + order.total;

    }, 0);

    if (totalCustomersElement) {
        totalCustomersElement.textContent =
            customers.length.toString();
    }

    if (totalOrdersElement) {
        totalOrdersElement.textContent =
            orders.length.toString();
    }

    if (totalRevenueElement) {
        totalRevenueElement.textContent =
            "GH₵" + totalRevenue.toFixed(2);
    }
}

// ========================================
// 6. DISPLAY CUSTOMERS
// ========================================

function displayCustomers(): void {

    if (!customersContainer) {
        console.error("Customers container could not be found.");
        return;
    }

    customersContainer.innerHTML = "";

    const customers = getCustomers();

    // Get search text
    const searchText =
        customerSearch?.value.toLowerCase().trim() || "";

    // Filter customers
    const filteredCustomers = customers.filter(function (customer) {

        return (
            customer.name.toLowerCase().includes(searchText) ||
            customer.phone.toLowerCase().includes(searchText) ||
            customer.email.toLowerCase().includes(searchText)
        );
    });

    if (filteredCustomers.length === 0) {

        customersContainer.textContent =
            customers.length === 0
                ? "No customers found yet."
                : "No customers match your search.";

        return;
    }

    // Display each customer
    filteredCustomers.forEach(function (customer) {

        const customerCard = document.createElement("article");

        customerCard.classList.add("admin-section");

        const name = document.createElement("h3");
        name.textContent = customer.name;

        const phone = document.createElement("p");
        phone.textContent =
            "Phone: " + (customer.phone || "Not provided");

        const email = document.createElement("p");
        email.textContent =
            "Email: " + (customer.email || "Not provided");

        const address = document.createElement("p");
        address.textContent =
            "Delivery Address: " + (customer.address || "Not provided");

        const orderCount = document.createElement("p");
        orderCount.textContent =
            "Total Orders: " + customer.totalOrders;

        const spending = document.createElement("h4");
        spending.textContent =
            "Total Spent: GH₵" + customer.totalSpent.toFixed(2);

        customerCard.append(
            name,
            phone,
            email,
            address,
            orderCount,
            spending
        );

        customersContainer.appendChild(customerCard);
    });
}

// ========================================
// 7. CONNECT CUSTOMER SEARCH
// ========================================

if (customerSearch) {

    customerSearch.addEventListener("input", function () {
        displayCustomers();
    });
}

// ========================================
// 8. LOAD CUSTOMER PAGE
// ========================================

updateCustomerStats();
displayCustomers();
