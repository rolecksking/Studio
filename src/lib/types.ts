import { Timestamp } from 'firebase/firestore';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Job {
  id: string;
  clientId: string;
  client: Client; // Kept for display purposes, but only clientId is stored
  jobDescription?: string;
  status: 'Quote' | 'In Progress' | 'Completed' | 'Invoiced';
  lineItems: LineItem[];
  serviceFee: number;
  createdAt: Timestamp;
}
