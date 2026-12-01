
import type { CartItem, Product } from "./types.js";
import { getProducts } from "./products.js";

// 1. Find the product and cart elements
const productGrid = document.querySelector<HTMLDivElement>(
    "#product-grid"
);

const cartCount = document.querySelector<HTMLElement>(
    "#cart-count"
);

// 2. Check which page is currently open
const isNewArrivalsPage = window.location.pathname.endsWith(
    "new-arrivals.html"
);

// 3. Retrieve existing cart data
let cartItems: CartItem[] = JSON.parse(
    localStorage.getItem("cart") || "[]"
);

// 4. Update the cart quantity
function updateCartCount(): void {
    const totalQuantity = cartItems.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);

    if (cartCount) {
        cartCount.textContent = totalQuantity.toString();
    }
}

// 5. Add a product to the shopping cart
function addToCart(product: Product): void {

    if (product.stock <= 0) {
        alert("Sorry, this product is out of stock.");
        return;
    }

    const existingProduct = cartItems.find(function (item) {
        return item.productId === product.id;
    });

    if (existingProduct) {

        if (existingProduct.quantity >= product.stock) {
            alert("Sorry, you cannot add more than the available stock.");
            return;
        }

        existingProduct.quantity++;

    } else {

        cartItems.push({
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            image: product.image
        });
    }

    localStorage.setItem("cart", JSON.stringify(cartItems));

    updateCartCount();

    alert(product.name + " added to your cart!");
}

// 6. Display products
function displayProducts(products: Product[]): void {

    if (!productGrid) {
        console.error("Product grid could not be found.");
        return;
    }

    productGrid.innerHTML = "";

    if (products.length === 0) {
        productGrid.innerHTML = isNewArrivalsPage
            ? "<p>No new arrivals available at the moment.</p>"
            : "<p>No featured products available at the moment.</p>";

        return;
    }

    products.forEach(function (product) {

        const productCard = document.createElement("article");
        productCard.classList.add("product-card");

        const productImage = document.createElement("div");
        productImage.classList.add("product-image");

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;

        const productInfo = document.createElement("div");
        productInfo.classList.add("product-info");

        const category = document.createElement("p");
        category.classList.add("product-category");
        category.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.classList.add("product-price");
        price.textContent = "GH₵" + product.price.toFixed(2);

        const addButton = document.createElement("button");
        addButton.classList.add("add-to-cart");

        if (product.stock <= 0) {
            addButton.textContent = "OUT OF STOCK";
            addButton.disabled = true;
            addButton.classList.add("out-of-stock");
        } else {
            addButton.textContent = "ADD TO CART";

            addButton.addEventListener("click", function () {
                addToCart(product);
            });
        }

        productImage.appendChild(image);

        productInfo.append(
            category,
            name,
            price,
            addButton
        );

        productCard.append(
            productImage,
            productInfo
        );

        productGrid.appendChild(productCard);
    });
}

// 7. Load products when the page opens
async function initializeStore(): Promise<void> {

    const products = await getProducts();

    if (isNewArrivalsPage) {

        // Show only new and approved products
        displayProducts(
            products.filter(function (product) {
                return product.isNew === true &&
                    product.status === "approved";
            })
        );

    } else {

        // Show only featured and approved products
        displayProducts(
            products.filter(function (product) {
                return product.featured &&
                    product.status === "approved";
            })
        );
    }

    updateCartCount();
}

initializeStore();
