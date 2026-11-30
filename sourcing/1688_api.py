import os
import json
import requests
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("NEXSCOPE_API_KEY")
API_URL = "https://api.nexscope.ai/dl/productSearch"

RESULTS_FILE = "data/1688_search_results.json"


def save_search_results(products):
    os.makedirs("data", exist_ok=True)

    with open(RESULTS_FILE, "w", encoding="utf-8") as file:
        json.dump(products, file, ensure_ascii=False, indent=4)

    print(f"\nProducts saved to {RESULTS_FILE}")


def search_1688(keyword):
    if not API_KEY:
        print("API key not found. Check your .env file.")
        return []

    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "keyWord": keyword,
        "pageIndex": 1,
        "pageSize": 10,
        "searchType": 1
    }

    try:
        response = requests.post(
            API_URL,
            headers=headers,
            json=payload,
            timeout=30
        )

        response.raise_for_status()
        result = response.json()

        if result.get("code") != 0:
            print("API error:", result.get("msg"))
            return []

        products = result.get("data", {}).get("products", [])

        if not products:
            print("No products found.")
            return []

        print(f"\nFound {len(products)} products.\n")

        for product in products:
            print("Product:", product.get("title", "Not available"))
            print("Price:", product.get("currency", "¥"), product.get("price", "Not available"))
            print("MOQ:", product.get("quantityBegin", "Not available"))
            print("Supplier:", product.get("company", "Not available"))
            print("Image:", product.get("imageUrl", "Not available"))
            print("Product link:", product.get("asinUrl", "Not available"))
            print("-" * 50)

        save_search_results(products)

        return products

    except requests.exceptions.RequestException as error:
        print("Connection error:", error)
        return []

    except ValueError:
        print("The API returned an invalid response.")
        return []


if __name__ == "__main__":
    search_1688("男士短袖翻领Polo衫")
