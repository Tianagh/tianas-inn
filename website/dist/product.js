export async function getProducts() {
    try {
        const response = await fetch("./products.json");
        if (!response.ok) {
            throw new Error("Could not load products.");
        }
        const products = await response.json();
        return products.filter(function (product) {
            return product.status === "approved";
        });
    }
    catch (error) {
        console.error("Error loading products:", error);
        return [];
    }
}
