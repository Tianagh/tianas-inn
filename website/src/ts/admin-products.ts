
import type { Product } from "./types.js";
import { getProducts, saveProducts } from "./products.js";

// ========================================
// 1. FIND HTML ELEMENTS
// ========================================

const productForm = document.querySelector<HTMLFormElement>(
    "#add-product-form"
);

const productList = document.querySelector<HTMLDivElement>(
    "#product-list"
);

const statusFilter = document.querySelector<HTMLSelectElement>(
    "#product-status-filter"
);

const productSearch = document.querySelector<HTMLInputElement>(
    "#product-search"
);

const categoryForm = document.querySelector<HTMLFormElement>(
    "#add-category-form"
);

const categoryNameInput = document.querySelector<HTMLInputElement>(
    "#category-name"
);

const categoryList = document.querySelector<HTMLDivElement>(
    "#category-list"
);

const productCategorySelect = document.querySelector<HTMLSelectElement>(
    "#product-category"
);

const formModeMessage = document.querySelector<HTMLParagraphElement>(
    "#form-mode-message"
);

const nameInput = document.querySelector<HTMLInputElement>(
    "#product-name"
);

const categoryInput = document.querySelector<HTMLSelectElement>(
    "#product-category"
);

const priceInput = document.querySelector<HTMLInputElement>(
    "#product-price"
);

const stockInput = document.querySelector<HTMLInputElement>(
    "#product-stock"
);

const imageInput = document.querySelector<HTMLInputElement>(
    "#product-image"
);
const imageFileInput = document.querySelector<HTMLInputElement>(
    "#product-image-file"
);

const featuredInput = document.querySelector<HTMLInputElement>(
    "#product-featured"
);

const newArrivalInput = document.querySelector<HTMLInputElement>(
    "#product-is-new"
);

const submitButton = productForm?.querySelector<HTMLButtonElement>(
    ".admin-submit-button"
);

const formHeading = productForm?.parentElement?.querySelector<HTMLHeadingElement>(
    "h2"
);

// Store the ID of the product currently being edited
let editingProductId: number | null = null;

// Category storage
const CATEGORY_STORAGE_KEY = "tianas_inn_categories";

const DEFAULT_CATEGORIES = [
    "SHIRTS",
    "T-SHIRTS",
    "TROUSERS",
    "SHOES"
];

// ========================================
// 2. CATEGORY MANAGEMENT
// ========================================

function getCategories(): string[] {
    const savedCategories = localStorage.getItem(CATEGORY_STORAGE_KEY);

    if (savedCategories) {
        return JSON.parse(savedCategories) as string[];
    }

    localStorage.setItem(
        CATEGORY_STORAGE_KEY,
        JSON.stringify(DEFAULT_CATEGORIES)
    );

    return DEFAULT_CATEGORIES;
}

function saveCategories(categories: string[]): void {
    localStorage.setItem(
        CATEGORY_STORAGE_KEY,
        JSON.stringify(categories)
    );
}

function formatCategoryName(category: string): string {
    return category
        .toLowerCase()
        .replace(/\b\w/g, letter => letter.toUpperCase());
}

function updateCategoryDropdown(): void {
    if (!productCategorySelect) return;

    const categories = getCategories();

    productCategorySelect.innerHTML =
        '<option value="">Select a category</option>';

    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = formatCategoryName(category);

        productCategorySelect.appendChild(option);
    });
}

function displayCategories(): void {
    if (!categoryList) return;

    const categories = getCategories();

    categoryList.innerHTML = "";

    categories.forEach(category => {
        const categoryItem = document.createElement("div");

        categoryItem.className = "admin-category-item";

        categoryItem.innerHTML = `
            <span>${formatCategoryName(category)}</span>

            <button
                type="button"
                data-category="${category}"
                data-action="edit-category"
            >
                EDIT
            </button>

            <button
                type="button"
                data-category="${category}"
                data-action="delete-category"
            >
                DELETE
            </button>
        `;

        categoryList.appendChild(categoryItem);
    });
}

