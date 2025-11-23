'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Users, Wrench, FileText, Loader2 } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { cn } from '@/lib/utils';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { Job, Client } from '@/lib/types';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useMemo } from 'react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const jobsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, `users/${user.uid}/jobs`),
      orderBy('createdAt', 'desc'),
      limit(5)
    );
  }, [firestore, user]);
  const { data: jobs, isLoading: isLoadingJobs } = useCollection<Omit<Job, 'id' | 'client'>>(jobsQuery);

  const clientsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/clients`);
  }, [firestore, user]);
  const { data: clients, isLoading: isLoadingClients } = useCollection<Omit<Client, 'id'>>(clientsQuery);
  
  const clientsMap = useMemo(() => {
    if (!clients) return new Map();
    return new Map(clients.map(c => [c.id, c.name]));
  }, [clients]);

  const isLoading = isLoadingJobs || isLoadingClients;
  
  const recentJobs = useMemo(() => {
    if (!jobs) return [];
    return jobs.map(job => ({
      ...job,
      clientName: clientsMap.get(job.clientId) || 'Unknown Client',
      // The date is now a timestamp, format it
      date: job.createdAt && 'toDate' in job.createdAt ? format(job.createdAt.toDate(), 'yyyy-MM-dd') : 'N/A',
      // Calculate amount from line items
      amount: `$${(job.lineItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0) + (job.serviceFee || 0)).toFixed(2)}`
    }));
  }, [jobs, clientsMap]);


  return (
    <AppLayout>
      <div className="flex flex-col gap-8">
        <h1 className="font-headline text-3xl font-semibold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Total Revenue</CardTitle>
              <DollarSign className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="font-headline text-3xl font-bold">$45,231.89</div>
              <p className="text-xs text-muted-foreground">
                +20.1% from last month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Active Clients</CardTitle>
              <Users className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="font-headline text-3xl font-bold">+{clients?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                Live Data
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Jobs Completed</CardTitle>
              <Wrench className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="font-headline text-3xl font-bold">+125</div>
              <p className="text-xs text-muted-foreground">
                +12 this month
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle>Quotes Sent</CardTitle>
              <FileText className="h-5 w-5 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="font-headline text-3xl font-bold">+57</div>
              <p className="text-xs text-muted-foreground">
                +8 this month
              </p>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Recent Jobs</CardTitle>
              <CardDescription>
                An overview of your most recent jobs.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Date
                    </TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : recentJobs.length > 0 ? (
                    recentJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell>
                          <Link href={`/jobs/${job.id}`} className="font-medium hover:underline">
                            {job.clientName}
                          </Link>
                        </TableCell>
                        <TableCell>{job.jobDescription || 'N/A'}</TableCell>
                        <TableCell className="hidden md:table-cell">
                          {job.date}
                        </TableCell>
                        <TableCell className="text-right">{job.amount}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              job.status === 'Completed'
                                ? 'secondary'
                                : job.status === 'In Progress'
                                ? 'default'
                                : 'outline'
                            }
                            className={cn(
                              job.status === 'Completed' && 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
                              job.status === 'In Progress' && 'bg-blue-100 text-primary dark:bg-blue-900/50 dark:text-blue-300'
                            )}
                          >
                            {job.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                     <TableRow>
                        <TableCell colSpan={5} className="text-center">
                          No recent jobs found.
                        </TableCell>
                      </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
