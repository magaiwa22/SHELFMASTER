
"use client"

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useProducts } from '@/hooks/use-products';
import { useStockLog } from '@/hooks/use-stock-log';
import { Product, StockLog } from '@/lib/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function StockReportPage() {
    const { products } = useProducts();
    const { stockLog } = useStockLog();
    const { user, loading } = useAuth();
    const router = useRouter();
    const { toast } = useToast();

    React.useEffect(() => {
      if (!loading && (!user || user.role !== 'admin')) {
        router.push('/login');
      }
    }, [user, loading, router]);
  
    const sortedStockLog = React.useMemo(() => {
      return [...stockLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [stockLog]);
  
    if (loading || !user || user.role !== 'admin') {
        return <div className="flex justify-center items-center h-full">Loading...</div>;
    }

    const handleExportCSV = () => {
        if (products.length === 0 && stockLog.length === 0) {
            toast({ title: "No Data", description: "There is no stock data to export." });
            return;
        }

        let csvContent = "data:text/csv;charset=utf-8,";
        
        // Current Inventory
        csvContent += "Current Inventory\n";
        csvContent += "Product,Stock,Category,Price\n";
        products.forEach((product: Product) => {
            csvContent += `${product.name},${product.stock},${product.category},${product.price}\n`;
        });

        csvContent += "\nStock History\n";
        csvContent += "Product Name,Date,Type,Change,New Stock\n";
        sortedStockLog.forEach((log: StockLog) => {
            csvContent += `${log.productName},${format(new Date(log.date), 'PPpp')},${log.type},${log.change},${log.newStock}\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "stock_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Stock report has been downloaded as CSV." });
    }

    return (
        <div className="h-full flex flex-col space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Stock Reports</h1>
                    <p className="text-muted-foreground">Monitor current inventory levels and view stock history.</p>
                </div>
                <Button variant="outline" onClick={handleExportCSV}>
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                </Button>
            </header>

            <div className="grid gap-8 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Current Inventory</CardTitle>
                        <CardDescription>A snapshot of all products and their current stock levels.</CardDescription>
                    </CardHeader>
                    <CardContent className="max-h-96 overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead className="text-right">Stock</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {products.length > 0 ? products.map(product => (
                                    <TableRow key={product.id}>
                                        <TableCell>{product.name}</TableCell>
                                        <TableCell className="text-right">
                                            {product.stock < 20 ? (
                                                <Badge variant="destructive">Low ({product.stock})</Badge>
                                            ) : (
                                                <Badge variant="secondary">{product.stock}</Badge>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="h-24 text-center">No products found.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Stock History</CardTitle>
                        <CardDescription>A log of all stock movements.</CardDescription>
                    </CardHeader>
                    <CardContent className="max-h-96 overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead className="text-right">Change</TableHead>
                                    <TableHead className="text-right">New Stock</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                               {sortedStockLog.length > 0 ? sortedStockLog.map(log => (
                                    <TableRow key={log.id}>
                                        <TableCell className="font-medium">{log.productName}</TableCell>
                                        <TableCell>{format(new Date(log.date), 'PPpp')}</TableCell>
                                        <TableCell>
                                            <Badge variant={log.type === 'sale' ? 'destructive' : log.type === 'restock' ? 'default' : 'secondary'}>
                                                {log.type}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className={`text-right font-semibold ${log.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {log.change > 0 ? `+${log.change}` : log.change}
                                        </TableCell>
                                        <TableCell className="text-right">{log.newStock}</TableCell>
                                    </TableRow>
                               )) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">No stock history.</TableCell>
                                </TableRow>
                               )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
