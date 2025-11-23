'use client';

import { useMemo } from 'react';
import type { Client, Job } from '@/lib/types';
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
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Loader2, Eye } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, query, where, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

export function QuoteList() {
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const quotesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
        collection(firestore, `users/${user.uid}/jobs`), 
        where('status', '==', 'Quote'),
        orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: quotes, isLoading: isLoadingQuotes } = useCollection<Omit<Job, 'id' | 'client'>>(quotesQuery);

  const clientsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/clients`);
  }, [firestore, user]);
  const { data: clients, isLoading: isLoadingClients } = useCollection<Omit<Client, 'id'>>(clientsQuery);
  
  const clientsMap = useMemo(() => {
    if (!clients) return new Map();
    return new Map(clients.map(c => [c.id, c.name]));
  }, [clients]);

  const isLoading = isLoadingQuotes || isLoadingClients;
  
  const formattedQuotes = useMemo(() => {
    if (!quotes) return [];
    return quotes.map(job => ({
      ...job,
      clientName: clientsMap.get(job.clientId) || 'Unknown Client',
      date: job.createdAt && 'toDate' in job.createdAt ? format(job.createdAt.toDate(), 'yyyy-MM-dd') : 'N/A',
      amount: `$${(job.lineItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0) + (job.serviceFee || 0)).toFixed(2)}`
    }));
  }, [quotes, clientsMap]);

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Your Quotes</CardTitle>
            <CardDescription>
              Manage your pending quotes here.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : formattedQuotes && formattedQuotes.length > 0 ? (
                formattedQuotes.map((quote) => (
                  <TableRow key={quote.id}>
                    <TableCell className="font-medium">{quote.clientName}</TableCell>
                    <TableCell>{quote.jobDescription || 'N/A'}</TableCell>
                    <TableCell className="hidden md:table-cell">{quote.date}</TableCell>
                    <TableCell className="text-right">{quote.amount}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                         <Button variant="outline" size="sm" onClick={() => router.push(`/jobs/${quote.id}`)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              aria-haspopup="true"
                              size="icon"
                              variant="ghost"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Toggle menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => router.push(`/jobs/${quote.id}`)}>
                              Edit Quote
                            </DropdownMenuItem>
                             <DropdownMenuItem>Send to Client</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center">
                    No quotes found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
