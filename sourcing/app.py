from flask import Flask, jsonify, send_from_directory, request
from werkzeug.utils import secure_filename
import uuid
from import_1688 import import_selected_product
from flask_cors import CORS
from products import load_products, load_data, save_data
from importlib import import_module
from pathlib import Path
import os

# Load the existing 1688 search function
search_1688 = import_module("1688_api").search_1688

app = Flask(
    __name__,
    static_folder=str(Path(__file__).resolve().parent.parent / "website"),
    static_url_path=""
)

CORS(app)

# Persistent image storage
UPLOAD_FOLDER = Path(os.environ.get(
    "UPLOAD_FOLDER",
    str(Path(app.static_folder) / "uploads")
))
UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


# Upload product images
@app.route("/api/upload-image", methods=["POST"])
def upload_product_image():
    image = request.files.get("image")

    if not image or not image.filename:
        return jsonify({"success": False, "message": "No image selected."}), 400

    extension = Path(image.filename).suffix.lower()

    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        return jsonify({"success": False, "message": "Unsupported image format."}), 400

    filename = secure_filename(uuid.uuid4().hex + extension)
    image.save(UPLOAD_FOLDER / filename)

    return jsonify({
        "success": True,
        "image": f"/uploads/{filename}"
    })


@app.route("/uploads/<path:filename>")
def uploaded_product_image(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)


# Website homepage
@app.route("/")
def home():
    return send_from_directory(app.static_folder, "index.html")


# Existing website pages and files
@app.route("/<path:filename>")
def website_files(filename):
    return send_from_directory(app.static_folder, filename)


# Load products from the sourcing system
@app.route("/api/products", methods=["GET"])
def get_products():
    data = load_data()

    products = data.get("products", [])
    suppliers = data.get("suppliers", [])

    enriched_products = []

    for product in products:
        product_with_suppliers = product.copy()

        product_suppliers = [
            supplier.copy()
            for supplier in suppliers
            if supplier["product_id"] == product["id"]
        ]

        product_with_suppliers["suppliers"] = product_suppliers

        enriched_products.append(product_with_suppliers)

    return jsonify(enriched_products)


# Search for products on 1688
@app.route("/api/search-1688", methods=["POST"])
def search_1688_products():
    data = request.get_json(silent=True) or {}
    keyword = data.get("keyword", "").strip()

    if not keyword:
        return jsonify({"error": "Please enter a search keyword."}), 400

    products = search_1688(keyword)

    return jsonify(products)
    
# Import a selected 1688 product into the sourcing catalogue
@app.route("/api/import-1688", methods=["POST"])
def import_1688_product():
    data = request.get_json(silent=True) or {}

    product = data.get("product")
    category = data.get("category", "")
    selling_price = data.get("selling_price_ghs")

    if not isinstance(product, dict):
        return jsonify({
            "success": False,
            "message": "Invalid product information."
        }), 400

    if not category.strip():
        return jsonify({
            "success": False,
            "message": "Product category is required."
        }), 400

    if selling_price is None:
        return jsonify({
            "success": False,
            "message": "Selling price in GHS is required."
        }), 400

    result = import_selected_product(
        product,
        category,
        selling_price
    )

    status_code = 201 if result["success"] else 409

    return jsonify(result), status_code



# Permanent shop inventory storage
@app.route("/api/store-products", methods=["GET"])
def get_store_products():
    data = load_data()
    return jsonify({
        "products": data.get("store_products", []),
        "initialized": data.get("store_products_initialized", False)
    })


@app.route("/api/store-products", methods=["PUT"])
def save_store_products():
    request_data = request.get_json(silent=True) or {}
    products = request_data.get("products")

    if not isinstance(products, list):
        return jsonify({"success": False, "message": "Invalid products data."}), 400

    data = load_data()
    data["store_products"] = products
    data["store_products_initialized"] = True
    save_data(data)

    return jsonify({"success": True, "products": products})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)), debug=False)
