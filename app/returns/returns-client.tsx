"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp, Phone, Shield, HeartHandshake, Users } from "lucide-react"

export default function ReturnsClient() {
  const [expandedPolicy, setExpandedPolicy] = useState<string | null>(null)
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null)

  const togglePolicy = (section: string) => {
    if (expandedPolicy === section) {
      setExpandedPolicy(null)
    } else {
      setExpandedPolicy(section)
    }
  }

  const toggleFaq = (section: string) => {
    if (expandedFaq === section) {
      setExpandedFaq(null)
    } else {
      setExpandedFaq(section)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="w-full flex-grow">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center text-sm">
            <Link href="/" className="text-blue-600 hover:underline">
              Home
            </Link>
            <span className="mx-2 text-gray-500">&gt;</span>
            <Link href="/help" className="text-blue-600 hover:underline">
              Help
            </Link>
            <span className="mx-2 text-gray-500">&gt;</span>
            <span className="text-gray-700">Returns</span>
          </div>
        </div>

        {/* Page Title */}
        <div className="container mx-auto px-4 pb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Returns</h1>
        </div>

        {/* Hero Section */}
        <div className="container mx-auto px-4 mb-12">
          <div className="flex flex-col md:flex-row overflow-hidden rounded-lg shadow-sm border">
            <div className="bg-blue-50 p-8 md:p-12 flex flex-col justify-center md:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                We make returns <span className="text-blue-500">easy.</span>
              </h2>
              <p className="text-lg text-gray-700 mb-6">
                Return, exchange or replace eligible items in store or by mail.
              </p>
              <div>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md">Get Started</Button>
              </div>
            </div>
            <div className="md:w-1/2">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/%7B45ABF80E-32CF-4FE5-99E9-A25AD981AE19%7D-wVn28Roa4a7dnyXBq1QQR9bzfJ5XVI.png"
                alt="Customer service representative helping a customer with returns"
                width={800}
                height={400}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Return Options */}
        <div className="container mx-auto px-4 mb-12">
          <div className="grid md:grid-cols-2 gap-6">
            {/* In Store Returns */}
            <div className="border rounded-lg p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">In Store</h3>
              <p className="text-gray-700 mb-4">
                We can refund or exchange most new, unused merchandise with receipt within 90 days of the original
                purchase date.
              </p>
            </div>

            {/* By Mail Returns */}
            <div className="border rounded-lg p-8 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">By Mail</h3>
              <p className="text-gray-700 mb-4">
                Start a return online, and we'll provide a FedEx label for eligible items. Drop your package off at any
                FedEx location.
              </p>
            </div>
          </div>
        </div>

        {/* Return Policy Timeline */}
        <div className="container mx-auto px-4 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* 24 Hours */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="border-b border-blue-200 pb-2 mb-4">
                <h3 className="text-2xl font-bold text-blue-900">24 Hours</h3>
              </div>
              <p className="text-gray-700 mb-4">You can return these items within 24 hours of purchase:</p>
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                <li>Fresh seafood (quality issues only)</li>
                <li>Live shellfish</li>
                <li>Fresh prepared foods</li>
                <li>Sushi and poke bowls</li>
              </ul>
            </div>

            {/* 7 Days */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="border-b border-blue-200 pb-2 mb-4">
                <h3 className="text-2xl font-bold text-blue-900">7 Days</h3>
              </div>
              <p className="text-gray-700 mb-4">You can return these items within 7 days of purchase:</p>
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                <li>Frozen seafood (unopened)</li>
                <li>Specialty sauces and marinades</li>
                <li>Premium spice blends</li>
                <li>Refrigerated items</li>
              </ul>
            </div>

            {/* 30 Days */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="border-b border-blue-200 pb-2 mb-4">
                <h3 className="text-2xl font-bold text-blue-900">30 Days</h3>
              </div>
              <p className="text-gray-700 mb-4">You can return these items within 30 days of purchase:</p>
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                <li>Canned and packaged goods</li>
                <li>Cooking equipment</li>
                <li>Seafood preparation tools</li>
                <li>Specialty kitchen gadgets</li>
              </ul>
            </div>

            {/* 90 Days */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="border-b border-blue-200 pb-2 mb-4">
                <h3 className="text-2xl font-bold text-blue-900">90 Days</h3>
              </div>
              <p className="text-gray-700 mb-4">You can return these items within 90 days of purchase:</p>
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                <li>Most non-food merchandise</li>
                <li>Cookbooks and guides</li>
                <li>Premium cookware</li>
                <li>Purchases made with FishPro Rewards™ Card</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Detailed Return Policy */}
        <div className="container mx-auto px-4 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Standard Return Policy */}
            <div className="border rounded-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Return Policy</h3>
              <p className="text-gray-700 mb-4">
                FishPro is committed to partnering with you to achieve your seafood and grocery needs.
              </p>
              <p className="text-gray-700 mb-4">
                If you're not completely satisfied with your FishPro purchase, simply return the merchandise to any
                FishPro store in the US.
              </p>
              <p className="text-gray-700 mb-4">
                Most new, unused merchandise can be refunded or exchanged with receipt within 90 days of the original
                purchase date, unless noted in our{" "}
                <Link href="#" className="text-blue-600 hover:underline">
                  Return Policy
                </Link>
                .
              </p>
              <p className="text-gray-700 mb-4 font-semibold">
                Purchase will be exchanged or refunded to the original method of payment, except as set forth by the
                following:
              </p>
              <p className="text-gray-700 mb-2 font-medium">Purchases made with:</p>
              <ul className="list-disc pl-5 space-y-3 text-gray-700 mb-4">
                <li>
                  Check will be refunded as In-Store Credit if within 3 days of purchase; if after 3 days, purchases may
                  be refunded in cash or In-Store Credit as determined by refund verification systems. No refund will be
                  provided if you have an outstanding bad check with FishPro as determined by check verification
                  systems.
                </li>
                <li>
                  Cash and cash equivalent exceeding $1,000 may be refunded by check sent from FishPro corporate office.
                </li>
                <li>
                  Gift card, Refund Card, Merchandise Card, In-Store Credit, or through a FishPro Branded storefront on
                  a third-party marketplace will be refunded as In-Store Credit.
                </li>
                <li>
                  FishPro Pay are credited back to the financing institution, which will handle the refund process with
                  you directly. Purchases made with FishPro Pay cannot be refunded to cash and/or In-Store Credit and do
                  not qualify for FishPro credit card Return Policy extensions.
                </li>
                <li>MyFishPro Money™ will be refunded to the digital wallet.</li>
                <li>
                  FishPro Commercial Account (FCA), MyFishPro Pro Rewards Credit Card (MFPRC), MyFishPro Rewards Credit
                  Card (MFRCC), or FishPro Business Rewards (FBR) have 365 days from the date of purchase to return the
                  product, unless noted below.
                </li>
              </ul>
              <p className="text-gray-700 mb-4">
                Written copies of FishPro's Return Policy will be provided upon request.
              </p>

              <h4 className="text-xl font-bold text-gray-900 mt-8 mb-4">No Returns Without Proof of Purchase</h4>
              <p className="text-gray-700 mb-4">FishPro does not accept returns without a valid proof of purchase.</p>
              <p className="text-gray-700 mb-4">
                We can attempt to validate your purchase using the following methods: physical or electronic receipt,
                order number, payment card or digital wallet, phone number, Pro Rewards Account or MyFishPro Rewards
                Account.
              </p>
              <p className="text-gray-700 mb-4">
                We use refund verification systems, which may require a valid picture ID (state driver's license, state
                ID card or military ID).
              </p>
              <p className="text-gray-700 mb-4">
                Visit your{" "}
                <Link href="#" className="text-blue-600 hover:underline">
                  order history
                </Link>{" "}
                to initiate a return.
              </p>
            </div>

            {/* Outlet Return Policy & Other Sections */}
            <div className="border rounded-lg p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Outlet Return Policy</h3>
              <h4 className="text-xl font-bold text-gray-900 mb-4">All Sales Are Final</h4>
              <p className="text-gray-700 mb-4">
                Except for permitted returns, all sales are final and may not be returned. The items for sale in
                FishPro's Outlet locations may have cosmetic damage or have been previously returned. Inspect your items
                thoroughly prior to purchase. Items eligible for return that were purchased from a FishPro's Outlet may
                only be returned to the same Outlet; they may not be returned to a regular FishPro's retail store or a
                different Outlet. Items purchased at a regular FishPro's store may not be returned to a FishPro Outlet.
                To receive a refund or in-store credit, you must present a valid proof of purchase with your permitted
                return.
              </p>

              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Permitted Returns</h3>
              <p className="text-gray-700 mb-4">
                FishPro's Outlet Locations will only accept returns for major appliances* items with mechanical or
                electrical damage or defects that deem the appliance non-functional. These items must be returned within
                48 hours after taking possession of the item. FishPro's Outlet Locations will not accept a return if the
                mechanical or electrical damage occurred after purchase or, if applicable, delivery. FishPro's Outlet
                Locations will not accept any other returns, including, but not limited to, returns for cosmetic
                damage/blemishes, refrigerators, freezers, washers, dryers, ranges, hoods, dishwashers, over-the-range
                microwaves, wall ovens, washer and dryer pedestals.
              </p>

              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Problems With Your Order?</h3>
              <h4 className="text-xl font-bold text-gray-900 mb-4">
                Damage Due to Shipping/Delivery, Missing Items, Shipping/Delivery Errors
              </h4>
              <p className="text-gray-700 mb-4">
                If you receive an order that arrives damaged, incomplete or in need of replacement parts, contact
                FishPro's customer care at <span className="text-blue-600">1-800-445-6937</span> within three days of
                receiving the item to report the error or damage.
              </p>

              <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-4">Defective Items</h3>
              <p className="text-gray-700 mb-4">
                Please call FishPro's Service Advantage hotline toll-free at{" "}
                <span className="text-blue-600">1-888-775-FISH</span> to set up a factory-certified service appointment
                in your home or for general assistance. If the repair is covered by the manufacturer's warranty, it will
                be repaired at no cost to you. For repairs not covered under the manufacturer's warranty, repairs may be
                offered by the technician at the customer's expense.
              </p>
              <p className="text-gray-700 mb-4">
                For warranty information related to specific products or brands, please visit the specific
                manufacturer's website. For Kobalt tools, go to{" "}
                <Link href="#" className="text-blue-600 hover:underline">
                  FishPro.com/kobaltguarantee
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {/* Expanded Return Policy and FAQ */}
        <div className="container mx-auto px-4 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Expanded Return Policy */}
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Expanded Return Policy</h3>

              {/* 24-Hour Returns */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("24hour")}
                >
                  <span className="font-semibold text-gray-900">24-Hour Returns</span>
                  {expandedPolicy === "24hour" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "24hour" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Fresh seafood products with quality issues must be returned within 24 hours of purchase. Please
                      bring your receipt and the product packaging.
                    </p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Fresh fish fillets</li>
                      <li>Live shellfish</li>
                      <li>Fresh prepared seafood items</li>
                      <li>Sushi and poke bowls</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* 7-Day Returns */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("7day")}
                >
                  <span className="font-semibold text-gray-900">7-Day Returns</span>
                  {expandedPolicy === "7day" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "7day" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>The following items can be returned within 7 days of purchase with receipt:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Frozen seafood (unopened)</li>
                      <li>Specialty sauces and marinades</li>
                      <li>Premium spice blends</li>
                      <li>Refrigerated items</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Nonrefundable Items */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("nonrefundable")}
                >
                  <span className="font-semibold text-gray-900">Nonrefundable Items</span>
                  {expandedPolicy === "nonrefundable" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "nonrefundable" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>The following items cannot be returned:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Opened or partially consumed fresh seafood</li>
                      <li>Custom-cut fish orders</li>
                      <li>Gift cards and e-gift cards</li>
                      <li>Clearance items marked as "Final Sale"</li>
                      <li>Items damaged due to improper storage or handling after purchase</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Special Order Products */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("specialorder")}
                >
                  <span className="font-semibold text-gray-900">Special Order Products Restocking Fees</span>
                  {expandedPolicy === "specialorder" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "specialorder" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>Special orders may be subject to a 15% restocking fee if returned. This includes:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Specialty imported seafood</li>
                      <li>Custom seafood platters</li>
                      <li>Bulk orders (over 10 lbs)</li>
                      <li>Special-order premium kitchen equipment</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Holiday Items */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("holiday")}
                >
                  <span className="font-semibold text-gray-900">Holiday Items</span>
                  {expandedPolicy === "holiday" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "holiday" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>Holiday-themed items and seasonal products have special return policies:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>
                        Must be returned within 30 days of purchase or 7 days after the holiday, whichever comes first
                      </li>
                      <li>Items must be in original packaging and unused</li>
                      <li>Seasonal seafood gift baskets must be returned unopened</li>
                      <li>Holiday-themed cookware and serving dishes follow the same policy</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Premium Seafood */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("premium")}
                >
                  <span className="font-semibold text-gray-900">Premium Seafood</span>
                  {expandedPolicy === "premium" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "premium" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>Premium and specialty seafood items have specific return requirements:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Must be returned within 24 hours of purchase</li>
                      <li>Quality issues must be documented with photos</li>
                      <li>Original packaging must be included</li>
                      <li>Temperature-sensitive items must be kept at proper temperature</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Kitchen Equipment */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("equipment")}
                >
                  <span className="font-semibold text-gray-900">Kitchen Equipment</span>
                  {expandedPolicy === "equipment" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "equipment" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>Seafood preparation equipment and kitchen tools:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Must be returned within 30 days in original packaging</li>
                      <li>Must be unused and in resalable condition</li>
                      <li>Electric appliances must include all parts and accessories</li>
                      <li>Manufacturer's warranty information must be included</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Outlet Sales */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("outlet")}
                >
                  <span className="font-semibold text-gray-900">Outlet Sales</span>
                  {expandedPolicy === "outlet" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "outlet" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>Items purchased at FishPro Outlet locations:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>All sales are final unless the item has a functional defect</li>
                      <li>Defective items must be returned within 48 hours</li>
                      <li>Returns must be made to the same outlet location</li>
                      <li>Valid receipt is required for all returns</li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Additional Requirements */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => togglePolicy("additional")}
                >
                  <span className="font-semibold text-gray-900">Additional Requirements</span>
                  {expandedPolicy === "additional" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedPolicy === "additional" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>Additional return requirements may apply:</p>
                    <ul className="list-disc pl-5 mt-2 space-y-1">
                      <li>Valid ID may be required for returns without a receipt</li>
                      <li>Returns over $100 may require manager approval</li>
                      <li>Seasonal items may have limited return windows</li>
                      <li>Items purchased with promotional discounts may be refunded at the discounted price</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Frequently Asked Questions */}
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h3>

              {/* Price Match */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("pricematch")}
                >
                  <span className="font-semibold text-gray-900">
                    What if I find a lower price after I make a purchase?
                  </span>
                  {expandedFaq === "pricematch" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "pricematch" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      If you find a lower price on an identical, in-stock item from FishPro or another qualifying
                      retailer within 30 days of purchase, we'll match that price. Simply bring in the ad, printout or
                      photo with the date of the lower price, your original receipt, and we'll match the price.
                    </p>
                  </div>
                )}
              </div>

              {/* Large Items */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("largeitems")}
                >
                  <span className="font-semibold text-gray-900">How do I return a large or heavy item?</span>
                  {expandedFaq === "largeitems" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "largeitems" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      For large items like commercial kitchen equipment or large appliances, please contact our customer
                      service at 1-888-775-FISH to arrange a return. We may be able to schedule a pickup for these
                      items. Please have your receipt or order number ready when you call.
                    </p>
                  </div>
                )}
              </div>

              {/* Missing Parts */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("missingparts")}
                >
                  <span className="font-semibold text-gray-900">
                    Can I request the part that was missing from my package instead of returning?
                  </span>
                  {expandedFaq === "missingparts" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "missingparts" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Yes, if your item is missing parts, you can contact our customer service at 1-888-775-FISH within
                      30 days of purchase. Please have your receipt or order number ready. We'll arrange to send you the
                      missing parts if they're available, so you won't need to return the entire item.
                    </p>
                  </div>
                )}
              </div>

              {/* Refund Time */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("refundtime")}
                >
                  <span className="font-semibold text-gray-900">
                    How long will it take for me to receive a refund once I return an item?
                  </span>
                  {expandedFaq === "refundtime" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "refundtime" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Refund processing times vary by payment method. For in-store returns, credit card refunds
                      typically appear within 3-5 business days. Debit card refunds may take 5-7 business days. For
                      returns by mail, please allow 10-14 business days from the time we receive your return for the
                      refund to process.
                    </p>
                  </div>
                )}
              </div>

              {/* Gift Returns */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("giftreturns")}
                >
                  <span className="font-semibold text-gray-900">Can I return a purchase that was a gift?</span>
                  {expandedFaq === "giftreturns" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "giftreturns" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Yes, you can return gifts purchased from FishPro. If you have a gift receipt, you can return the
                      item for store credit or exchange. Without a gift receipt, we may be able to look up the purchase
                      if it was made with a FishPro Rewards account. Returns without proof of purchase may be eligible
                      for store credit at the current selling price.
                    </p>
                  </div>
                )}
              </div>

              {/* BOGO Returns */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("bogoreturns")}
                >
                  <span className="font-semibold text-gray-900">
                    Can I return an item that was part of a Buy One, Get One (BOGO) promotion?
                  </span>
                  {expandedFaq === "bogoreturns" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "bogoreturns" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      If you return an item that was purchased as part of a BOGO promotion, both items must be returned
                      together to receive a full refund. If you only return one item, you'll receive a refund for the
                      prorated amount based on the promotion's terms. For example, if the promotion was "Buy one, get
                      one 50% off," returning just one item would result in a refund of the actual price paid for that
                      specific item.
                    </p>
                  </div>
                )}
              </div>

              {/* Exchanges */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("exchanges")}
                >
                  <span className="font-semibold text-gray-900">Can I exchange an item?</span>
                  {expandedFaq === "exchanges" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "exchanges" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Yes, you can exchange eligible items for a different size, color, or similar product of equal
                      value in-store. Simply bring the item with your receipt to any FishPro store within the eligible
                      return period. For online exchanges, you'll need to return the original item and place a new
                      order, as direct exchanges are not available for online purchases.
                    </p>
                  </div>
                )}
              </div>

              {/* Marketplace Returns */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("marketplace")}
                >
                  <span className="font-semibold text-gray-900">Can I return a third-party marketplace order?</span>
                  {expandedFaq === "marketplace" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "marketplace" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Items purchased from third-party sellers on the FishPro Marketplace have their own return
                      policies, which may differ from FishPro's standard policy. Please check the seller's return policy
                      on the product page or in your order confirmation. Most marketplace returns must be initiated
                      through your FishPro account under "Order History." FishPro stores cannot accept returns of items
                      purchased from third-party marketplace sellers.
                    </p>
                  </div>
                )}
              </div>

              {/* Mail Returns */}
              <div className="border-b border-gray-200 py-4">
                <button
                  className="w-full flex justify-between items-center text-left"
                  onClick={() => toggleFaq("mailreturns")}
                >
                  <span className="font-semibold text-gray-900">Can I mail back a return?</span>
                  {expandedFaq === "mailreturns" ? (
                    <ChevronUp className="text-blue-600" />
                  ) : (
                    <ChevronDown className="text-blue-600" />
                  )}
                </button>
                {expandedFaq === "mailreturns" && (
                  <div className="mt-4 pl-4 text-gray-700">
                    <p>
                      Yes, for most non-perishable items purchased online, you can return them by mail. Start a return
                      through your FishPro account under "Order History" or contact customer service. We'll provide a
                      prepaid return shipping label for eligible items. Pack the items securely in their original
                      packaging if possible, include the return form, and drop off the package at any FedEx location.
                      Perishable food items cannot be returned by mail for food safety reasons.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Get in Touch Section */}
        <div className="container mx-auto px-4 mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Get in Touch</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Sales */}
            <div className="border rounded-lg p-6 text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <Phone className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Sales</h3>
              <p className="text-gray-600 text-sm mb-4">8:30 a.m. - 7 p.m. ET, 7 Days a Week</p>
              <a href="tel:1-877-456-5937" className="text-blue-600 font-semibold hover:underline">
                1-877-456-5937
              </a>
            </div>

            {/* Repairs, Warranties and Protection Plans */}
            <div className="border rounded-lg p-6 text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <Shield className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Repairs, Warranties and Protection Plans</h3>
              <p className="text-gray-600 text-sm mb-4">8 a.m. - Midnight ET, 7 days a Week</p>
              <a href="tel:1-888-775-5937" className="text-blue-600 font-semibold hover:underline">
                1-888-775-5937
              </a>
            </div>

            {/* Customer Care */}
            <div className="border rounded-lg p-6 text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <HeartHandshake className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Customer Care</h3>
              <p className="text-gray-600 text-sm mb-4">8:30 a.m. - 7 p.m. ET, 7 Days a Week</p>
              <a href="tel:1-800-445-6937" className="text-blue-600 font-semibold hover:underline">
                1-800-445-6937
              </a>
            </div>

            {/* Pro Service Desk */}
            <div className="border rounded-lg p-6 text-center">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 p-4 rounded-full">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Pro Service Desk</h3>
              <p className="text-gray-600 text-sm mb-4">8:30 a.m. - 6:30 p.m. ET, 7 Days a Week</p>
              <a href="tel:1-844-659-4726" className="text-blue-600 font-semibold hover:underline">
                1-844-659-4726
              </a>
            </div>
          </div>
        </div>

        {/* App Download Banner */}
        <div className="container mx-auto px-4 mb-16">
          <div className="bg-blue-50 p-6 md:p-8 rounded-lg flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center mb-6 md:mb-0">
              <div className="w-16 h-16 mr-4 flex-shrink-0">
                <Image
                  src="/placeholder.svg?height=64&width=64"
                  alt="FishPro App Icon"
                  width={64}
                  height={64}
                  className="rounded-xl"
                />
              </div>
              <div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900">
                  Download the FishPro app for an <span className="text-blue-500">even faster experience.</span>
                </h3>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="#" className="block">
                <Image
                  src="/placeholder.svg?height=40&width=120"
                  alt="Download on the App Store"
                  width={120}
                  height={40}
                />
              </Link>
              <Link href="#" className="block">
                <Image src="/placeholder.svg?height=40&width=120" alt="Get it on Google Play" width={120} height={40} />
              </Link>
              <div className="hidden md:block">
                <Image src="/placeholder.svg?height=80&width=80" alt="QR Code" width={80} height={80} />
              </div>
            </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="container mx-auto px-4 mb-16">
          <div className="bg-red-600 text-white rounded-lg p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">Need More Help?</h3>
            <p className="mb-6">
              Our customer service team is ready to assist you with any questions about returns or exchanges.
            </p>
            <Button className="bg-white text-red-600 hover:bg-gray-100 px-6 py-2 rounded-md">Contact Us</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
