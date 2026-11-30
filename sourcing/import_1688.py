import json
from products import load_data, save_data

PRODUCTS_FILE = "data/1688_search_results.json"


def load_1688_products():
    with open(PRODUCTS_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def import_selected_product(selected, category, selling_price):
    data = load_data()

    offer_id = str(selected.get("offerId") or selected.get("asin") or "").strip()
    product_url = selected.get("asinUrl", "")

    if not offer_id:
        return {"success": False, "message": "1688 product ID is missing."}

    # Prevent duplicate imports
    for existing in data["products"]:
        if (
            existing.get("1688_offer_id") == offer_id
            or (
                product_url
                and existing.get("product_url") == product_url
            )
        ):
            return {
                "success": False,
                "message": "This 1688 product has already been imported."
            }

    try:
        selling_price = float(selling_price)
        supplier_price = float(selected.get("price", 0))
        minimum_order = int(selected.get("quantityBegin", 1))
    except (ValueError, TypeError):
        return {"success": False, "message": "Invalid price or minimum order quantity."}

    if selling_price <= 0 or supplier_price <= 0 or minimum_order < 1:
        return {"success": False, "message": "Prices and minimum order quantity must be valid."}

    if not category or not category.strip():
        return {"success": False, "message": "Product category is required."}

    product_id = max(
        (item["id"] for item in data["products"]),
        default=0
    ) + 1

    supplier_id = max(
        (item["id"] for item in data["suppliers"]),
        default=0
    ) + 1

    new_product = {
        "id": product_id,
        "1688_offer_id": offer_id,
        "name": selected.get("title", "Unnamed product"),
        "category": category.strip(),
        "selling_price_ghs": selling_price,
        "image": selected.get("imageUrl", ""),
        "product_url": product_url,
        "sourcing_status": "not_ordered",
        "store_status": "pending"
    }

    new_supplier = {
        "id": supplier_id,
        "product_id": product_id,
        "name": selected.get("company", "Unknown supplier"),
        "supplier_url": selected.get("shopUrl", ""),
        "contact": "",
        "price_cny": supplier_price,
        "minimum_order_quantity": minimum_order
    }

    data["products"].append(new_product)
    data["suppliers"].append(new_supplier)

    save_data(data)

    return {
        "success": True,
        "message": "Product and supplier imported successfully.",
        "product": new_product,
        "supplier": new_supplier
    }


def import_product():
    products = load_1688_products()

    print("\n========== 1688 PRODUCTS ==========\n")

    for index, product in enumerate(products, start=1):
        print(f"{index}. {product.get('title')}")
        print(f"   Price: ¥{product.get('price')}")
        print(f"   Supplier: {product.get('company')}")
        print("-" * 50)

    try:
        choice = int(input("\nEnter product number to import: "))

        if choice < 1 or choice > len(products):
            print("Invalid product number!")
            return

        selected = products[choice - 1]

        category = input("Enter product category: ").strip()
        selling_price = float(input("Enter selling price in GH₵: "))

        result = import_selected_product(
            selected,
            category,
            selling_price
        )

        print(result["message"])

        if result["success"]:
            print("Product ID:", result["product"]["id"])
            print("Supplier ID:", result["supplier"]["id"])

    except ValueError:
        print("Please enter valid numbers.")

    except FileNotFoundError:
        print("Required data file not found!")


if __name__ == "__main__":
    import_product()