// ========================================
// 3. CREATE CANCEL EDIT BUTTON
// ========================================

const cancelEditButton = document.createElement("button");

cancelEditButton.type = "button";
cancelEditButton.textContent = "CANCEL EDITING";
cancelEditButton.classList.add("admin-cancel-button");
cancelEditButton.hidden = true;

productForm?.appendChild(cancelEditButton);

// ========================================
// 4. RESET THE PRODUCT FORM
// ========================================

function resetProductForm(): void {
    productForm?.reset();

    editingProductId = null;

    if (formHeading) {
        formHeading.textContent = "Add New Product";
    }

    if (formModeMessage) {
        formModeMessage.textContent =
            "Enter the details of the product you want to add.";
    }

    if (submitButton) {
        submitButton.textContent = "ADD PRODUCT";
    }

    cancelEditButton.hidden = true;
}

// ========================================
// 5. UPDATE PRODUCT STATISTICS
// ========================================

function updateProductStats(products: Product[]): void {
    const totalElement = document.querySelector<HTMLElement>(
        "#total-products"
    );

    const approvedElement = document.querySelector<HTMLElement>(
        "#approved-products"
    );

    const pendingElement = document.querySelector<HTMLElement>(
        "#pending-products"
    );

    const rejectedElement = document.querySelector<HTMLElement>(
        "#rejected-products"
    );

    if (totalElement) {
        totalElement.textContent = products.length.toString();
    }

    if (approvedElement) {
        approvedElement.textContent = products.filter(
            product => product.status === "approved"
        ).length.toString();
    }

    if (pendingElement) {
        pendingElement.textContent = products.filter(
            product => product.status === "pending"
        ).length.toString();
    }

    if (rejectedElement) {
        rejectedElement.textContent = products.filter(
            product => product.status === "rejected"
        ).length.toString();
    }
}

// ========================================
// 6. UPDATE INVENTORY STATISTICS
// ========================================

function updateInventoryStats(products: Product[]): void {
    const totalStockElement = document.querySelector<HTMLElement>(
        "#total-stock-units"
    );

    const lowStockElement = document.querySelector<HTMLElement>(
        "#low-stock-products"
    );

    const outOfStockElement = document.querySelector<HTMLElement>(
        "#out-of-stock-products"
    );

    const totalStock = products.reduce(
        (total, product) => total + product.stock,
        0
    );

    const lowStockCount = products.filter(
        product => product.stock > 0 && product.stock <= 5
    ).length;

    const outOfStockCount = products.filter(
        product => product.stock === 0
    ).length;

    if (totalStockElement) {
        totalStockElement.textContent = totalStock.toString();
    }

    if (lowStockElement) {
        lowStockElement.textContent = lowStockCount.toString();
    }

    if (outOfStockElement) {
        outOfStockElement.textContent = outOfStockCount.toString();
    }
}

// ========================================
// 7. FILTER PRODUCTS
// ========================================

function filterProducts(products: Product[]): Product[] {
    const selectedStatus = statusFilter?.value || "all";

    if (selectedStatus === "all") {
        return products;
    }

    return products.filter(function (product) {
        return product.status === selectedStatus;
    });
}

// ========================================
// 8. SEARCH PRODUCTS
// ========================================

function searchProducts(products: Product[]): Product[] {
    const searchTerm = productSearch?.value.trim().toLowerCase() || "";

    if (!searchTerm) {
        return products;
    }

    return products.filter(product =>
        product.name.toLowerCase().includes(searchTerm)
    );
}

// ========================================
// 9. DISPLAY PRODUCTS
// ========================================

