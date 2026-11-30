
import json

PRODUCTS_FILE = "data/1688_search_results.json"


def load_1688_products():
    with open(PRODUCTS_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def display_1688_products():
    products = load_1688_products()

    print("\n========== 1688 PRODUCT CATALOGUE ==========\n")

    for index, product in enumerate(products, start=1):
        print(f"PRODUCT {index}")
        print(f"Name: {product.get('title', 'N/A')}")
        print(f"Price: {product.get('currency', '¥')}{product.get('price', 'N/A')}")
        print(f"Minimum Order: {product.get('quantityBegin', 'N/A')}")
        print(f"Supplier: {product.get('company', 'N/A')}")
        print(f"Image: {product.get('imageUrl', 'N/A')}")
        print(f"Product Link: {product.get('asinUrl', 'N/A')}")
        print("-" * 60)


if __name__ == "__main__":
    display_1688_products()
