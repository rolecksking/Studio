'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ImageIcon, Mic, Sparkles, Trash2, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { voiceToText } from '@/ai/flows/voice-to-text-job-description';
import { analyzeImageForIssues } from '@/ai/flows/image-analysis-for-issue-identification';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Badge } from '../ui/badge';
import { useCollection, useUser, useFirestore, useMemoFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import type { Client } from '@/lib/types';
import { useRouter } from 'next/navigation';


const lineItemSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  quantity: z.coerce.number().min(0.1, 'Quantity must be positive.'),
  unitPrice: z.coerce.number().min(0, 'Unit price cannot be negative.'),
});

const formSchema = z.object({
  clientId: z.string().min(1, 'Please select a client.'),
  jobDescription: z.string().optional(),
  lineItems: z.array(lineItemSchema).min(1, "Please add at least one line item."),
  serviceFee: z.coerce.number().min(0).optional(),
});

type NewJobFormValues = z.infer<typeof formSchema>;

const fileToDataUri = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export function NewJobForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{
    possibleIssues: string[];
    suggestedMaterials: string[];
  } | null>(null);

  const { user } = useUser();
  const firestore = useFirestore();

  const clientsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, `users/${user.uid}/clients`);
  }, [firestore, user]);

  const { data: clients, isLoading: isLoadingClients } = useCollection<Omit<Client, 'id'>>(clientsQuery);
  
  const form = useForm<NewJobFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientId: '',
      jobDescription: '',
      lineItems: [{ description: 'Labor', quantity: 1, unitPrice: 75 }],
      serviceFee: 25,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'lineItems',
  });

  const handleVoiceSubmit = async () => {
    setIsVoiceLoading(true);
    try {
      // In a real app, you would use a library like MediaRecorder to get audio data.
      // Here, we simulate it by using a placeholder.
      toast({
        title: 'Recording in progress...',
        description: 'Using placeholder audio for demonstration.',
      });
      // This is a placeholder for a silent audio file data URI
      const mockAudioDataUri = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
      const result = await voiceToText({ audioDataUri: mockAudioDataUri });
      form.setValue('jobDescription', result.jobDescription);
      toast({
        title: 'Success!',
        description: 'Job description populated from voice input.',
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Voice-to-Text Failed',
        description: 'Could not process audio. Please try again.',
      });
    } finally {
      setIsVoiceLoading(false);
    }
  };

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setIsImageLoading(true);
      setAiAnalysis(null);
      const dataUri = await fileToDataUri(file);
      setImagePreview(dataUri);
      try {
        const result = await analyzeImageForIssues({ imageDataUri: dataUri });
        setAiAnalysis(result);
        toast({
          title: 'Image Analysis Complete',
          description: 'AI has identified issues and suggested materials.',
        });
      } catch (error) {
        console.error(error);
        toast({
          variant: 'destructive',
          title: 'Image Analysis Failed',
          description: 'Could not analyze image. Please try again.',
        });
        setImagePreview(null);
      } finally {
        setIsImageLoading(false);
      }
    }
  };
  
  const addSuggestedMaterial = (material: string) => {
    append({ description: material, quantity: 1, unitPrice: 0 });
    toast({ description: `Added "${material}" to line items.` });
  };

  const { subtotal } = form.watch('lineItems').reduce(
    (acc, item) => {
      const itemTotal = (item.quantity || 0) * (item.unitPrice || 0);
      acc.subtotal += itemTotal;
      return acc;
    },
    { subtotal: 0 }
  );

  const serviceFee = form.watch('serviceFee') || 0;
  const grandTotal = subtotal + serviceFee;

  function onSubmit(values: NewJobFormValues) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to create a job.' });
      return;
    }
    const jobsCollectionRef = collection(firestore, `users/${user.uid}/jobs`);
    addDocumentNonBlocking(jobsCollectionRef, {
        ...values,
        status: 'Quote',
        createdAt: serverTimestamp(),
    });

    toast({
      title: 'Quote Generated!',
      description: 'The quote has been created successfully.',
    });
    router.push('/');
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="flex items-center justify-between">
            <h1 className="font-headline text-3xl font-semibold">New Job Quote</h1>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="animate-spin" /> : "Generate Quote" }
            </Button>
        </div>

        {/* Client & Description */}
        <Card>
          <CardHeader>
            <CardTitle>Client and Job Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Client</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isLoadingClients}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a client" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {isLoadingClients && <SelectItem value="loading" disabled>Loading clients...</SelectItem>}
                      {clients && clients.filter(c => !(c as any).placeholder).map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name} - {client.address}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="jobDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Leaky pipe under the kitchen sink, running toilet in the master bathroom."
                      {...field}
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* AI Assistants */}
        <Card>
          <CardHeader>
            <CardTitle>AI Assistants</CardTitle>
            <CardDescription>
              Use voice or image to speed up job entry.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <FormLabel>Describe Job by Voice</FormLabel>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleVoiceSubmit}
                disabled={isVoiceLoading}
              >
                {isVoiceLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mic className="mr-2 h-4 w-4" />
                )}
                {isVoiceLoading ? 'Processing...' : 'Start Recording'}
              </Button>
              <FormDescription>
                Transcribe a client call or voice memo.
              </FormDescription>
            </div>
            <div className="space-y-2">
              <FormLabel htmlFor="image-upload">Analyze Issue from Image</FormLabel>
              <div className="relative">
                <Button asChild variant="outline" className="w-full">
                  <label htmlFor="image-upload" className="cursor-pointer">
                    {isImageLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <ImageIcon className="mr-2 h-4 w-4" />
                    )}
                    {isImageLoading ? 'Analyzing...' : 'Upload Image'}
                  </label>
                </Button>
                <Input
                  id="image-upload"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handleImageChange}
                  disabled={isImageLoading}
                />
              </div>
              <FormDescription>
                AI will identify issues and suggest materials.
              </FormDescription>
            </div>
            {(imagePreview || aiAnalysis) && (
              <div className="md:col-span-2 space-y-4">
                <Separator/>
                <div className="grid md:grid-cols-2 gap-4">
                  {imagePreview && (
                    <div className="space-y-2">
                       <FormLabel>Image Preview</FormLabel>
                       <div className="relative aspect-video w-full overflow-hidden rounded-md border">
                         <img src={imagePreview} alt="Plumbing issue preview" className="object-cover w-full h-full" />
                         <Button type="button" size="icon" variant="destructive" className="absolute top-2 right-2 h-6 w-6" onClick={() => {setImagePreview(null); setAiAnalysis(null);}}>
                           <X className="h-4 w-4" />
                         </Button>
                       </div>
                    </div>
                  )}
                  {aiAnalysis && (
                     <Alert>
                        <Sparkles className="h-4 w-4" />
                        <AlertTitle className="font-headline">AI Analysis Results</AlertTitle>
                        <AlertDescription className="space-y-3">
                          <div>
                            <p className="font-semibold text-foreground">Possible Issues:</p>
                            <ul className="list-disc list-inside">
                              {aiAnalysis.possibleIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                            </ul>
                          </div>
                           <div>
                            <p className="font-semibold text-foreground">Suggested Materials:</p>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {aiAnalysis.suggestedMaterials.map((material, i) => (
                                <Badge key={i} variant="secondary" className="cursor-pointer hover:bg-accent" onClick={() => addSuggestedMaterial(material)}>
                                  {material}
                                </Badge>
                              ))}
                            </div>
                           </div>
                        </AlertDescription>
                      </Alert>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Line Items */}
        <Card>
          <CardHeader>
            <CardTitle>Quote Line Items</CardTitle>
            <CardDescription>
              Add materials, labor, and other charges.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              {fields.map((item, index) => (
                <div key={item.id} className="flex flex-col md:flex-row gap-2 items-start">
                  <div className="grid grid-cols-1 md:grid-cols-[2fr,1fr,1fr] gap-2 flex-1 w-full">
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.description`}
                      render={({ field }) => (
                        <FormItem>
                          {index === 0 && <FormLabel>Description</FormLabel>}
                          <FormControl>
                            <Input placeholder="e.g., PVC Pipe 1/2 inch" {...field} />
                          </FormControl>
                          <FormMessage className="md:hidden" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          {index === 0 && <FormLabel>Quantity</FormLabel>}
                          <FormControl>
                            <Input type="number" placeholder="1" {...field} />
                          </FormControl>
                          <FormMessage className="md:hidden" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.unitPrice`}
                      render={({ field }) => (
                        <FormItem>
                          {index === 0 && <FormLabel>Unit Price ($)</FormLabel>}
                          <FormControl>
                            <Input type="number" placeholder="10.00" {...field} />
                          </FormControl>
                          <FormMessage className="md:hidden" />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className={index === 0 ? "pt-8" : ""}>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => remove(index)}
                      disabled={fields.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Remove item</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
            >
              Add Item
            </Button>
          </CardContent>
          <CardFooter className="flex-col items-stretch gap-4 border-t pt-6">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <FormField
              control={form.control}
              name="serviceFee"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <FormLabel className="flex-1">Service Fee</FormLabel>
                  <div className="relative max-w-[100px]">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                    <FormControl>
                      <Input type="number" className="pl-6" placeholder="25.00" {...field} />
                    </FormControl>
                  </div>
                </FormItem>
              )}
            />
            <Separator />
            <div className="flex justify-between text-lg font-semibold">
              <span className="font-headline">Total</span>
              <span>${grandTotal.toFixed(2)}</span>
            </div>
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