function displayProducts(products: Product[]): void {
    if (!productList) return;

    productList.innerHTML = "";

    if (products.length === 0) {
        productList.textContent = "No products have been added yet.";
        return;
    }

    products.forEach(function (product) {
        const card = document.createElement("div");
        card.classList.add("admin-product-card");

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.width = 100;

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("p");
        price.textContent = "GH₵" + product.price.toFixed(2);
        price.classList.add("admin-product-price");

        const stock = document.createElement("p");
        stock.classList.add("admin-product-stock");

        if (product.stock === 0) {
            stock.textContent = "Out of Stock";
            stock.classList.add("out-of-stock");
        } else if (product.stock <= 5) {
            stock.textContent = "Low Stock: " + product.stock + " units";
            stock.classList.add("low-stock");
        } else {
            stock.textContent = "In Stock: " + product.stock + " units";
            stock.classList.add("in-stock");
        }

        const status = document.createElement("p");
        status.textContent = "Status: " + product.status;
        status.classList.add("product-status", product.status);

        // Show whether the product is a new arrival
        const newArrivalStatus = document.createElement("p");
        newArrivalStatus.textContent = product.isNew
            ? "New Arrival: Yes"
            : "New Arrival: No";

        details.append(
            name,
            category,
            price,
            stock,
            status,
            newArrivalStatus
        );

        card.append(image, details);

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = product.id.toString();

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = product.id.toString();

        card.append(editButton, deleteButton);

        if (product.status === "pending") {
            const approveButton = document.createElement("button");

            approveButton.textContent = "Approve";
            approveButton.dataset.action = "approve";
            approveButton.dataset.id = product.id.toString();

            const rejectButton = document.createElement("button");

            rejectButton.textContent = "Reject";
            rejectButton.dataset.action = "reject";
            rejectButton.dataset.id = product.id.toString();

            card.append(approveButton, rejectButton);
        }

        productList.appendChild(card);
    });
}

// ========================================
// 10. LOAD PRODUCTS
// ========================================

async function loadProducts(): Promise<void> {
    const products = await getProducts();

    const filteredProducts = filterProducts(products);
    const searchedProducts = searchProducts(filteredProducts);

    displayProducts(searchedProducts);
    updateProductStats(products);
    updateInventoryStats(products);
}

// ========================================
// 11. START EDITING A PRODUCT
// ========================================

function startEditingProduct(product: Product): void {
    if (
        !nameInput ||
        !categoryInput ||
        !priceInput ||
        !stockInput ||
        !imageInput ||
        !imageFileInput ||
        !featuredInput ||
        !newArrivalInput
    ) {
        alert("Could not find all product form fields.");
        return;
    }

    editingProductId = product.id;

    nameInput.value = product.name;
    categoryInput.value = product.category;
    priceInput.value = product.price.toString();
    stockInput.value = product.stock.toString();
    imageInput.value = product.image;
    featuredInput.checked = product.featured;

    // Load the saved New Arrival setting
    newArrivalInput.checked = product.isNew ?? false;

    if (formHeading) {
        formHeading.textContent = "Edit Product";
    }

    if (formModeMessage) {
        formModeMessage.textContent =
            "Update the details of this product.";
    }

    if (submitButton) {
        submitButton.textContent = "SAVE CHANGES";
    }

    cancelEditButton.hidden = false;

    productForm?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// ========================================
// 12. HANDLE PRODUCT FORM SUBMISSION
// ========================================

productForm?.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (
        !nameInput ||
        !categoryInput ||
        !priceInput ||
        !stockInput ||
        !imageInput ||
        !featuredInput ||
        !newArrivalInput
    ) {
        alert("Could not find all product form fields.");
        return;
    }

    const name = nameInput.value.trim();
    const price = Number(priceInput.value);
    const stock = Number(stockInput.value);
    let image = imageInput.value.trim();
    const imageFile = imageFileInput?.files?.[0];

    if (
        !name ||
        !categoryInput.value ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isInteger(stock) ||
        stock < 0
    ) {
        alert(
            "Please enter valid product details and a whole-number stock quantity of zero or more."
        );
        return;
    }

    if (imageFile) {
        try {
            const formData = new FormData();
            formData.append("image", imageFile);

            const response = await fetch("/api/upload-image", {
                method: "POST",
                body: formData
            });

            const result: {
                success: boolean;
                image?: string;
                message?: string;
            } = await response.json();

            if (!response.ok || !result.success || !result.image) {
                alert(result.message || "Image upload failed.");
                return;
            }

            image = result.image;
        } catch {
            alert("Could not upload the image. Please check your connection and try again.");
            return;
        }
    }

    if (!image) {
        alert("Please enter an image URL or choose an image file.");
        return;
    }

    const products = await getProducts();

    // CHECK WHETHER WE ARE EDITING OR ADDING

    if (editingProductId !== null) {
        const existingProduct = products.find(
            product => product.id === editingProductId
        );

        if (!existingProduct) {
            alert("Product could not be found.");
            resetProductForm();
            return;
        }

        existingProduct.name = name;
        existingProduct.category = categoryInput.value;
        existingProduct.price = price;
        existingProduct.stock = stock;
        existingProduct.image = image;
        existingProduct.featured = featuredInput.checked;

        // Save the New Arrival setting when editing
        existingProduct.isNew = newArrivalInput.checked;

        await saveProducts(products);

        await loadProducts();

        alert("Product updated successfully!");

        resetProductForm();

    } else {
        const newId = products.length > 0
            ? Math.max(...products.map(product => product.id)) + 1
            : 1;

        const newProduct: Product = {
            id: newId,
            name: name,
            category: categoryInput.value,
            price: price,
            stock: stock,
            image: image,
            featured: featuredInput.checked,

            // Save the New Arrival setting for new products
            isNew: newArrivalInput.checked,

            status: "pending"
        };

        products.push(newProduct);

        await saveProducts(products);

        await loadProducts();

        alert("Product added successfully! It is awaiting approval.");

        resetProductForm();
    }
});

