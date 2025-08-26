"use client"

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Users, ShoppingBag, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useSales } from '@/hooks/use-sales';
import { useUsers } from '@/hooks/use-users';
import { format, isToday } from 'date-fns';

export default function AdminDashboardPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { sales } = useSales();
    const { users } = useUsers();

    const { totalRevenue, totalTransactions, activeCashiers, dailyActivityData } = React.useMemo(() => {
        const totalRevenue = sales.reduce((acc, sale) => acc + sale.total, 0);
        const totalTransactions = sales.length;

        // Consider cashiers who logged in today as active
        const activeCashiers = users.filter(u => u.role === 'cashier' && u.lastLogin && isToday(new Date(u.lastLogin))).length;
        
        const salesToday = sales.filter(sale => isToday(new Date(sale.date)));

        const activityByHour: { [key: string]: { sales: number; logins: number }} = {};

        for(let i = 0; i < 24; i++) {
            const hour = format(new Date().setHours(i), 'ha');
            activityByHour[hour] = { sales: 0, logins: 0 };
        }

        salesToday.forEach(sale => {
            const hour = format(new Date(sale.date), 'ha');
            if(activityByHour[hour]) {
                activityByHour[hour].sales += 1;
            }
        });

        users.forEach(u => {
            if(u.lastLogin && isToday(new Date(u.lastLogin))) {
                const hour = format(new Date(u.lastLogin), 'ha');
                 if(activityByHour[hour]) {
                    activityByHour[hour].logins += 1;
                }
            }
        })

        const dailyActivityData = Object.entries(activityByHour).map(([name, data]) => ({ name, ...data }));


        return { totalRevenue, totalTransactions, activeCashiers, dailyActivityData };
    }, [sales, users]);

    React.useEffect(() => {
        if (!loading && (!user || user.role !== 'admin')) {
        router.push('/login');
        }
    }, [user, loading, router]);


    if (loading || !user || user.role !== 'admin') {
        return <div className="flex justify-center items-center h-full">Loading...</div>;
    }

  return (
    <div className="h-full flex flex-col space-y-8">
       <header>
          <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Monitor store activities and performance.</p>
        </header>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Kshs {totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{totalTransactions > 0 ? `Based on ${totalTransactions} sales` : 'No sales yet'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Cashiers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCashiers}</div>
            <p className="text-xs text-muted-foreground">Logged in today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTransactions}</div>
            <p className="text-xs text-muted-foreground">Total transactions recorded</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Optimal</div>
            <p className="text-xs text-muted-foreground">All systems running</p>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card>
          <CardHeader>
            <CardTitle>Cashier Activity Today</CardTitle>
            <CardDescription>Logins and sales transactions per hour.</CardDescription>
          </CardHeader>
          <CardContent className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="logins" fill="var(--color-chart-1)" name="Logins" />
                <Bar dataKey="sales" fill="var(--color-chart-2)" name="Sales" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
