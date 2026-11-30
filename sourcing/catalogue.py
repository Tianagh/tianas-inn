
from products import get_product_suppliers


def display_products(products):
    print("\n========== TIANA'S INN PRODUCT CATALOGUE ==========\n")

    for product in products:
        print(f"Product: {product['name']}")
        print(f"Category: {product['category']}")
        print(f"Selling Price: GH₵{product['selling_price_ghs']}")
        print(f"Sourcing Status: {product['sourcing_status']}")
        print(f"Store Status: {product['store_status']}")

        # Find suppliers for this product
        suppliers = get_product_suppliers(product["id"])

        print("\nSUPPLIERS:")

        if suppliers:
            for supplier in suppliers:
                print(f"Supplier ID: {supplier['id']}")
                print(f"Supplier Name: {supplier['name']}")
                print(f"Supplier Link: {supplier['supplier_url']}")
                print(f"Supplier Contact: {supplier['contact']}")
                print(f"Supplier Price: ¥{supplier['price_cny']}")
                print(
                    f"Minimum Order: "
                    f"{supplier['minimum_order_quantity']}"
                )
                print("-" * 40)
        else:
            print("No suppliers added yet.")

        print("=" * 50)
