
"use client";

import Image from 'next/image';
import { PlusCircle, Ban } from 'lucide-react';
import type { Product } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useCart } from './cart-provider';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock <= 0;

  return (
    <Card className={cn("overflow-hidden transition-all duration-300 flex flex-col", !isOutOfStock && "hover:shadow-lg hover:-translate-y-1", isOutOfStock && "opacity-60 bg-secondary")}>
      <CardHeader className="p-0">
        <div className="aspect-square relative">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                className="object-cover"
                data-ai-hint={product['data-ai-hint']}
              />
            )}
            {isOutOfStock && (
                 <Badge variant="destructive" className="absolute top-2 left-2">Out of Stock</Badge>
            )}
        </div>
      </CardHeader>
      <CardContent className="p-3 flex-1">
        <CardTitle className="text-base font-medium leading-tight truncate">
          {product.name}
        </CardTitle>
      </CardContent>
      <CardFooter className="p-3 pt-0 flex justify-between items-center">
        <p className="font-semibold text-foreground">
          Kshs {product.price.toFixed(2)}
        </p>
        <Button size="sm" variant="outline" onClick={() => addToCart(product)} disabled={isOutOfStock}>
            {isOutOfStock ? (
                <Ban className="mr-2 h-4 w-4" />
            ) : (
                <PlusCircle className="mr-2 h-4 w-4" />
            )}
          {isOutOfStock ? "Unavailable" : "Add"}
        </Button>
      </CardFooter>
    </Card>
  );
}
