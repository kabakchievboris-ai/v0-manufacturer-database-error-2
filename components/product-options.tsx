"use client"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { getColorCode } from "@/lib/product-options"
import { AlertCircle } from "lucide-react"

export interface ProductOptionValue {
  option_value_id: number
  name: string
  description?: string
  image?: string
  price_modifier?: number
  color_code?: string
}

export interface ProductOption {
  option_id: number
  name: string
  description?: string
  type: string
  values: ProductOptionValue[]
  required?: boolean
}

interface ProductOptionsProps {
  options: ProductOption[]
  selectedOptions: Record<number, number>
  onOptionChange: (optionId: number, valueId: number) => void
  error?: string | null
}

export function ProductOptions({ options, selectedOptions, onOptionChange, error }: ProductOptionsProps) {
  if (!options || options.length === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-start">
          <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {options.map((option) => (
        <div key={option.option_id} className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h4 className="font-medium text-gray-900">
              {option.name}
              {option.required !== false && <span className="text-red-500 ml-1">*</span>}
            </h4>
            {option.description && <p className="text-sm text-gray-500">{option.description}</p>}
          </div>

          {option.type === "select" && (
            <Select
              value={selectedOptions[option.option_id]?.toString() || ""}
              onValueChange={(value) => onOptionChange(option.option_id, Number.parseInt(value))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={`Изберете ${option.name.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {option.values.map((value) => {
                  const isSelected = selectedOptions[option.option_id] === value.option_value_id
                  return (
                    <SelectItem
                      key={value.option_value_id}
                      value={value.option_value_id.toString()}
                      className={isSelected ? "font-medium text-blue-700" : ""}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span>{value.name}</span>
                        {value.price_modifier && !isNaN(value.price_modifier) && value.price_modifier !== 0 && (
                          <span className={`text-sm font-medium ml-2 ${isSelected ? "text-blue-700" : ""}`}>
                            {value.price_modifier > 0 ? "+" : ""}
                            {value.price_modifier.toFixed(2)} лв.
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          )}

          {option.type === "radio" && (
            <RadioGroup
              value={selectedOptions[option.option_id]?.toString() || ""}
              onValueChange={(value) => onOptionChange(option.option_id, Number.parseInt(value))}
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {option.values.map((value) => {
                const isSelected = selectedOptions[option.option_id] === value.option_value_id
                return (
                  <div key={value.option_value_id} className="flex items-center space-x-2">
                    <RadioGroupItem
                      value={value.option_value_id.toString()}
                      id={`option-${option.option_id}-${value.option_value_id}`}
                    />
                    <Label
                      htmlFor={`option-${option.option_id}-${value.option_value_id}`}
                      className={`flex items-center justify-between w-full ${isSelected ? "font-medium text-blue-700" : ""}`}
                    >
                      <span>{value.name}</span>
                      {value.price_modifier && !isNaN(value.price_modifier) && value.price_modifier !== 0 && (
                        <span className={`text-sm font-medium ml-2 ${isSelected ? "text-blue-700" : "text-gray-600"}`}>
                          {value.price_modifier > 0 ? "+" : ""}
                          {value.price_modifier.toFixed(2)} лв.
                        </span>
                      )}
                    </Label>
                  </div>
                )
              })}
            </RadioGroup>
          )}

          {option.type === "checkbox" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {option.values.map((value) => {
                const isSelected = selectedOptions[option.option_id] === value.option_value_id
                return (
                  <div key={value.option_value_id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`option-${option.option_id}-${value.option_value_id}`}
                      checked={isSelected}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          onOptionChange(option.option_id, value.option_value_id)
                        } else {
                          onOptionChange(option.option_id, 0) // Deselect
                        }
                      }}
                    />
                    <Label
                      htmlFor={`option-${option.option_id}-${value.option_value_id}`}
                      className={`flex items-center justify-between w-full ${isSelected ? "font-medium text-blue-700" : ""}`}
                    >
                      <span>{value.name}</span>
                      {value.price_modifier && !isNaN(value.price_modifier) && value.price_modifier !== 0 && (
                        <span className={`text-sm font-medium ml-2 ${isSelected ? "text-blue-700" : "text-gray-600"}`}>
                          {value.price_modifier > 0 ? "+" : ""}
                          {value.price_modifier.toFixed(2)} лв.
                        </span>
                      )}
                    </Label>
                  </div>
                )
              })}
            </div>
          )}

          {option.type === "color" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {option.values.map((value) => {
                const colorCode = value.color_code || getColorCode(value.name)
                const isSelected = selectedOptions[option.option_id] === value.option_value_id
                return (
                  <div key={value.option_value_id} className="flex flex-col items-center space-y-1">
                    <button
                      type="button"
                      className={`w-10 h-10 rounded-full border-2 transition-all ${
                        isSelected ? "border-blue-600 ring-2 ring-blue-300" : "border-gray-300 hover:border-gray-400"
                      }`}
                      style={{ backgroundColor: colorCode }}
                      onClick={() => onOptionChange(option.option_id, value.option_value_id)}
                      aria-label={value.name}
                    />
                    <span className={`text-xs ${isSelected ? "font-medium text-blue-700" : "text-gray-600"}`}>
                      {value.name}
                    </span>
                    {value.price_modifier && !isNaN(value.price_modifier) && value.price_modifier !== 0 && (
                      <span className={`text-xs font-medium ${isSelected ? "text-blue-700" : "text-gray-600"}`}>
                        {value.price_modifier > 0 ? "+" : ""}
                        {value.price_modifier.toFixed(2)} лв.
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
