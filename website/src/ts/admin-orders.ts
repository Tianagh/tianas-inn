
import type { Order } from "./types.js";

// ========================================
// 1. RETRIEVE SAVED ORDERS
// ========================================

let orders: Order[] = JSON.parse(
    localStorage.getItem("orders") || "[]"
);

// Import the previous confirmed order if necessary
const previousOrder = localStorage.getItem("confirmedOrder");

if (orders.length === 0 && previousOrder) {

    const oldOrder = JSON.parse(previousOrder) as Order;

    oldOrder.status = oldOrder.status || "pending";

    orders.push(oldOrder);

    localStorage.setItem("orders", JSON.stringify(orders));
}

// Give older orders a default status
orders.forEach(function (order) {
    if (!order.status) {
        order.status = "pending";
    }
});

// ========================================
// 2. FIND HTML ELEMENTS
// ========================================

const ordersContainer = document.querySelector<HTMLDivElement>(
    "#orders-container"
);

const totalOrders = document.querySelector<HTMLElement>(
    "#total-orders"
);

const pendingOrders = document.querySelector<HTMLElement>(
    "#pending-orders"
);

const processingOrders = document.querySelector<HTMLElement>(
    "#processing-orders"
);

const deliveredOrders = document.querySelector<HTMLElement>(
    "#delivered-orders"
);

const orderStatusFilter = document.querySelector<HTMLSelectElement>(
    "#order-status-filter"
);

const orderSearch = document.querySelector<HTMLInputElement>(
    "#order-search"
);

// ========================================
// 3. UPDATE ORDER STATISTICS
// ========================================

function updateOrderStats(): void {

    if (
        !totalOrders ||
        !pendingOrders ||
        !processingOrders ||
        !deliveredOrders
    ) {
        return;
    }

    totalOrders.textContent = orders.length.toString();

    pendingOrders.textContent = orders.filter(function (order) {
        return order.status === "pending";
    }).length.toString();

    processingOrders.textContent = orders.filter(function (order) {
        return order.status === "processing";
    }).length.toString();

    deliveredOrders.textContent = orders.filter(function (order) {
        return order.status === "delivered";
    }).length.toString();
}

// ========================================
// 4. DISPLAY ORDERS
// ========================================

function displayOrders(): void {

    if (!ordersContainer) {
        console.error("Orders container could not be found.");
        return;
    }

    ordersContainer.innerHTML = "";

    if (orders.length === 0) {
        ordersContainer.textContent = "No orders have been placed yet.";
        updateOrderStats();
        return;
    }

    // Get selected status and search text
    const selectedStatus = orderStatusFilter?.value || "all";

    const searchText = orderSearch?.value.toLowerCase().trim() || "";

    // Filter orders by status and customer name or reference
    const filteredOrders = orders.filter(function (order) {

        const matchesStatus =
            selectedStatus === "all" ||
            order.status === selectedStatus;

        const matchesSearch =
            order.reference.toLowerCase().includes(searchText) ||
            order.customer.name.toLowerCase().includes(searchText);

        return matchesStatus && matchesSearch;
    });

    if (filteredOrders.length === 0) {
        ordersContainer.textContent = "No orders found matching your search.";
        updateOrderStats();
        return;
    }

    // Display each matching order
    filteredOrders.forEach(function (order) {

        const orderCard = document.createElement("article");
        orderCard.classList.add("admin-section");

        // Order reference
        const reference = document.createElement("h3");
        reference.textContent = "Order: " + order.reference;

        // Customer information
        const customerName = document.createElement("p");
        customerName.textContent = "Customer: " + order.customer.name;

        const customerPhone = document.createElement("p");
        customerPhone.textContent = "Phone: " + order.customer.phone;

        const customerEmail = document.createElement("p");
        customerEmail.textContent =
            "Email: " + (order.customer.email || "Not provided");

        const customerAddress = document.createElement("p");
        customerAddress.textContent =
            "Delivery Address: " + order.customer.address;

        // Order date
        const orderDate = document.createElement("p");
        orderDate.textContent = "Order Date: " + order.orderDate;

        // Products purchased
        const productsHeading = document.createElement("h4");
        productsHeading.textContent = "Products Purchased";

        const productsList = document.createElement("ul");

        order.products.forEach(function (product) {

            const productItem = document.createElement("li");

            productItem.textContent =
                product.name +
                " × " +
                product.quantity +
                " — GH₵" +
                (product.price * product.quantity).toFixed(2);

            productsList.appendChild(productItem);
        });

        // Order total
        const orderTotal = document.createElement("h4");

        orderTotal.textContent =
            "Total: GH₵" + order.total.toFixed(2);

        // Order status dropdown
        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Order Status: ";

        const statusSelect = document.createElement("select");

        const statuses: Order["status"][] = [
            "pending",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ];

        statuses.forEach(function (status) {

            const option = document.createElement("option");

            option.value = status;

            option.textContent =
                status.charAt(0).toUpperCase() + status.slice(1);

            statusSelect.appendChild(option);
        });

        statusSelect.value = order.status;

        // Save status changes
        statusSelect.addEventListener("change", function () {

            order.status = statusSelect.value as Order["status"];

            localStorage.setItem(
                "orders",
                JSON.stringify(orders)
            );

            updateOrderStats();

            alert("Order status updated successfully!");

            // Refresh the display in case the order no longer
            // matches the selected status filter
            displayOrders();
        });

        statusLabel.appendChild(statusSelect);

        // Add order information to the card
        orderCard.append(
            reference,
            customerName,
            customerPhone,
            customerEmail,
            customerAddress,
            orderDate,
            productsHeading,
            productsList,
            orderTotal,
            statusLabel
        );

        ordersContainer.appendChild(orderCard);
    });

    updateOrderStats();
}

// ========================================
// 5. CONNECT THE FILTER AND SEARCH
// ========================================

if (orderStatusFilter) {

    orderStatusFilter.addEventListener("change", function () {
        displayOrders();
    });
}

if (orderSearch) {

    orderSearch.addEventListener("input", function () {
        displayOrders();
    });
}

// ========================================
// 6. LOAD THE ORDERS PAGE
// ========================================

displayOrders();
