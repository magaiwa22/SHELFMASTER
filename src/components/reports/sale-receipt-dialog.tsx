
"use client"

import * as React from "react"
import { Receipt } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table"
import type { Sale } from "@/lib/types"

interface SaleReceiptDialogProps {
  sale: Sale | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SaleReceiptDialog({
  sale,
  open,
  onOpenChange,
}: SaleReceiptDialogProps) {
  const receiptRef = React.useRef<HTMLDivElement>(null)

  const handlePrint = () => {
    const printableContent = receiptRef.current
    if (printableContent) {
      const printWindow = window.open("", "", "height=600,width=800")
      printWindow?.document.write("<html><head><title>Receipt</title>")
      // Basic styles for printing
      printWindow?.document.write(`
        <style>
          body { font-family: 'Inter', sans-serif; padding: 20px; color: #333; }
          .receipt-container { width: 100%; max-width: 320px; margin: auto; }
          h2, h3 { text-align: center; margin: 0; }
          h2 { margin-bottom: 8px; }
          hr { border: none; border-top: 1px dashed #ccc; margin: 16px 0; }
          .receipt-details { font-size: 12px; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; font-size: 12px; }
          th, td { padding: 4px 0; }
          th { text-align: left; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .total-row td { border-top: 1px solid #ccc; padding-top: 8px; font-size: 14px; }
          .footer-text { text-align: center; font-size: 12px; margin-top: 16px; }
        </style>
      `)
      printWindow?.document.write("</head><body>")
      printWindow?.document.write(printableContent.innerHTML)
      printWindow?.document.write("</body></html>")
      printWindow?.document.close()
      printWindow?.focus()
      printWindow?.print()
    }
  }

  if (!sale) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Sale Receipt</DialogTitle>
          <DialogDescription>
            Details for transaction ID: {sale.id}
          </DialogDescription>
        </DialogHeader>
        <div
          ref={receiptRef}
          className="receipt-container text-sm"
          id={`receipt-${sale.id}`}
        >
          <div className="text-center mb-4">
            <h2 className="text-lg font-bold">SHELFMASTERS</h2>
            <p className="text-xs text-muted-foreground">
              Sale Receipt
            </p>
          </div>
          <div className="receipt-details text-xs text-muted-foreground mb-2">
            <p>
              <strong>Date:</strong> {new Date(sale.date).toLocaleString()}
            </p>
            <p>
              <strong>Sale ID:</strong> {sale.id}
            </p>
            <p>
              <strong>Payment:</strong> {sale.paymentMethod}
            </p>
          </div>
          <hr className="border-dashed" />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="text-center">Qty</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sale.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {item.name}
                    <div className="text-xs text-muted-foreground">
                      @{item.price.toFixed(2)}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">{item.quantity}</TableCell>
                  <TableCell className="text-right">
                    {(item.price * item.quantity).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow className="font-bold text-base total-row">
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell className="text-right">
                  Kshs {sale.total.toFixed(2)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
          <hr className="border-dashed" />
          <p className="footer-text text-xs text-muted-foreground">
            Thank you for your purchase!
          </p>
        </div>
        <Button onClick={handlePrint}>
          <Receipt className="mr-2 h-4 w-4" />
          Print Receipt
        </Button>
      </DialogContent>
    </Dialog>
  )
}
