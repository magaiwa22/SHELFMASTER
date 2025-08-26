"use client"

import * as React from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useProducts } from '@/hooks/use-products';
import { AddProductDialog } from '@/components/products/add-product-dialog';
import { ProductDataTable } from '@/components/products/data-table';
import { columns } from '@/components/products/columns';
import { useAuth } from '@/hooks/use-auth';

export default function ProductsPage() {
  const { products, addProduct, deleteProduct, updateProductStock } = useProducts();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { user } = useAuth();

  const canManageProducts = user?.role === 'admin';

  return (
    <div className="h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Product Management</h1>
          <p className="text-muted-foreground">Add, edit, and manage your products.</p>
        </div>
        {canManageProducts && (
            <AddProductDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                addProduct={addProduct}
            >
                <Button onClick={() => setIsDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Product
                </Button>
            </AddProductDialog>
        )}
      </header>
      <div className="flex-1">
        <ProductDataTable 
            columns={columns({ 
                deleteProduct: canManageProducts ? deleteProduct : undefined,
                updateProductStock
            })} 
            data={products} 
        />
      </div>
    </div>
  );
}
