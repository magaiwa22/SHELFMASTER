
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import type { MonthlyReportData } from "@/app/reports/page"

interface MonthlyReportTableProps {
  data: MonthlyReportData[];
}

export function MonthlyReportTable({ data }: MonthlyReportTableProps) {
  return (
    <div className="rounded-md border max-h-96 overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Month</TableHead>
            <TableHead className="text-right">Items Sold</TableHead>
            <TableHead className="text-right">Total Sales</TableHead>
            <TableHead>Top Products</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row) => (
              <TableRow key={row.month}>
                <TableCell className="font-medium">{row.month}</TableCell>
                <TableCell className="text-right">{row.itemsSold}</TableCell>
                <TableCell className="text-right">Kshs {row.totalSales.toFixed(2)}</TableCell>
                <TableCell>
                  <div className="flex flex-col gap-1">
                    {row.topProducts.map(p => (
                       <div key={p.name} className="text-xs">
                           <Badge variant="secondary" className="mr-2">{p.quantity}x</Badge>
                           {p.name}
                       </div>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No monthly data available.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

    