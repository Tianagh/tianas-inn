const STORAGE_KEY = "tianas_inn_products";
const API_URL = "/api/store-products";
function normalizeProducts(products) {
    return products.map(product => ({
        ...product,
        stock: typeof product.stock === "number" &&
            Number.isFinite(product.stock) &&
            product.stock >= 0
            ? product.stock
            : 0
    }));
}
export async function getProducts() {
    const response = await fetch(API_URL);
    if (!response.ok) {
        throw new Error("Could not load inventory from the server.");
    }
    const result = await response.json();
    if (result.initialized) {
        return normalizeProducts(result.products);
    }
    // One-time migration from the old browser storage.
    const oldProducts = localStorage.getItem(STORAGE_KEY);
    let products;
    if (oldProducts) {
        products = normalizeProducts(JSON.parse(oldProducts));
    }
    else {
        const seedResponse = await fetch("./products.json");
        if (!seedResponse.ok) {
            throw new Error("Could not load the starter products.");
        }
        products = normalizeProducts(await seedResponse.json());
    }
    await saveProducts(products);
    return products;
}
export async function saveProducts(products) {
    const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ products: normalizeProducts(products) })
    });
    if (!response.ok) {
        throw new Error("Could not save inventory to the server.");
    }
    // Keep a browser copy as a temporary fallback.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}
