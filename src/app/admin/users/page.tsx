"use client"

import * as React from 'react';
import { PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUsers } from '@/hooks/use-users'; 
import { AddUserDialog } from '@/components/admin/add-user-dialog'; 
import { UserDataTable } from '@/components/admin/users-table'; 
import { columns } from '@/components/admin/user-columns';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

export default function UsersPage() {
  const { users, addUser, deleteUser } = useUsers();
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, loading, router]);


  if (loading || !user || user.role !== 'admin') {
      return <div className="flex justify-center items-center h-full">Loading...</div>;
  }

  return (
    <div className="h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">User Management</h1>
          <p className="text-muted-foreground">Create and manage system users.</p>
        </div>
        <AddUserDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          addUser={addUser}
        >
          <Button onClick={() => setIsDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add User
          </Button>
        </AddUserDialog>
      </header>
      <div className="flex-1">
        <UserDataTable columns={columns({ deleteUser })} data={users} />
      </div>
    </div>
  );
}
