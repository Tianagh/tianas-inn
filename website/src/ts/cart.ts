import type { CartItem, Product } from "./types.js";
import { getProducts } from "./products.js";

// 2. Retrieve saved cart data
let cartItems: CartItem[] = JSON.parse(
    localStorage.getItem("cart") || "[]"
);

// Load the latest product inventory
let products: Product[] = [];

// 3. Find HTML elements
const cartItemsContainer = document.querySelector<HTMLDivElement>(
    "#cart-items"
);

const cartTotal = document.querySelector<HTMLElement>(
    "#cart-total"
);

const cartCount = document.querySelector<HTMLElement>(
    "#cart-count"
);

// 4. Display the shopping cart
function displayCart(): void {

    if (!cartItemsContainer || !cartTotal || !cartCount) {
        console.error("Some cart HTML elements could not be found.");
        return;
    }

    cartItemsContainer.innerHTML = "";

    let totalPrice = 0;
    let totalQuantity = 0;

    // Check whether the cart is empty
    if (cartItems.length === 0) {
        cartItemsContainer.textContent = "Your cart is currently empty.";
        cartTotal.textContent = "GH₵0.00";
        cartCount.textContent = "0";
        return;
    }

    // Display each product
    cartItems.forEach(function (item) {

        const matchingProduct = products.find(
            product => product.id === item.productId
        );

        // Recover images for older cart entries
        item.image = item.image || matchingProduct?.image || "";

        totalPrice += item.price * item.quantity;
        totalQuantity += item.quantity;

        const productElement = document.createElement("div");
        productElement.classList.add("cart-item");

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.name;
        image.classList.add("cart-product-image");

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "GH₵" + item.price.toFixed(2);

        const quantity = document.createElement("p");
        quantity.textContent = "Quantity: " + item.quantity;

        // Increase quantity
        const increaseButton = document.createElement("button");
        increaseButton.textContent = "+";

        increaseButton.addEventListener("click", function () {

            // Find the matching product in the inventory
            const matchingProduct = products.find(function (product) {
                return product.id === item.productId ||
                    (!item.productId && product.name === item.name);
            });

            if (!matchingProduct) {
                alert("This product is no longer available.");
                return;
            }

            // Save the product ID for older cart entries
            item.productId = matchingProduct.id;

            // Check available stock
            if (item.quantity >= matchingProduct.stock) {
                alert("Sorry, you have reached the available stock limit.");
                return;
            }

            item.quantity++;

            localStorage.setItem("cart", JSON.stringify(cartItems));

            displayCart();
        });

        // Decrease quantity
        const decreaseButton = document.createElement("button");
        decreaseButton.textContent = "-";

        decreaseButton.addEventListener("click", function () {
            if (item.quantity > 1) {
                item.quantity--;

                localStorage.setItem("cart", JSON.stringify(cartItems));

                displayCart();
            }
        });

        // Remove product
        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";

        removeButton.addEventListener("click", function () {
            cartItems = cartItems.filter(function (cartItem) {
                return cartItem.name !== item.name;
            });

            localStorage.setItem("cart", JSON.stringify(cartItems));

            displayCart();
        });

        details.append(
            name,
            price,
            quantity,
            decreaseButton,
            increaseButton,
            removeButton
        );

        productElement.append(image, details);
        cartItemsContainer.appendChild(productElement);
    });

    // Update total price
    cartTotal.textContent = "GH₵" + totalPrice.toFixed(2);

    // Update navbar cart quantity
    cartCount.textContent = totalQuantity.toString();
}

// 5. Load inventory and display the cart
async function initializeCart(): Promise<void> {
    products = await getProducts();

    // Save recovered images into older cart entries
    cartItems = cartItems.map(item => {
        const product = products.find(
            product => product.id === item.productId
        );

        return {
            ...item,
            image: item.image || product?.image || ""
        };
    });

    localStorage.setItem("cart", JSON.stringify(cartItems));

    displayCart();
}

initializeCart();