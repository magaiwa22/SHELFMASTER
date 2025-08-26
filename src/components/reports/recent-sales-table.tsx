
"use client"

import * as React from "react"
import { MoreHorizontal, Receipt } from "lucide-react"
import { format } from "date-fns"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Sale } from "@/lib/types"
import { SaleReceiptDialog } from "./sale-receipt-dialog"

interface RecentSalesTableProps {
  data: Sale[]
}

export function RecentSalesTable({ data }: RecentSalesTableProps) {
  const [selectedSale, setSelectedSale] = React.useState<Sale | null>(null)

  return (
    <>
      <div className="rounded-md border max-h-96 overflow-y-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Sale ID</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Payment Method</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.length > 0 ? (
              data.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-mono text-xs">{sale.id}</TableCell>
                  <TableCell>{format(new Date(sale.date), "PPpp")}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{sale.paymentMethod}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    Kshs {sale.total.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedSale(sale)}
                    >
                      <Receipt className="h-4 w-4" />
                      <span className="sr-only">View Receipt</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  No sales found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <SaleReceiptDialog
        sale={selectedSale}
        open={!!selectedSale}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setSelectedSale(null)
          }
        }}
      />
    </>
  )
}
