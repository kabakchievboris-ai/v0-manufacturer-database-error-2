import { FileImport } from "@/components/admin/file-import"

export default function ImportProductsPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Import Products</h1>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <FileImport />

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-800 mb-2">Import Guidelines</h3>
          <ul className="list-disc pl-5 text-sm text-yellow-700 space-y-1">
            <li>CSV files must use comma (,) as the delimiter</li>
            <li>The first row must contain column headers</li>
            <li>Required columns: product_id, name_bg, price</li>
            <li>Products with existing IDs will be updated</li>
            <li>New products will be created if they don't exist</li>
            <li>Maximum file size: 10MB</li>
          </ul>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-800 mb-2">Sample CSV Format</h3>
          <pre className="bg-white p-3 rounded text-xs overflow-x-auto">
            product_id,name_bg,price,model,sku,quantity,manufacturer_id
            <br />
            1,"Product Name 1",19.99,Model-A,SKU001,100,5
            <br />
            2,"Product Name 2",29.99,Model-B,SKU002,50,3
            <br />
          </pre>
        </div>
      </div>
    </div>
  )
}
