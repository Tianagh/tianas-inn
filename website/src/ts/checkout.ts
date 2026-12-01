
import type { CartItem, Customer, Order } from "./types.js";
import { getProducts, saveProducts } from "./products.js";

// ========================================
// 1. RETRIEVE SAVED CART DATA
// ========================================

let cartItems: CartItem[] = JSON.parse(
    localStorage.getItem("cart") || "[]"
);

// ========================================
// 2. CHECK WHETHER THE CART IS EMPTY
// ========================================

if (cartItems.length === 0) {
    alert("Your shopping cart is empty. Please add products before checkout.");
    window.location.href = "cart.html";
}

// ========================================
// 3. FIND HTML ELEMENTS
// ========================================

const checkoutItems = document.querySelector<HTMLDivElement>(
    "#checkout-items"
);

const checkoutTotal = document.querySelector<HTMLElement>(
    "#checkout-total"
);

// ========================================
// 4. DISPLAY THE ORDER SUMMARY
// ========================================

function displayOrderSummary(): void {

    if (!checkoutItems || !checkoutTotal) {
        console.error("Checkout elements could not be found.");
        return;
    }

    checkoutItems.innerHTML = "";

    let totalPrice = 0;

    if (cartItems.length === 0) {
        checkoutItems.textContent = "Your shopping cart is empty.";
        checkoutTotal.textContent = "GH₵0.00";
        return;
    }

    cartItems.forEach(function (item) {

        const productElement = document.createElement("div");
        productElement.classList.add("checkout-product");

        const productDetails = document.createElement("div");

        const productName = document.createElement("h4");
        productName.textContent = item.name;

        const productQuantity = document.createElement("p");
        productQuantity.textContent = "Quantity: " + item.quantity;

        const productPrice = document.createElement("p");
        productPrice.textContent =
            "GH₵" + (item.price * item.quantity).toFixed(2);

        productDetails.append(productName, productQuantity);
        productElement.append(productDetails, productPrice);

        checkoutItems.appendChild(productElement);

        totalPrice += item.price * item.quantity;
    });

    checkoutTotal.textContent = "GH₵" + totalPrice.toFixed(2);
}

// Display the order summary
displayOrderSummary();

// ========================================
// 5. FIND THE CHECKOUT FORM
// ========================================

const checkoutForm = document.querySelector<HTMLFormElement>(
    "#checkout-form"
);

// ========================================
// 6. HANDLE CHECKOUT FORM SUBMISSION
// ========================================

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        // ------------------------------------
        // COLLECT CUSTOMER INFORMATION
        // ------------------------------------

        const customerName = document.querySelector<HTMLInputElement>(
            "#customer-name"
        )?.value.trim() || "";

        const customerPhone = document.querySelector<HTMLInputElement>(
            "#customer-phone"
        )?.value.trim() || "";

        const customerEmail = document.querySelector<HTMLInputElement>(
            "#customer-email"
        )?.value.trim() || "";

        const deliveryAddress = document.querySelector<HTMLTextAreaElement>(
            "#delivery-address"
        )?.value.trim() || "";

        // ------------------------------------
        // VALIDATE CUSTOMER INFORMATION
        // ------------------------------------

        if (!customerName || !customerPhone || !deliveryAddress) {
            alert("Please complete all required fields.");
            return;
        }

        // ------------------------------------
        // CHECK THE LATEST PRODUCT INVENTORY
        // ------------------------------------

        const products = await getProducts();

        // Validate every item before deducting any stock
        for (const item of cartItems) {

            const matchingProduct = products.find(function (product) {
                return product.id === item.productId ||
                    (!item.productId && product.name === item.name);
            });

            if (!matchingProduct) {
                alert(item.name + " is no longer available.");
                return;
            }

            // Check that the requested quantity is valid
            if (
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                alert("Invalid quantity for " + item.name + ".");
                return;
            }

            // Update older cart items with their product IDs
            item.productId = matchingProduct.id;

            // Check available stock
            if (item.quantity > matchingProduct.stock) {
                alert(
                    "Sorry! Only " +
                    matchingProduct.stock +
                    " units of " +
                    item.name +
                    " are currently available."
                );

                return;
            }
        }

        // ------------------------------------
        // DEDUCT PURCHASED QUANTITIES
        // ------------------------------------

        for (const item of cartItems) {

            const matchingProduct = products.find(function (product) {
                return product.id === item.productId;
            });

            if (matchingProduct) {
                matchingProduct.stock -= item.quantity;
            }
        }

        // Save the updated inventory
        await saveProducts(products);

        // ------------------------------------
        // PREPARE CUSTOMER INFORMATION
        // ------------------------------------

        const customer: Customer = {
            name: customerName,
            phone: customerPhone,
            email: customerEmail,
            address: deliveryAddress
        };

        // ------------------------------------
        // PREPARE THE ORDER
        // ------------------------------------

        const order: Order = {
            reference: "TI-" + Date.now(),

            customer: customer,

            products: cartItems,

            total: cartItems.reduce(function (sum, item) {
                return sum + (item.price * item.quantity);
            }, 0),

            orderDate: new Date().toLocaleString(),

            status: "pending"
        };

        // ------------------------------------
        // SAVE THE ORDER TO ORDER HISTORY
        // ------------------------------------

        const savedOrders: Order[] = JSON.parse(
            localStorage.getItem("orders") || "[]"
        );

        savedOrders.push(order);

        localStorage.setItem(
            "orders",
            JSON.stringify(savedOrders)
        );

        // ------------------------------------
        // SAVE THE LATEST CONFIRMED ORDER
        // ------------------------------------

        localStorage.setItem(
            "confirmedOrder",
            JSON.stringify(order)
        );

        // ------------------------------------
        // CLEAR THE SHOPPING CART
        // ------------------------------------

        localStorage.removeItem("cart");

        console.log("Customer Order:", order);

        // ------------------------------------
        // REDIRECT TO CONFIRMATION PAGE
        // ------------------------------------

        window.location.href = "confirmation.html";
    });
}
