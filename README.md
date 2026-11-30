# Tiana's Inn

**A Men's Fashion E-Commerce Platform with 1688 Product Sourcing Integration**

Tiana's Inn is a full-stack e-commerce project designed to manage a men's fashion store while supporting product sourcing from China's 1688 marketplace.

The project combines a customer-facing online store, an administrative dashboard, and a Python/Flask sourcing backend.

## Features

### Online Store
- Customer-facing fashion storefront.
- Product catalogue and category browsing.
- Product search and filtering.
- Shopping cart and checkout pages.
- Order confirmation page.
- New arrivals and product information pages.

### Admin Dashboard
- Product management.
- Product approval workflow.
- Customer management.
- Order management.
- Inventory information.

### 1688 Product Sourcing
- Search for products on 1688 through the Nexscope API.
- View product information, supplier details, prices and images returned by the API.
- Import selected products into the sourcing catalogue.
- Maintain supplier and product records.
- Track expenses and shipments.
- Calculate landed costs and potential selling profits.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript, TypeScript |
| Backend | Python, Flask |
| API integration | Nexscope API, Requests |
| Cross-origin support | Flask-CORS |
| Environment configuration | python-dotenv |
| Data storage | JSON files |
| Version control | Git and GitHub |

## Project Structure

```text
tianas-inn/
├── sourcing/
│   ├── data/
│   ├── app.py
│   ├── 1688_api.py
│   ├── import_1688.py
│   ├── products.py
│   ├── shipments.py
│   ├── landed_cost.py
│   └── requirements.txt
│
├── website/
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── src/
│   │   └── ts/
│   ├── dist/
│   ├── index.html
│   ├── shop.html
│   ├── cart.html
│   ├── checkout.html
│   ├── admin.html
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone git@github.com:Tianagh/tianas-inn.git
cd tianas-inn
```

### 2. Set up the Python backend

```bash
cd sourcing

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Configure the API key

Create a `.env` file inside the `sourcing/` directory:

```env
NEXSCOPE_API_KEY=your_nexscope_api_key
```

Replace the placeholder with your own Nexscope API key.

**Important:** Never commit your `.env` file or expose your API key publicly.

### 4. Start the application

While inside the `sourcing/` directory, run:

```bash
python app.py
```

Open the application in your browser:

```text
http://127.0.0.1:5000
```

The Flask application serves the website and its API endpoints.

## TypeScript Development

To install the frontend development dependency:

```bash
cd website
npm install
```

To compile TypeScript:

```bash
npx tsc
```

The compiled JavaScript files are generated in the `dist/` directory.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/products` | Retrieve sourcing catalogue products |
| POST | `/api/search-1688` | Search for products on 1688 |
| POST | `/api/import-1688` | Import a selected 1688 product |

## Data and Privacy

The sourcing backend uses JSON files for its records.

The repository includes an empty `sourcing/data/products.json` template. Actual business records and search results should remain private and must not be committed.

API credentials should be stored in environment variables.

## Project Purpose

Tiana's Inn explores how an online fashion store can be connected to a product sourcing workflow, helping manage products from supplier discovery through importing, inventory preparation and cost evaluation.

## Future Improvements

- Persistent database integration.
- Improved authentication and access control.
- Production deployment.
- More advanced inventory and order management.
- Enhanced sourcing and shipment tracking.

## Author

Developed as a personal software development project.

**Tiana's Inn — Fashion Meets Technology.**