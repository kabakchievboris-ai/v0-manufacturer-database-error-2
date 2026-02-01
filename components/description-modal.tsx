"use client"
import { useEffect, useRef } from "react"

interface DescriptionModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description: string
  productAttributes?: string
}

export function DescriptionModal({ isOpen, onClose, title, description, productAttributes }: DescriptionModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)

  // Close modal when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      // Prevent scrolling when modal is open
      document.body.style.overflow = "hidden"
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.body.style.overflow = "auto"
    }
  }, [isOpen, onClose])

  // Close on escape key
  useEffect(() => {
    function handleEscKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscKey)
    }

    return () => {
      document.removeEventListener("keydown", handleEscKey)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  // Function to parse product attributes
  const parseProductAttributes = (attributesJson: string | null | undefined): Record<string, string> => {
    if (!attributesJson) return {}

    try {
      // Try to parse as JSON
      const attributes = JSON.parse(attributesJson)
      return attributes
    } catch (error) {
      // If not valid JSON, try to parse as key-value pairs with pipe delimiter
      const result: Record<string, string> = {}
      const pairs = attributesJson.split("|").filter(Boolean)

      pairs.forEach((pair) => {
        const [key, value] = pair.split(":").map((item) => item.trim())
        if (key && value) {
          result[key] = value
        }
      })

      return result
    }
  }

  const attributes = parseProductAttributes(productAttributes)
  const hasAttributes = Object.keys(attributes).length > 0

  // Function to strip HTML tags
  const stripHtmlTags = (html: string) => {
    return html.replace(/<[^>]*>?/gm, "").replace(/&nbsp;/g, " ")
  }

  // Function to sanitize description HTML and remove videos
  const sanitizeDescription = (html: string) => {
    if (!html) return ""

    // Remove iframe elements (videos)
    return (
      html
        .replace(/<iframe[^>]*>.*?<\/iframe>/gs, "")
        // Also remove any YouTube links that might be in the text
        .replace(/(?:https?:)?\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/g, "")
        .replace(/src=["'](?:\/\/|https?:\/\/)(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})["']/g, "")
    )
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      style={{ zIndex: 99999 }}
    >
      <div
        className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col z-[10000]"
        ref={modalRef}
      >
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto p-4 flex-grow">
          {hasAttributes && (
            <div className="mb-6">
              <div className="flex items-center justify-between border-b pb-2 mb-3">
                <h3 className="text-lg font-medium">Характеристики</h3>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-500"
                >
                  <polyline points="18 15 12 9 6 15"></polyline>
                </svg>
              </div>
              <div className="border rounded-md overflow-hidden">
                <table className="w-full">
                  <tbody>
                    {Object.entries(attributes).map(([key, value], index) => (
                      <tr key={key} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="py-3 px-4 border-b border-gray-200 font-medium text-gray-600">{key}</td>
                        <td className="py-3 px-4 border-b border-gray-200 text-gray-800">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <h3 className="text-lg font-medium mb-3">Описание</h3>
          <div className="prose max-w-none">
            {description ? (
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: sanitizeDescription(description) }}
              />
            ) : (
              <p>Няма налично описание за този продукт.</p>
            )}
          </div>
        </div>

        <div className="p-4 border-t">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors"
          >
            Затвори
          </button>
        </div>
      </div>
    </div>
  )
}