// ========================================
// 13. HANDLE EDIT, DELETE, APPROVAL
// AND REJECTION
// ========================================

productList?.addEventListener("click", async function (event) {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>("button");

    if (!button || !productList.contains(button)) return;

    const action = button.dataset.action;
    const productId = Number(button.dataset.id);

    if (
        !["edit", "delete", "approve", "reject"].includes(action || "") ||
        !Number.isInteger(productId)
    ) {
        return;
    }

    const products = await getProducts();

    const product = products.find(
        item => item.id === productId
    );

    if (!product) return;

    if (action === "edit") {
        startEditingProduct(product);
        return;
    }

    if (action === "delete") {
        const confirmed = window.confirm(
            'Are you sure you want to delete "' +
            product.name +
            '"? This action cannot be undone.'
        );

        if (!confirmed) return;

        const updatedProducts = products.filter(
            item => item.id !== productId
        );

        await saveProducts(updatedProducts);

        if (editingProductId === productId) {
            resetProductForm();
        }

        await loadProducts();

        alert("Product deleted successfully!");

        return;
    }

    if (
        action === "approve" ||
        action === "reject"
    ) {
        if (product.status !== "pending") return;

        product.status = action === "approve"
            ? "approved"
            : "rejected";

        await saveProducts(products);

        await loadProducts();

        alert("Product " + product.status + " successfully!");
    }
});

// ========================================
// 14. CANCEL PRODUCT EDITING
// ========================================

cancelEditButton.addEventListener("click", function () {
    resetProductForm();
});

// ========================================
// 15. LISTEN FOR SEARCH AND FILTER CHANGES
// ========================================

productSearch?.addEventListener("input", async function () {
    const products = await getProducts();

    const filteredProducts = filterProducts(products);
    const searchedProducts = searchProducts(filteredProducts);

    displayProducts(searchedProducts);
});

statusFilter?.addEventListener("change", async function () {
    const products = await getProducts();

    const filteredProducts = filterProducts(products);
    const searchedProducts = searchProducts(filteredProducts);

    displayProducts(searchedProducts);
});

// ========================================
// 16. START THE INVENTORY
// ========================================

loadProducts();

