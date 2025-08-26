
"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { DollarSign, Download, ShoppingBag, Users, Calendar as CalendarIcon, List } from "lucide-react"
import { format, subMonths, getYear, startOfMonth } from "date-fns"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { useToast } from "@/hooks/use-toast"
import { useSales } from "@/hooks/use-sales"
import type { Sale } from "@/lib/types"
import { MonthlyReportTable } from "@/components/reports/monthly-report-table"
import { RecentSalesTable } from "@/components/reports/recent-sales-table"

const chartConfig = {
  sales: {
    label: "Sales",
    color: "hsl(var(--chart-1))",
  },
}

export interface MonthlyReportData {
    month: string;
    totalSales: number;
    itemsSold: number;
    topProducts: { name: string; quantity: number }[];
}

export default function ReportsPage() {
    const { toast } = useToast()
    const { sales } = useSales()

    const { totalRevenue, totalSales, salesData, newCustomers, yearlyRevenue, monthlyReportData, sortedSales } = React.useMemo(() => {
        const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
        const totalSales = sales.length;

        const salesByMonth: {[key: string]: number} = {};
        const sixMonthsAgo = subMonths(new Date(), 5);

        const currentYear = getYear(new Date());
        const yearlyRevenue = sales
            .filter(sale => getYear(new Date(sale.date)) === currentYear)
            .reduce((acc, sale) => acc + sale.total, 0);

        sales.forEach(sale => {
            const saleDate = new Date(sale.date);
            if (saleDate >= startOfMonth(sixMonthsAgo)) {
                const month = format(saleDate, 'MMM yyyy');
                if (!salesByMonth[month]) {
                    salesByMonth[month] = 0;
                }
                salesByMonth[month] += sale.total;
            }
        });
        
        const salesData = Array.from({length: 6}, (_, i) => {
            const date = subMonths(new Date(), i);
            const month = format(date, 'MMM yyyy');
            return { month, sales: salesByMonth[month] || 0 };
        }).reverse();
        
        const newCustomers = sales.length > 0 ? 1 : 0; 

        // Generate detailed monthly report data
        const monthlyReports: {[key: string]: MonthlyReportData} = {};
        sales.forEach(sale => {
            const month = format(new Date(sale.date), 'MMM yyyy');
            if(!monthlyReports[month]) {
                monthlyReports[month] = { month, totalSales: 0, itemsSold: 0, topProducts: [] };
            }
            monthlyReports[month].totalSales += sale.total;
            
            const productCounts: {[key: string]: {name: string, quantity: number}} = {};
            sale.items.forEach(item => {
                monthlyReports[month].itemsSold += item.quantity;
                if(!productCounts[item.id]) {
                    productCounts[item.id] = { name: item.name, quantity: 0 };
                }
                productCounts[item.id].quantity += item.quantity;
            });
        });

        // More robust aggregation for monthly reports
        const aggregatedReports: {[key: string]: { month: string; totalSales: number; itemsSold: number; productQuantities: {[key: string]: {name: string, quantity: number} } }} = {};
        sales.forEach(sale => {
            const month = format(new Date(sale.date), 'MMM yyyy');
            if(!aggregatedReports[month]) {
                aggregatedReports[month] = { month, totalSales: 0, itemsSold: 0, productQuantities: {} };
            }
            aggregatedReports[month].totalSales += sale.total;
            sale.items.forEach(item => {
                aggregatedReports[month].itemsSold += item.quantity;
                if(!aggregatedReports[month].productQuantities[item.id]) {
                    aggregatedReports[month].productQuantities[item.id] = { name: item.name, quantity: 0};
                }
                aggregatedReports[month].productQuantities[item.id].quantity += item.quantity;
            });
        });

        const monthlyReportData = Object.values(aggregatedReports).map(report => {
            const topProducts = Object.values(report.productQuantities)
                .sort((a,b) => b.quantity - a.quantity)
                .slice(0, 3);
            return {
                month: report.month,
                totalSales: report.totalSales,
                itemsSold: report.itemsSold,
                topProducts
            }
        }).sort((a, b) => new Date(b.month).getTime() - new Date(a.month).getTime());

        const sortedSales = [...sales].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());


        return { totalRevenue, totalSales, salesData, newCustomers, yearlyRevenue, monthlyReportData, sortedSales };

    }, [sales]);


    const handleExportCSV = () => {
        if (sales.length === 0) {
            toast({ title: "No Data", description: "There is no sales data to export." });
            return;
        }
        let csvContent = "data:text/csv;charset=utf-8,Date,Total,Payment Method,Items\n";
        sales.forEach((sale: Sale) => {
            const items = sale.items.map(item => `${item.quantity}x ${item.name}`).join(' | ');
            csvContent += `${new Date(sale.date).toLocaleString()},${sale.total},${sale.paymentMethod},"${items}"\n`;
        });
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "sales_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast({ title: "Export Successful", description: "Sales report has been downloaded as CSV." });
    }

    const handleExportPDF = () => {
        toast({ title: "Feature not available", description: "PDF export is a premium feature." });
    }

  return (
    <div className="h-full flex flex-col space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sales Reports & Analytics</h1>
          <p className="text-muted-foreground">View your sales performance and export reports.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" onClick={handleExportCSV}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
            </Button>
            <Button variant="outline" onClick={handleExportPDF}>
                <Download className="mr-2 h-4 w-4" />
                Export PDF
            </Button>
        </div>
      </header>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue (All Time)</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Kshs {totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{totalSales > 0 ? `Based on ${totalSales} sales` : 'No sales data'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue (This Year)</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Kshs {yearlyRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">For the year {getYear(new Date())}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales (All Time)</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalSales}</div>
            <p className="text-xs text-muted-foreground">Total transactions recorded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newCustomers}</div>
            <p className="text-xs text-muted-foreground">This is a placeholder value</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales Overview (Last 6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-80 w-full">
              <BarChart data={salesData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  tickFormatter={(value) => `Kshs ${value / 1000}k`}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="sales" fill="var(--color-sales)" radius={8} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

         <Card>
            <CardHeader>
                <CardTitle>Monthly Performance</CardTitle>
                <CardContent className="p-0">
                   <p className="text-sm text-muted-foreground">
                        A detailed look at your sales activity by month.
                    </p>
                </CardContent>
            </CardHeader>
            <CardContent>
                <MonthlyReportTable data={monthlyReportData} />
            </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <List className="h-5 w-5"/>
                Recent Sales
            </CardTitle>
            <CardDescription>
                A log of all individual sales transactions.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <RecentSalesTable data={sortedSales} />
        </CardContent>
      </Card>

    </div>
  )
}
