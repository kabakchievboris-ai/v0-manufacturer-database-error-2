import Link from "next/link"

interface BreadcrumbItem {
  label: string
  href: string
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[]
  categoryPath?: string
  isPromotionsPage?: boolean
}

export function Breadcrumbs({ items, categoryPath, isPromotionsPage }: BreadcrumbsProps) {
  // Process category path if provided
  const processedItems = [...items]

  if (categoryPath) {
    // Get only the part before the "|" symbol
    const mainCategoryPart = categoryPath.split("|")[0].trim()

    // Split by ">"
    const categoryParts = mainCategoryPart.split(">").map((part) => part.trim())

    // Create breadcrumb items for each part
    let currentPath = ""
    categoryParts.forEach((part, index) => {
      currentPath += (index > 0 ? " > " : "") + part
      processedItems.push({
        label: part,
        href: `/catalog?category=${encodeURIComponent(currentPath)}`,
      })
    })
  }

  // Always show only the first (Home) and last (current) items
  // Only show all items if there are 2 or fewer
  const displayedItems =
    processedItems.length <= 2
      ? processedItems
      : [processedItems[0], { label: "...", href: "#" }, processedItems[processedItems.length - 1]]

  return (
    <nav className="flex" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3 flex-wrap">
        {displayedItems.map((item, index) => (
          <li key={index} className="inline-flex items-center">
            {index > 0 && (
              <svg
                className="w-3 h-3 mx-1 text-gray-400"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 6 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="m1 9 4-4-4-4"
                />
              </svg>
            )}
            {item.label === "..." ? (
              <span className="inline-flex items-center text-sm font-medium text-gray-500">...</span>
            ) : (
              <Link
                href={item.href}
                className={`inline-flex items-center text-sm font-medium ${
                  index === displayedItems.length - 1
                    ? "text-gray-700 hover:text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {index === 0 && (
                  <svg
                    className="w-4 h-4 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z"></path>
                  </svg>
                )}
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
