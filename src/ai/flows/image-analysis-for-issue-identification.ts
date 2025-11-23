'use server';
/**
 * @fileOverview Image analysis flow to identify plumbing issues and suggest materials.
 *
 * - analyzeImageForIssues - Analyzes an image to identify plumbing issues and suggest materials.
 * - AnalyzeImageForIssuesInput - The input type for the analyzeImageForIssues function.
 * - AnalyzeImageForIssuesOutput - The return type for the analyzeImageForIssues function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeImageForIssuesInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      'A photo of a plumbing issue, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
});
export type AnalyzeImageForIssuesInput = z.infer<
  typeof AnalyzeImageForIssuesInputSchema
>;

const AnalyzeImageForIssuesOutputSchema = z.object({
  possibleIssues: z
    .array(z.string())
    .describe('Possible plumbing issues identified in the image.'),
  suggestedMaterials: z
    .array(z.string())
    .describe('Suggested materials for the identified issues.'),
});
export type AnalyzeImageForIssuesOutput = z.infer<
  typeof AnalyzeImageForIssuesOutputSchema
>;

export async function analyzeImageForIssues(
  input: AnalyzeImageForIssuesInput
): Promise<AnalyzeImageForIssuesOutput> {
  return analyzeImageForIssuesFlow(input);
}

const analyzeImageForIssuesPrompt = ai.definePrompt({
  name: 'analyzeImageForIssuesPrompt',
  input: {schema: AnalyzeImageForIssuesInputSchema},
  output: {schema: AnalyzeImageForIssuesOutputSchema},
  prompt: `You are an expert plumber analyzing images to identify plumbing issues and suggest materials.

  Analyze the image provided and identify possible plumbing issues. Also, suggest materials that might be needed to fix the issues.

  Image: {{media url=imageDataUri}}

  Respond with a list of possible issues and a list of suggested materials.
  Make sure the possibleIssues and suggestedMaterials contain specific plumbing terms.
  For example, instead of "something is broken", say "pipe is leaking".
  Similarly, instead of "things to fix the break", say "PVC pipe, wrench, Teflon tape".`,
});

const analyzeImageForIssuesFlow = ai.defineFlow(
  {
    name: 'analyzeImageForIssuesFlow',
    inputSchema: AnalyzeImageForIssuesInputSchema,
    outputSchema: AnalyzeImageForIssuesOutputSchema,
  },
  async input => {
    const {output} = await analyzeImageForIssuesPrompt(input);
    return output!;
  }
);
