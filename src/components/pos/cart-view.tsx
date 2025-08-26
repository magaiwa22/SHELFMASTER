
"use client";

import * as React from 'react';
import { ShoppingCart, Trash2, X, Receipt } from 'lucide-react';
import { useCart } from './cart-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '../ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
  } from "@/components/ui/dialog"
import { useToast } from '@/hooks/use-toast';
import { PromoGenerator } from './promo-generator';
import type { CartItem, PaymentMethod } from '@/lib/types';
import { useSales } from '@/hooks/use-sales';
import { useProducts } from '@/hooks/use-products';

export function CartView() {
  const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
  const { addSale } = useSales();
  const { decreaseStock } = useProducts();
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("cash");
  const [lastTransaction, setLastTransaction] = React.useState<{items: CartItem[], total: number, paymentMethod: PaymentMethod} | null>(null);
  const [isReceiptDialogOpen, setIsReceiptDialogOpen] = React.useState(false);


  const handleCheckout = () => {
    // 1. Record the sale
    addSale(cartItems, cartTotal, paymentMethod);

    // 2. Decrease stock
    decreaseStock(cartItems);

    // 3. Show success toast
    toast({
      title: "Checkout Successful!",
      description: `Payment of Kshs ${cartTotal.toFixed(2)} received via ${paymentMethod}.`,
    });

    // 4. Prepare for receipt
    setLastTransaction({ items: [...cartItems], total: cartTotal, paymentMethod });
    
    // 5. Clear the cart
    clearCart();

    // 6. Open receipt dialog
    setIsReceiptDialogOpen(true);
  }

  const printReceipt = () => {
    const printableContent = document.getElementById('receipt-content');
    if (printableContent) {
      const printWindow = window.open('', '', 'height=600,width=800');
      printWindow?.document.write('<html><head><title>Receipt</title>');
      printWindow?.document.write('<style>body { font-family: monospace; padding: 20px; } table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left;} .text-right { text-align: right; } .font-bold { font-weight: bold; }</style>');
      printWindow?.document.write('</head><body>');
      printWindow?.document.write(printableContent.innerHTML);
      printWindow?.document.write('</body></html>');
      printWindow?.document.close();
      printWindow?.focus();
      printWindow?.print();
    }
  };


  return (
    <>
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart className="h-6 w-6" />
          <span>Current Order</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        {cartItems.length > 0 ? (
          <>
            <ScrollArea className="flex-1 px-6">
              <div className="space-y-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">Kshs {item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                            const value = parseInt(e.target.value, 10);
                            updateQuantity(item.id, isNaN(value) ? 0 : value);
                        }}
                        className="w-16 h-8 text-center"
                      />
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="px-6 mt-4">
              <PromoGenerator />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
            <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                <ShoppingCart className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="font-medium text-foreground">Your cart is empty</p>
            <p className="text-sm text-muted-foreground">Add products to get started.</p>
          </div>
        )}
      </CardContent>
      {cartItems.length > 0 && (
        <CardFooter className="flex-col gap-4 p-6 bg-secondary/50">
            <div className="w-full">
                <p className="text-sm font-medium mb-2">Payment Method</p>
                <RadioGroup defaultValue="cash" onValueChange={(value: PaymentMethod) => setPaymentMethod(value)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="cash" id="cash" />
                        <Label htmlFor="cash">Cash</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="mpesa" id="mpesa" />
                        <Label htmlFor="mpesa">M-Pesa</Label>
                    </div>
                </RadioGroup>
            </div>
            <div className="w-full flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span>Kshs {cartTotal.toFixed(2)}</span>
            </div>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                  Checkout
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirm Payment</AlertDialogTitle>
                  <AlertDialogDescription>
                    Please confirm the total amount of Kshs {cartTotal.toFixed(2)} via {paymentMethod}. This action will complete the transaction.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleCheckout} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    Confirm Payment
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </CardFooter>
      )}
    </Card>

    <Dialog open={isReceiptDialogOpen} onOpenChange={setIsReceiptDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
            <DialogTitle>Transaction Complete</DialogTitle>
            <DialogDescription>
                Generate a receipt for the last transaction.
            </DialogDescription>
            </DialogHeader>
            <div className="hidden">
              {lastTransaction && (
                  <div id="receipt-content">
                    <h2>Receipt</h2>
                    <p>Date: {new Date().toLocaleString()}</p>
                    <p>Payment Method: {lastTransaction.paymentMethod}</p>
                    <hr />
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lastTransaction.items.map(item => (
                                <tr key={item.id}>
                                    <td>{item.name}</td>
                                    <td>{item.quantity}</td>
                                    <td className="text-right">{item.price.toFixed(2)}</td>
                                    <td className="text-right">{(item.price * item.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <hr />
                    <p className="font-bold text-right">Total: Kshs {lastTransaction.total.toFixed(2)}</p>
                    <p className="text-center">Thank you for your purchase!</p>
                  </div>
              )}
            </div>
            <Button onClick={printReceipt} disabled={!lastTransaction}>
                <Receipt className="mr-2 h-4 w-4" />
                Print Receipt
            </Button>
        </DialogContent>
    </Dialog>
    </>
  );
}
