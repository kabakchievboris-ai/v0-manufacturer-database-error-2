# WMS Database Setup Instructions

## Running the Database Setup

To create all the WMS database tables, you need to run the setup script:

### Option 1: Run directly from the scripts folder
Click the ▶️ play button next to `setup-wms-database.ts` in the file explorer

### Option 2: What the script creates
The `setup-wms-database.ts` script will create:

- **Warehouses & Locations** - Physical warehouse locations and their internal zones
- **Suppliers** - Supplier information with API integration support
- **Products** - Complete product catalog with barcodes, pricing, and inventory
- **Product Stock** - Stock levels per warehouse and location
- **Stock Movements** - Historical tracking of all inventory movements
- **Supplier Stock** - Virtual stock from suppliers (drop-shipping)
- **Purchase Orders** - Orders to suppliers
- **Service Tickets** - Service and repair tracking
- **User Roles** - Access control for different user types

### What happens after running the script:

1. All tables will be created in your Neon database
2. A default admin user will be created (admin@example.com)
3. A default warehouse will be created (Главен склад - MAIN-01)
4. Views will be created for reporting

### After setup:
- The WMS dashboard will start working
- You can add products, manage warehouses, and track inventory
- The barcode scanner will be functional

## Troubleshooting

If you see errors about missing tables (like "relation 'suppliers' does not exist"):
- ✅ Run the `setup-wms-database.ts` script first
- ✅ Make sure your DATABASE_URL environment variable is set correctly
- ✅ Check the console logs for any setup errors
