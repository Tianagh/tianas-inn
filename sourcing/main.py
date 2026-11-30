from import_1688 import import_product
import importlib

search_1688 = importlib.import_module("1688_api").search_1688

from products import (
    load_products,
    calculate_expense_totals,
    compare_suppliers
)


from landed_cost import calculate_landed_cost
from shipments import create_shipment, record_shipping_payment

def main():
    while True:
        print("\n========== TIANA'S INN SOURCING SYSTEM ==========")
        print("1. View Product Catalogue")
        print("2. Calculate Landed Cost and Profit")
        print("3. View Product Expenses")
        print("4. Search 1688 Products")
        print("5. Import 1688 Product")
        print("6. Compare Suppliers")
        print("7. Create Shipment")
        print("8. Record Shipment Shipping Fee")
        print("9. Exit")
        choice = input("\nChoose an option: ")

        if choice == "1":
            products = load_products()

            print("\n========== TIANA'S INN PRODUCT CATALOGUE ==========\n")

            for product in products:
                print(f"Product ID: {product['id']}")
                print(f"Name: {product['name']}")
                print(f"Category: {product['category']}")
                print(f"Selling Price: GH₵{product['selling_price_ghs']}")
                print(f"Sourcing Status: {product.get('sourcing_status', 'Not set')}")
                print(f"Store Status: {product.get('store_status', 'Not set')}")

                if product.get("image"):
                    print(f"Image: {product['image']}")

                print("-" * 50)

        elif choice == "2":
            calculate_landed_cost()

        elif choice == "3":
            products = load_products()

            print("\n========== PRODUCTS ==========")

            for product in products:
                print(
                    f"ID: {product['id']} | "
                    f"Name: {product['name']}"
                )

            try:
                product_id = int(input("\nEnter product ID: "))
                calculate_expense_totals(product_id)
            except ValueError:
                print("Please enter a valid product ID.")

        elif choice == "4":
            keyword = input("\nEnter product keyword to search on 1688: ")

            if keyword.strip():
                search_1688(keyword)
            else:
                print("Please enter a search keyword.")

        elif choice == "5":
            import_product()

        elif choice == "6":
            products = load_products()

            print("\n========== PRODUCTS ==========")

            for product in products:
                print(f"ID: {product['id']} | Name: {product['name']}")

            try:
                product_id = int(input("\nEnter product ID to compare suppliers: "))
                compare_suppliers(product_id)
            except ValueError:
                  print("Please enter a valid product ID.")

        elif choice == "7":
            create_shipment()

        elif choice == "8":
            record_shipping_payment()

        elif choice == "9":
            print("\nThank you for using Tiana's Inn Sourcing System!")
            break
        else:
             print("Invalid option. Please try again.")


if __name__ == "__main__":
    main()


