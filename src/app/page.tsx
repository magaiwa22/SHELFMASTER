
"use client"

import * as React from "react"
import { Search } from "lucide-react"
import { useRouter } from "next/navigation"

import { useProducts } from "@/hooks/use-products"
import type { Product } from "@/lib/types"
import { Input } from "@/components/ui/input"
import { ProductCard } from "@/components/pos/product-card"
import { CartView } from "@/components/pos/cart-view"
import { CartProvider } from "@/components/pos/cart-provider"
import { useAuth } from "@/hooks/use-auth"

export default function POSPage() {
  const { products: allProducts } = useProducts()
  const [filteredProducts, setFilteredProducts] = React.useState<Product[]>(allProducts)
  const [searchTerm, setSearchTerm] = React.useState("")
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);


  React.useEffect(() => {
    const filtered = allProducts.filter((product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    setFilteredProducts(filtered)
  }, [searchTerm, allProducts])
  
  if (loading || !user) {
    return <div className="flex justify-center items-center h-full">Loading...</div>;
  }

  return (
    <CartProvider>
      <div className="h-full flex flex-col">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">Point of Sale</h1>
          <p className="text-muted-foreground">Select products and complete transactions.</p>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
          <div className="lg:col-span-2 h-full flex flex-col">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                className="pl-10 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {filteredProducts.length === 0 && (
                 <div className="flex flex-col items-center justify-center h-64 border border-dashed rounded-lg">
                    <p className="text-muted-foreground">No products found.</p>
                 </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-1 h-full flex flex-col">
            <CartView />
          </div>
        </div>
      </div>
    </CartProvider>
  )
}
