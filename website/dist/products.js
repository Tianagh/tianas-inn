const STORAGE_KEY = "tianas_inn_products";
// Load products from browser storage
export async function getProducts() {
    try {
        const savedProducts = localStorage.getItem(STORAGE_KEY);
        if (savedProducts) {
            const products = JSON.parse(savedProducts);
            const updatedProducts = products.map(product => ({
                ...product,
                stock: typeof product.stock === "number" &&
                    Number.isFinite(product.stock) &&
                    product.stock >= 0
                    ? product.stock
                    : 0
            }));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts));
            return updatedProducts;
        }
        // Load the original products for the first time
        const response = await fetch("./products.json");
        if (!response.ok) {
            throw new Error("Could not load products.");
        }
        const products = await response.json();
        // Save the original products in browser storage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
        return products;
    }
    catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}
// Save products to browser storage
export function saveProducts(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}
