
"use client";

import { useState, useEffect, useContext, createContext } from 'react';
import type { Product, CartItem } from '@/lib/types';
import { useToast } from './use-toast';
import { useStockLog } from './use-stock-log';
import { db } from '@/lib/db';
import { mockProducts } from '@/lib/data';

interface ProductsContextType {
    products: Product[];
    addProduct: (product: Omit<Product, 'id' | 'imageUrl'>) => void;
    deleteProduct: (productId: string) => void;
    decreaseStock: (items: CartItem[]) => void;
    updateProductStock: (productId: string, newStock: number) => void;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);


export function ProductsProvider({ children }: { children: React.ReactNode }) {
    const { toast } = useToast();
    const [products, setProducts] = useState<Product[]>([]);
    const { addStockLogEntry } = useStockLog();


    useEffect(() => {
        async function loadProducts() {
            try {
                let productsFromDb = await db.getAll('products');
                if (productsFromDb.length === 0 && mockProducts.length > 0) {
                    await Promise.all(mockProducts.map(p => db.set('products', p)));
                    productsFromDb = await db.getAll('products');
                }
                setProducts(productsFromDb);
            } catch (error) {
                console.error("Failed to load products from IndexedDB", error);
                setProducts([]);
            }
        }
        loadProducts();
    }, []);

    const addProduct = async (product: Omit<Product, 'id' | 'imageUrl'>) => {
        const newProduct: Product = { 
            ...product, 
            id: `prod_${Date.now()}`,
            imageUrl: `https://placehold.co/300x300.png`
        };

        await db.set('products', newProduct);
        const allProducts = await db.getAll('products');
        setProducts(allProducts);

        addStockLogEntry({
            productId: newProduct.id,
            productName: newProduct.name,
            change: newProduct.stock,
            newStock: newProduct.stock,
            type: 'initial'
        });
        toast({
            title: 'Product Added',
            description: `${product.name} has been successfully added.`
        });
    };

    const deleteProduct = async (productId: string) => {
        const productName = products.find(p => p.id === productId)?.name;
        await db.delete('products', productId);
        const allProducts = await db.getAll('products');
        setProducts(allProducts);
        toast({
            title: 'Product Deleted',
            description: `${productName || 'The product'} has been deleted.`
        });
    };

    const decreaseStock = async (items: CartItem[]) => {
        const allProducts = await db.getAll('products');
        let productsToUpdate = [];

        for (const item of items) {
            const product = allProducts.find(p => p.id === item.id);
            if (product) {
                const newStock = product.stock - item.quantity;
                addStockLogEntry({
                    productId: item.id,
                    productName: item.name,
                    change: -item.quantity,
                    newStock,
                    type: 'sale'
                });
                productsToUpdate.push({ ...product, stock: newStock });
            }
        }

        await Promise.all(productsToUpdate.map(p => db.set('products', p)));
        const updatedProductsFromDb = await db.getAll('products');
        setProducts(updatedProductsFromDb);
    }

    const updateProductStock = async (productId: string, newStock: number) => {
        const product = await db.get('products', productId);
        if (product) {
            const change = newStock - product.stock;
            const updatedProduct = { ...product, stock: newStock };
            await db.set('products', updatedProduct);

            const allProducts = await db.getAll('products');
            setProducts(allProducts);

            addStockLogEntry({
                productId,
                productName: product.name,
                change,
                newStock,
                type: 'restock'
            });
            toast({
                title: "Stock Updated",
                description: `Stock for ${product.name} has been updated to ${newStock}.`
            })
        }
    }

    return (
        <ProductsContext.Provider value={{ products, addProduct, deleteProduct, decreaseStock, updateProductStock }}>
            {children}
        </ProductsContext.Provider>
    );
}


export function useProducts() {
  const context = useContext(ProductsContext);
  if (context === undefined) {
    throw new Error('useProducts must be used within a ProductsProvider');
  }
  return context;
}