updateCategoryDropdown();
displayCategories();

// Add a new category
categoryForm?.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();

    if (!categoryNameInput) return;

    const categoryName = categoryNameInput.value
        .trim()
        .replace(/\s+/g, " ")
        .toUpperCase();

    if (!categoryName) return;

    const categories = getCategories();

    if (categories.includes(categoryName)) {
        alert("This category already exists.");
        return;
    }

    categories.push(categoryName);

    saveCategories(categories);

    categoryForm.reset();

    displayCategories();
    updateCategoryDropdown();

    alert("Category added successfully!");
});

// Handle category editing and deletion
categoryList?.addEventListener("click", async (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>("button");

    if (!button) return;

    const action = button.dataset.action;
    const category = button.dataset.category;

    if (!category) return;

    // EDIT CATEGORY
    if (action === "edit-category") {
        const newName = window.prompt(
            "Enter the new category name:",
            formatCategoryName(category)
        );

        if (newName === null) return;

        const formattedName = newName
            .trim()
            .replace(/\s+/g, " ")
            .toUpperCase();

        if (!formattedName) {
            alert("Category name cannot be empty.");
            return;
        }

        const categories = getCategories();

        if (
            categories.some(
                item => item === formattedName && item !== category
            )
        ) {
            alert("This category already exists.");
            return;
        }

        const products = await getProducts();

        products.forEach(product => {
            if (product.category === category) {
                product.category = formattedName;
            }
        });

        const updatedCategories = categories.map(item =>
            item === category ? formattedName : item
        );

        await saveProducts(products);
        saveCategories(updatedCategories);

        displayCategories();
        updateCategoryDropdown();
        await loadProducts();

        alert("Category updated successfully!");

        return;
    }

    // DELETE CATEGORY
    if (action === "delete-category") {
        const products = await getProducts();

        const categoryIsInUse = products.some(
            product => product.category === category
        );

        if (categoryIsInUse) {
            alert(
                "You cannot delete this category because products are using it."
            );
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to delete ${formatCategoryName(category)}?`
        );

        if (!confirmed) return;

        const updatedCategories = getCategories().filter(
            item => item !== category
        );

        saveCategories(updatedCategories);

        displayCategories();
        updateCategoryDropdown();

        alert("Category deleted successfully!");
    }
});


// ========================================
// 15. LOAD PRODUCTS FROM 1688 SOURCING
// ========================================

const loadSourcingButton =
    document.querySelector<HTMLButtonElement>(
        "#load-sourcing-products"
    );

const sourcingProductsList =
    document.querySelector<HTMLDivElement>(
        "#sourcing-products-list"
    );

interface SourcingSupplier {
    name?: string;
    price_cny?: number;
    minimum_order_quantity?: number;
    moq?: number;
    shop_url?: string;
}

interface SourcingProduct {
    id: number;
    name: string;
    category: string;
    selling_price_ghs: number;
    image?: string;
    product_url?: string;
    sourcing_status?: string;
    suppliers?: SourcingSupplier[];
}


loadSourcingButton?.addEventListener("click", async function () {
    if (!sourcingProductsList) return;

    sourcingProductsList.innerHTML = "<p>Loading sourced products...</p>";

    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Could not load sourcing products.");
        }

        const sourcedProducts: SourcingProduct[] = await response.json();

        if (sourcedProducts.length === 0) {
            sourcingProductsList.innerHTML =
                "<p>No sourced products found.</p>";
            return;
        }

        sourcingProductsList.innerHTML = "";

        sourcedProducts.forEach(product => {
            const productCard = document.createElement("div");

            const image = document.createElement("img");
            image.referrerPolicy = "no-referrer";
            image.src = product.image ?? "";
            image.alt = product.name;
            image.style.width = "150px";
            image.style.height = "150px";
            image.style.objectFit = "contain";

            if (!product.image) {
                image.hidden = true;
            }

            image.onerror = () => {
                image.hidden = true;
            };

            const name = document.createElement("h3");
            name.textContent = product.name;

            const category = document.createElement("p");
            category.textContent = `Category: ${product.category}`;

            const price = document.createElement("p");
            price.textContent = `Selling Price: GH₵${product.selling_price_ghs}`;

            // Supplier information
            const supplierInfo = document.createElement("div");
            const suppliers = product.suppliers ?? [];

            if (suppliers.length > 0) {
                suppliers.forEach(supplier => {
                    const supplierName = document.createElement("p");
                    supplierName.textContent =
                        `Supplier: ${supplier.name ?? "Unknown"}`;

                    const supplierPrice = document.createElement("p");
                    supplierPrice.textContent =
                        `Supplier Price: ¥${supplier.price_cny ?? "Unknown"}`;

                    const moq = document.createElement("p");
                    moq.textContent =
                        `Minimum Order Quantity: ${supplier.moq ?? supplier.minimum_order_quantity ?? "Unknown"}`;

                    supplierInfo.append(
                        supplierName,
                        supplierPrice,
                        moq
                    );

                    if (supplier.shop_url) {
                        const supplierLink = document.createElement("a");
                        supplierLink.href = supplier.shop_url;
                        supplierLink.textContent = "VISIT SUPPLIER SHOP";
                        supplierLink.target = "_blank";
                        supplierLink.rel = "noopener noreferrer";
                        supplierInfo.appendChild(supplierLink);
                    }
                });
            } else {
                supplierInfo.textContent =
                    "No supplier information available.";
            }

            if (product.product_url) {
                const productLink = document.createElement("a");
                productLink.href = product.product_url;
                productLink.textContent = "VIEW 1688 PRODUCT";
                productLink.target = "_blank";
                productLink.rel = "noopener noreferrer";
                supplierInfo.appendChild(productLink);
            }

            const status = document.createElement("p");
            status.textContent =
                `Sourcing Status: ${product.sourcing_status ?? "Unknown"}`;

            const importButton = document.createElement("button");
            importButton.type = "button";
            importButton.className = "import-sourced-product";
            importButton.textContent = "IMPORT TO INVENTORY";

            productCard.append(
                image,
                name,
                category,
                price,
                supplierInfo,
                status,
                importButton
            );

            importButton.addEventListener("click", async function () {
                const products = await getProducts();

                const newId = products.length > 0
                    ? Math.max(...products.map(item => item.id)) + 1
                    : 1;

                const newProduct: Product = {
                    id: newId,
                    name: product.name,
                    category: product.category,
                    price: product.selling_price_ghs,
                    image: product.image ?? "",
                    featured: false,
                    isNew: false,
                    status: "pending",
                    stock: 0
                };

                products.push(newProduct);
                await saveProducts(products);

                await loadProducts();

                importButton.disabled = true;
                importButton.textContent = "IMPORTED";

                alert("Product imported successfully! It is awaiting approval.");
            });

            sourcingProductsList.appendChild(productCard);
        });

    } catch (error) {
        console.error("Sourcing error:", error);

        sourcingProductsList.innerHTML =
            "<p>Could not connect to the sourcing system. Check that Flask is running.</p>";
    }
});

// ========================================
// 16. SEARCH PRODUCTS DIRECTLY FROM 1688
// ========================================

interface Search1688Product {
    title?: string;
    price?: number | string;
    currency?: string;
    quantityBegin?: number;
    company?: string;
    imageUrl?: string;
    asinUrl?: string;
    shopUrl?: string;
    offerId?: string | number;
    asin?: string | number;
}

const search1688Button =
    document.querySelector<HTMLButtonElement>(
        "#search-1688-button"
    );

const search1688Keyword =
    document.getElementById(
        "1688-search-keyword"
    ) as HTMLInputElement | null;

const search1688Results =
    document.getElementById(
        "1688-search-results"
    ) as HTMLDivElement | null;

search1688Button?.addEventListener("click", async function () {
    if (!search1688Keyword || !search1688Results) return;

    const keyword = search1688Keyword.value.trim();

    if (!keyword) {
        alert("Please enter a product keyword.");
        return;
    }

    search1688Button.disabled = true;
    search1688Button.textContent = "SEARCHING...";

    search1688Results.textContent = "Searching 1688. Please wait...";

    try {
        const response = await fetch("/api/search-1688", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ keyword })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "1688 search failed.");
        }

        const products = data as Search1688Product[];

        search1688Results.innerHTML = "";

        if (!products.length) {
            search1688Results.textContent = "No products found.";
            return;
        }

        const heading = document.createElement("h3");
        heading.textContent = `Found ${products.length} products`;
        search1688Results.appendChild(heading);

        products.forEach(product => {
            const card = document.createElement("div");
            card.style.padding = "16px";
            card.style.marginBottom = "16px";
            card.style.border = "1px solid #e8e3d8";
            card.style.borderRadius = "10px";

            if (product.imageUrl) {
                const image = document.createElement("img");
                image.src = product.imageUrl;
                image.alt = product.title ?? "1688 product";
                image.referrerPolicy = "no-referrer";
                image.style.width = "150px";
                image.style.height = "150px";
                image.style.objectFit = "contain";
                image.onerror = () => {
                    image.hidden = true;
                };

                card.appendChild(image);
            }

            const title = document.createElement("h3");
            title.textContent = product.title ?? "Unnamed product";

            const price = document.createElement("p");
            price.textContent =
                `Supplier Price: ${product.currency ?? "¥"}${product.price ?? "Not available"}`;

            const quantity = document.createElement("p");
            quantity.textContent =
                `Minimum Order Quantity: ${product.quantityBegin ?? "Not available"}`;

            const supplier = document.createElement("p");
            supplier.textContent =
                `Supplier: ${product.company ?? "Not available"}`;

            card.append(title, price, quantity, supplier);

            if (product.asinUrl) {
                const link = document.createElement("a");
                link.href = product.asinUrl;
                link.textContent = "VIEW ON 1688";
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                card.appendChild(link);
            }

            const importButton = document.createElement("button");
            importButton.type = "button";
            importButton.textContent = "IMPORT TO SOURCING";
            importButton.style.display = "block";
            importButton.style.marginTop = "12px";

            importButton.addEventListener("click", async () => {
                const category = prompt("Enter product category:");

                if (!category || !category.trim()) {
                    alert("Product category is required.");
                    return;
                }

                const sellingPrice = prompt(
                    "Enter your selling price in Ghana cedis (GH₵):"
                );

                if (sellingPrice === null || sellingPrice.trim() === "") {
                    return;
                }

                const sellingPriceNumber = Number(sellingPrice);

                if (!Number.isFinite(sellingPriceNumber) || sellingPriceNumber <= 0) {
                    alert("Enter a valid selling price greater than zero.");
                    return;
                }

                importButton.disabled = true;
                importButton.textContent = "IMPORTING...";

                try {
                    const response = await fetch("/api/import-1688", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            product,
                            category,
                            selling_price_ghs: sellingPriceNumber
                        })
                    });

                    const result = await response.json();

                    if (!response.ok || !result.success) {
                        throw new Error(result.message || "Product import failed.");
                    }

                    importButton.textContent = "IMPORTED";
                    alert("Product and supplier successfully saved to your sourcing catalogue!");

                } catch (error) {
                    alert(
                        error instanceof Error
                            ? error.message
                            : "Could not import product."
                    );

                    importButton.disabled = false;
                    importButton.textContent = "IMPORT TO SOURCING";
                }
            });

            card.appendChild(importButton);

            search1688Results.appendChild(card);
        });

    } catch (error) {
        console.error("1688 search error:", error);
        search1688Results.textContent =
            error instanceof Error
                ? error.message
                : "Could not search 1688. Check your Flask server.";
    } finally {
        search1688Button.disabled = false;
        search1688Button.textContent = "SEARCH 1688";
    }
});
