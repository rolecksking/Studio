export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Job {
  id: string;
  client: Client;
  status: 'Quote' | 'In Progress' | 'Completed' | 'Invoiced';
  lineItems: LineItem[];
  serviceFee: number;
  date: string;
}
