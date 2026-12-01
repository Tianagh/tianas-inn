
import type { CartItem, Product } from "./types.js";
import { getProducts } from "./products.js";

const productGrid = document.querySelector<HTMLDivElement>(
    "#product-grid"
);

const cartCount = document.querySelector<HTMLElement>(
    "#cart-count"
);

const categoryFilter = document.querySelector<HTMLSelectElement>(
    "#category-filter"
);

const shopSearch = document.querySelector<HTMLInputElement>(
    "#shop-search"
);

let cartItems: CartItem[] = JSON.parse(
    localStorage.getItem("cart") || "[]"
);

let allProducts: Product[] = [];

function updateCartCount(): void {
    const totalQuantity = cartItems.reduce(function (total, item) {
        return total + item.quantity;
    }, 0);

    if (cartCount) {
        cartCount.textContent = totalQuantity.toString();
    }
}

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

function displayProducts(products: Product[]): void {
    if (!productGrid) return;

    productGrid.innerHTML = "";

    if (products.length === 0) {
        productGrid.textContent = "No products found.";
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

        productCard.append(productImage, productInfo);

        productGrid.appendChild(productCard);
    });
}

function filterProducts(): void {
    const selectedCategory = categoryFilter?.value || "all";
    const searchText = shopSearch?.value.toLowerCase().trim() || "";

    const filteredProducts = allProducts.filter(function (product) {
        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    displayProducts(filteredProducts);
}

function loadCategories(): void {
    if (!categoryFilter) return;

    const categories = Array.from(
        new Set(allProducts.map(function (product) {
            return product.category;
        }))
    );

    categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

async function initializeShop(): Promise<void> {
    const products = await getProducts();

    allProducts = products.filter(function (product) {
        return product.status === "approved";
    });

    loadCategories();
    filterProducts();
    updateCartCount();
}

categoryFilter?.addEventListener("change", filterProducts);

shopSearch?.addEventListener("input", filterProducts);

initializeShop();
