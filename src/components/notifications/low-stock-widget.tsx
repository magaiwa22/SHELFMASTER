"use client"

import * as React from 'react';
import { Bell, ShoppingCart, AlertTriangle } from 'lucide-react';
import { useProducts } from '@/hooks/use-products';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';

const LOW_STOCK_THRESHOLD = 20;

export function LowStockNotification() {
  const { products } = useProducts();
  const [lowStockProducts, setLowStockProducts] = React.useState<typeof products>([]);

  React.useEffect(() => {
    const filtered = products.filter(p => p.stock <= LOW_STOCK_THRESHOLD);
    setLowStockProducts(filtered);
  }, [products]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {lowStockProducts.length > 0 && (
            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
              {lowStockProducts.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Low Stock Alerts</h4>
            <p className="text-sm text-muted-foreground">
              Products that need restocking soon.
            </p>
          </div>
          <Separator />
          <div className="grid gap-2">
            {lowStockProducts.length > 0 ? (
                lowStockProducts.map(product => (
                    <div key={product.id} className="flex items-start gap-4">
                        <div className="bg-yellow-100 dark:bg-yellow-900/50 p-2 rounded-full">
                            <AlertTriangle className="h-4 w-4 text-yellow-500 dark:text-yellow-400" />
                        </div>
                        <div className="grid gap-1">
                            <p className="text-sm font-medium">{product.name}</p>
                            <p className="text-sm text-muted-foreground">
                                Only <span className="font-bold text-destructive">{product.stock}</span> units left.
                            </p>
                        </div>
                         <Button variant="outline" size="sm" className="ml-auto">Request</Button>
                    </div>
                ))
            ) : (
                <div className="flex flex-col items-center justify-center text-center py-4">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                        <ShoppingCart className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <p className="text-sm font-medium">No low stock items</p>
                    <p className="text-xs text-muted-foreground">Inventory is looking good!</p>
                </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
