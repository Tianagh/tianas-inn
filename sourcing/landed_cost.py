import json

from products import (
    load_products,
    get_product_suppliers,
    get_product_expenses
)


def get_shipment_shipping_cost(product_id, quantity):
    with open("data/products.json", "r", encoding="utf-8") as file:
        data = json.load(file)

    matching_shipments = []

    for shipment in data.get("shipments", []):
        if not shipment.get("shipping_paid"):
            continue

        product_items = [
            item for item in shipment["items"]
            if item["product_id"] == product_id
        ]

        shipment_quantity = sum(
            item["quantity"] for item in product_items
        )

        if product_items and shipment_quantity == quantity:
            matching_shipments.append(
                (shipment, product_items)
            )

    if not matching_shipments:
        print("\nNo paid shipment matches this product and quantity.")
        return 0

    print("\nAvailable Paid Shipments:")

    for shipment, items in matching_shipments:
        print(f"Shipment ID: {shipment['id']}")

    try:
        shipment_id = int(input("Select shipment ID: "))

        selected = next(
            (
                entry for entry in matching_shipments
                if entry[0]["id"] == shipment_id
            ),
            None
        )

        if selected is None:
            print("Invalid shipment selection.")
            return 0

        return sum(
            item["shipping_cost"] for item in selected[1]
        )

    except ValueError:
        print("Please enter a valid shipment ID.")
        return 0

def calculate_landed_cost():
    print("\n========== LANDED COST CALCULATOR ==========\n")

    products = load_products()

    if not products:
        print("No products available!")
        return

    for product in products:
        print(
            f"ID: {product['id']} | "
            f"Product: {product['name']}"
        )

    print()

    product_id = int(input("Enter product ID: "))

    selected_product = next(
        (p for p in products if p["id"] == product_id),
        None
    )

    if selected_product is None:
        print("Product not found!")
        return

    print("\nProduct selected:", selected_product["name"])

    suppliers = get_product_suppliers(product_id)

    if not suppliers:
        print("No suppliers available for this product!")
        return

    print("\nAvailable Suppliers:\n")

    for index, supplier in enumerate(suppliers, start=1):
        print(
            f"{index}. {supplier['name']} | "
            f"Unit Price: ¥{supplier['price_cny']} | "
            f"MOQ: {supplier['minimum_order_quantity']}"
        )

    choice = int(input("\nSelect supplier number: "))

    if choice < 1 or choice > len(suppliers):
        print("Invalid supplier selection!")
        return

    selected_supplier = suppliers[choice - 1]

    print("\nSupplier selected:", selected_supplier["name"])

    minimum_quantity = selected_supplier["minimum_order_quantity"]

    print(f"\nMinimum order quantity: {minimum_quantity}")

    quantity = int(
        input("Enter quantity you plan to purchase: ")
    )

    if quantity < minimum_quantity:
        print("Quantity cannot be below the supplier's minimum order!")
        return

    exchange_rate = float(
        input("Enter exchange rate (GH₵ for ¥1): ")
    )

    if exchange_rate <= 0:
        print("Exchange rate must be greater than zero!")
        return

    purchase_cost_cny = (
        selected_supplier["price_cny"] * quantity
    )

    print(f"\nPurchase cost: ¥{purchase_cost_cny}")
    print(f"Exchange rate: GH₵{exchange_rate} per ¥1")


    expenses = get_product_expenses(product_id)

    shipment_shipping = get_shipment_shipping_cost(
        product_id, quantity
    )

    expenses_cny = 0
    expenses_ghs = 0

    for expense in expenses:
        if expense["currency"] == "CNY":
            expenses_cny += expense["amount"]

        elif expense["currency"] == "GHS":
            expenses_ghs += expense["amount"]

        else:
            print(
                f"Warning: Unsupported currency "
                f"{expense['currency']} was excluded."
            )

    print("\nRecorded Expenses:")
    print(f"China expenses: ¥{expenses_cny}")
    print(f"Ghana expenses: GH₵{expenses_ghs}")

    total_cost_cny = purchase_cost_cny + expenses_cny

    total_landed_cost_ghs = (
        total_cost_cny * exchange_rate
    ) + expenses_ghs + shippment_shipping

    landed_cost_per_item = total_landed_cost_ghs / quantity

    selling_price = float(
        input("\nEnter your selling price per item (GH₵): ")
    )

    profit_per_item = selling_price - landed_cost_per_item

    total_profit = profit_per_item * quantity

    print("\n========== LANDED COST REPORT ==========")
    print(f"Product: {selected_product['name']}")
    print(f"Supplier: {selected_supplier['name']}")
    print(f"Quantity: {quantity}")
    print(f"Purchase cost: ¥{purchase_cost_cny:.2f}")
    print(f"Total CNY expenses: ¥{expenses_cny:.2f}")
    print(f"Total GHS expenses: GH₵{expenses_ghs:.2f}")
    print(f"Shipment shipping: GH₵{shipment_shipping:.2f}")
    print(f"Exchange rate: GH₵{exchange_rate}")
    print(f"Total landed cost: GH₵{total_landed_cost_ghs:.2f}")
    print(f"Landed cost per item: GH₵{landed_cost_per_item:.2f}")
    print(f"Selling price per item: GH₵{selling_price:.2f}")
    print(f"Expected profit per item: GH₵{profit_per_item:.2f}")
    print(f"Expected total profit: GH₵{total_profit:.2f}")

if __name__ == "__main__":
    calculate_landed_cost()
