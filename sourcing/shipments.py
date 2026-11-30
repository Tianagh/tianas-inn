import json

DATA_FILE = "data/products.json"


def load_data():
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def save_data(data):
    with open(DATA_FILE, "w", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=4)


def create_shipment():
    data = load_data()

    print("\n========== CREATE SHIPMENT ==========")

    shipment_id = max(
        (shipment["id"] for shipment in data["shipments"]),
        default=0
    ) + 1

    items = []

    while True:
        print("\nAvailable Products:")

        for product in data["products"]:
            print(f"{product['id']}. {product['name']}")

        try:
            product_id = int(input("\nEnter product ID: "))
            product = next(
                (p for p in data["products"] if p["id"] == product_id),
                None
            )

            if product is None:
                print("Product not found!")
                continue

            quantity = int(input("Enter quantity purchased: "))

            if quantity <= 0:
                print("Quantity must be greater than zero!")
                continue

            items.append({
                "product_id": product_id,
                "product_name": product["name"],
                "quantity": quantity,
                "shipping_cost": 0
            })

            print("Product added to shipment.")

            another = input("Add another product? (yes/no): ").lower()

            if another != "yes":
                break

        except ValueError:
            print("Please enter valid numbers.")

    if not items:
        print("No products added. Shipment cancelled.")
        return

    shipment = {
        "id": shipment_id,
        "items": items,
        "shipping_fee": None,
        "shipping_paid": False,
        "shipping_allocation_method": "equal_per_item"
    }

    data["shipments"].append(shipment)
    save_data(data)

    print("\nShipment created successfully!")
    print(f"Shipment ID: {shipment_id}")


if __name__ == "__main__":
    create_shipment()

def record_shipping_payment():
    data = load_data()

    unpaid_shipments = [
        shipment for shipment in data["shipments"]
        if not shipment["shipping_paid"]
    ]

    if not unpaid_shipments:
        print("\nNo shipments are awaiting shipping fees.")
        return

    print("\n========== SHIPMENTS AWAITING SHIPPING FEES ==========")

    for shipment in unpaid_shipments:
        print(f"\nShipment ID: {shipment['id']}")

        for item in shipment["items"]:
            print(
                f"{item['product_name']} | "
                f"Quantity: {item['quantity']}"
            )

    try:
        shipment_id = int(input("\nEnter shipment ID: "))

        shipment = next(
            (
                s for s in unpaid_shipments
                if s["id"] == shipment_id
            ),
            None
        )

        if shipment is None:
            print("Shipment not found or shipping already paid!")
            return

        shipping_fee = float(
            input("Enter total shipping fee in GH₵: ")
        )

        if shipping_fee <= 0:
            print("Shipping fee must be greater than zero!")
            return

        total_quantity = sum(
            item["quantity"] for item in shipment["items"]
        )

        remaining_fee = round(shipping_fee, 2)

        for index, item in enumerate(shipment["items"]):
            if index == len(shipment["items"]) - 1:
                allocated_cost = remaining_fee
            else:
                allocated_cost = round(
                    shipping_fee * item["quantity"] / total_quantity,
                    2
                )
                remaining_fee = round(
                    remaining_fee - allocated_cost, 2
                )

            item["shipping_cost"] = allocated_cost
            item["shipping_cost_per_item"] = round(
                allocated_cost / item["quantity"], 2
            )

        shipment["shipping_fee"] = round(shipping_fee, 2)
        shipment["shipping_paid"] = True

        save_data(data)

        print("\nShipping fee recorded successfully!")
        print(f"Total shipping fee: GH₵{shipping_fee:.2f}")
        print("\nShipping Allocation:")

        for item in shipment["items"]:
            print(f"Product: {item['product_name']}")
            print(f"Quantity: {item['quantity']}")
            print(
                f"Allocated shipping: "
                f"GH₵{item['shipping_cost']:.2f}"
            )
            print(
                f"Shipping per item: "
                f"GH₵{item['shipping_cost_per_item']:.2f}"
            )

    except ValueError:
        print("Please enter valid numbers.")

