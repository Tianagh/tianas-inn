import json
import html

PRODUCTS_FILE = "data/1688_search_results.json"
OUTPUT_FILE = "1688_catalogue.html"


def load_products():
    with open(PRODUCTS_FILE, "r", encoding="utf-8") as file:
        return json.load(file)


def create_catalogue():
    products = load_products()

    cards = ""

    for product in products:
        name = html.escape(str(product.get("title", "Unnamed product")))
        price = html.escape(str(product.get("price", "N/A")))
        currency = html.escape(str(product.get("currency", "¥")))
        supplier = html.escape(str(product.get("company", "Unknown supplier")))
        moq = html.escape(str(product.get("quantityBegin", "N/A")))
        image = html.escape(str(product.get("imageUrl", "")), quote=True)
        link = html.escape(str(product.get("asinUrl", "#")), quote=True)

        cards += f"""
        <div class="product-card">
            <img src="{image}" alt="{name}"
                 onerror="this.style.display='none'">

            <div class="product-info">
                <h3>{name}</h3>
                <p class="price">{currency} {price}</p>
                <p><strong>Supplier:</strong> {supplier}</p>
                <p><strong>Minimum order:</strong> {moq}</p>
                <a href="{link}" target="_blank">View on 1688</a>
            </div>
        </div>
        """

    page = f"""
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Tiana's Inn - 1688 Product Catalogue</title>

        <style>
            body {{
                margin: 0;
                font-family: Arial, sans-serif;
                background: #f8f3e9;
                color: #222;
            }}

            header {{
                background: #171717;
                color: #d4af37;
                padding: 25px;
                text-align: center;
            }}

            .products {{
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                gap: 22px;
                padding: 25px;
            }}

            .product-card {{
                background: white;
                border-radius: 10px;
                overflow: hidden;
                box-shadow: 0 3px 12px #00000015;
            }}

            .product-card img {{
                width: 100%;
                height: 230px;
                object-fit: contain;
                background: #fff;
            }}

            .product-info {{
                padding: 16px;
            }}

            .product-info h3 {{
                font-size: 15px;
                line-height: 1.5;
            }}

            .price {{
                color: #9a7614;
                font-size: 20px;
                font-weight: bold;
            }}

            .product-info a {{
                display: inline-block;
                background: #171717;
                color: white;
                padding: 10px 15px;
                text-decoration: none;
                border-radius: 5px;
                margin-top: 8px;
            }}
        </style>
    </head>

    <body>
        <header>
            <h1>TIANA'S INN</h1>
            <p>1688 Product Sourcing Catalogue</p>
            <p>{len(products)} products retrieved</p>
        </header>

        <main class="products">
            {cards}
        </main>
    </body>
    </html>
    """

    with open(OUTPUT_FILE, "w", encoding="utf-8") as file:
        file.write(page)

    print(f"Catalogue created successfully: {OUTPUT_FILE}")


if __name__ == "__main__":
    create_catalogue()
