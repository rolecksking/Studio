import type { Client, Job } from './types';

export const clients: Client[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '123-456-7890',
    address: '123 Main St, Anytown, USA',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    phone: '098-765-4321',
    address: '456 Oak Ave, Anytown, USA',
  },
  {
    id: '3',
    name: 'Bob Johnson',
    email: 'bob.j@example.com',
    phone: '555-555-5555',
    address: '789 Pine Ln, Anytown, USA',
  },
];

export const recentJobs: {
  id: string;
  client: { name: string; email: string };
  type: string;
  date: string;
  amount: string;
  status: 'Completed' | 'In Progress' | 'Quote Sent';
}[] = [
  {
    id: 'JOB-001',
    client: { name: 'Alice Williams', email: 'alice.w@email.com' },
    type: 'Leaky Faucet Repair',
    date: '2023-10-26',
    amount: '$150.00',
    status: 'Completed',
  },
  {
    id: 'JOB-002',
    client: { name: 'Michael Brown', email: 'michael.b@email.com' },
    type: 'Drain Cleaning',
    date: '2023-10-25',
    amount: '$200.00',
    status: 'In Progress',
  },
  {
    id: 'JOB-003',
    client: { name: 'Emily Davis', email: 'emily.d@email.com' },
    type: 'Water Heater Install',
    date: '2023-10-24',
    amount: '$1,200.00',
    status: 'Quote Sent',
  },
  {
    id: 'JOB-004',
    client: { name: 'David Garcia', email: 'david.g@email.com' },
    type: 'Pipe Replacement',
    date: '2023-10-22',
    amount: '$750.00',
    status: 'Completed',
  },
  {
    id: 'JOB-005',
    client: { name: 'Sarah Martinez', email: 'sarah.m@email.com' },
    type: 'Toilet Repair',
    date: '2023-10-21',
    amount: '$175.00',
    status: 'Completed',
  },
];
