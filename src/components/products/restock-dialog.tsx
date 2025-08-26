"use client"

import * as React from 'react'
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Product } from '@/lib/types'

const restockSchema = z.object({
  newStock: z.coerce.number().int().min(0, "Stock cannot be negative."),
})

type RestockFormValues = z.infer<typeof restockSchema>;

interface RestockDialogProps {
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product;
  updateProductStock: (productId: string, newStock: number) => void;
}

export function RestockDialog({ children, open, onOpenChange, product, updateProductStock }: RestockDialogProps) {
  const form = useForm<RestockFormValues>({
    resolver: zodResolver(restockSchema),
    defaultValues: {
        newStock: product.stock
    }
  })

  React.useEffect(() => {
    if(open) {
        form.reset({ newStock: product.stock });
    }
  }, [open, form, product.stock])

  const onSubmit = (data: RestockFormValues) => {
    updateProductStock(product.id, data.newStock);
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        {children}
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Restock: {product.name}</DialogTitle>
          <DialogDescription>
            Update the stock quantity for this product. Current stock is {product.stock}.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField
                    control={form.control}
                    name="newStock"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>New Stock Quantity</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="e.g., 150" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit">Update Stock</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
