
import json

PRODUCTS_FILE = "data/products.json"


# ==========================================
# 1. LOAD AND SAVE DATA
# ==========================================

def load_data():
    from pathlib import Path

    data_file = Path(__file__).parent / PRODUCTS_FILE

    if not data_file.exists():
        data_file.parent.mkdir(parents=True, exist_ok=True)
        initial_data = {
            "products": [],
            "suppliers": [],
            "expenses": [],
            "shipments": [],
            "store_products": [],
            "store_products_initialized": False
        }
        save_data(initial_data)

    with open(data_file, "r", encoding="utf-8") as file:
        return json.load(file)


def save_data(data):
    from pathlib import Path

    data_file = Path(__file__).parent / PRODUCTS_FILE
    data_file.parent.mkdir(parents=True, exist_ok=True)

    with open(data_file, "w", encoding="utf-8") as file:
        json.dump(data, file, indent=4)


# ==========================================
# 2. LOAD PRODUCTS AND SUPPLIERS
# ==========================================

def load_products():
    data = load_data()
    return data["products"]


def load_suppliers():
    data = load_data()
    return data["suppliers"]


# ==========================================
# 3. ADD A PRODUCT
# ==========================================

def add_product(product):
    data = load_data()

    for existing_product in data["products"]:
        if existing_product["id"] == product["id"]:
            print("Product already exists!")
            return

    data["products"].append(product)
    save_data(data)
    print("Product added successfully!")


# ==========================================
# 4. SEARCH PRODUCTS
# ==========================================

def search_products(keyword):
    products = load_products()
    results = []

    for product in products:
        if keyword.lower() in product["name"].lower():
            results.append(product)

    return results


# ==========================================
# 5. FILTER PRODUCTS BY CATEGORY
# ==========================================

def filter_by_category(category):
    products = load_products()
    results = []

    for product in products:
        if product["category"].lower() == category.lower():
            results.append(product)

    return results


# ==========================================
# 6. DELETE A PRODUCT
# ==========================================

def delete_product(product_id):
    data = load_data()

    original_count = len(data["products"])

    data["products"] = [
        product for product in data["products"]
        if product["id"] != product_id
    ]

    if len(data["products"]) == original_count:
        print("Product not found!")
        return

    data["suppliers"] = [
        supplier for supplier in data["suppliers"]
        if supplier["product_id"] != product_id
    ]

    save_data(data)
    print("Product and its suppliers deleted successfully!")


# ==========================================
# 7. UPDATE PRODUCT INFORMATION
# ==========================================

def update_product(product_id, updated_data):
    data = load_data()

    for product in data["products"]:
        if product["id"] == product_id:
            product.update(updated_data)
            save_data(data)
            print("Product updated successfully!")
            return

    print("Product not found!")


# ==========================================
# 8. UPDATE SOURCING STATUS
# ==========================================

def update_sourcing_status(product_id, new_status):
    data = load_data()

    valid_statuses = [
        "not_ordered",
        "ordered",
        "shipped",
        "received"
    ]

    if new_status not in valid_statuses:
        print("Invalid sourcing status!")
        return

    for product in data["products"]:
        if product["id"] == product_id:
            product["sourcing_status"] = new_status
            save_data(data)
            print("Sourcing status updated successfully!")
            return

    print("Product not found!")


# ==========================================
# 9. ADD A SUPPLIER
# ==========================================

def add_supplier(supplier):
    data = load_data()

    product_exists = any(
        product["id"] == supplier["product_id"]
        for product in data["products"]
    )

    if not product_exists:
        print("Product not found!")
        return

    for existing_supplier in data["suppliers"]:
        if existing_supplier["id"] == supplier["id"]:
            print("Supplier already exists!")
            return

    data["suppliers"].append(supplier)
    save_data(data)
    print("Supplier added successfully!")


# ==========================================
# 10. UPDATE SUPPLIER INFORMATION
# ==========================================

def update_supplier(supplier_id, updated_data):
    data = load_data()

    for supplier in data["suppliers"]:
        if supplier["id"] == supplier_id:
            supplier.update(updated_data)
            save_data(data)
            print("Supplier information updated successfully!")
            return

    print("Supplier not found!")


# ==========================================
# 11. GET SUPPLIERS FOR A PRODUCT
# ==========================================

def get_product_suppliers(product_id):
    suppliers = load_suppliers()

    results = [
        supplier for supplier in suppliers
        if supplier["product_id"] == product_id
    ]

    return results


# ==========================================
# 12. COMPARE SUPPLIERS
# ==========================================

def compare_suppliers(product_id):
    suppliers = get_product_suppliers(product_id)

    if not suppliers:
        print("No suppliers available for this product!")
        return

    suppliers.sort(key=lambda supplier: supplier["price_cny"])

    print("\n========== SUPPLIER COMPARISON ==========\n")

    for supplier in suppliers:
        print(f"Supplier: {supplier['name']}")
        print(f"Price: ¥{supplier['price_cny']}")
        print(f"Minimum Order: {supplier['minimum_order_quantity']}")
        print("-" * 40)

    cheapest_supplier = suppliers[0]
    most_expensive_supplier = suppliers[-1]

    price_difference = (
        most_expensive_supplier["price_cny"]
        - cheapest_supplier["price_cny"]
    )

    print("\nCheapest Supplier:")
    print(cheapest_supplier["name"])
    print(f"Price: ¥{cheapest_supplier['price_cny']}")
    print(f"Price Difference: ¥{price_difference}")


# ==========================================
# 13. CALCULATE MINIMUM PURCHASE COST
# ==========================================

def calculate_minimum_purchase_cost(product_id):
    suppliers = get_product_suppliers(product_id)

    if not suppliers:
        print("No suppliers available for this product!")
        return

    print("\n========== MINIMUM PURCHASE COST ==========\n")

    for supplier in suppliers:
        total_cost = (
            supplier["price_cny"]
            * supplier["minimum_order_quantity"]
        )

        print(f"Supplier: {supplier['name']}")
        print(f"Unit Price: ¥{supplier['price_cny']}")
        print(f"Minimum Order: {supplier['minimum_order_quantity']}")
        print(f"Minimum Purchase Cost: ¥{total_cost}")
        print("-" * 40)

# ==========================================
# 14. ADD AN EXPENSE
# ==========================================

def add_expense(expense):
    data = load_data()

    product_exists = any(
        product["id"] == expense["product_id"]
        for product in data["products"]
    )

    if not product_exists:
        print("Product not found!")
        return

    for existing_expense in data["expenses"]:
        if existing_expense["id"] == expense["id"]:
            print("Expense already exists!")
            return

    data["expenses"].append(expense)
    save_data(data)

    print("Expense added successfully!")


# ==========================================
# 15. GET EXPENSES FOR A PRODUCT
# ==========================================

def get_product_expenses(product_id):
    data = load_data()

    results = [
        expense for expense in data["expenses"]
        if expense["product_id"] == product_id
    ]

    return results


# ==========================================
# 16. CALCULATE EXPENSE TOTALS
# ==========================================

def calculate_expense_totals(product_id):
    expenses = get_product_expenses(product_id)

    if not expenses:
        print("No expenses recorded for this product!")
        return

    totals = {}

    for expense in expenses:
        currency = expense["currency"]
        amount = expense["amount"]

        if currency not in totals:
            totals[currency] = 0

        totals[currency] += amount

    print("\n========== PRODUCT EXPENSES ==========\n")

    for currency, total in totals.items():
        print(f"Total {currency}: {total}")