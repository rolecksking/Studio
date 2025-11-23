'use server';
/**
 * @fileOverview Suggest materials for identified plumbing issues based on image analysis.
 *
 * - suggestMaterialsForIssue - A function that suggests materials for a given plumbing issue.
 * - SuggestMaterialsForIssueInput - The input type for the suggestMaterialsForIssue function.
 * - SuggestMaterialsForIssueOutput - The return type for the suggestMaterialsForIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestMaterialsForIssueInputSchema = z.object({
  issue: z.string().describe('The identified plumbing issue.'),
});
export type SuggestMaterialsForIssueInput = z.infer<typeof SuggestMaterialsForIssueInputSchema>;

const SuggestMaterialsForIssueOutputSchema = z.object({
  materials: z.array(z.string()).describe('A list of suggested materials for the identified issue.'),
});
export type SuggestMaterialsForIssueOutput = z.infer<typeof SuggestMaterialsForIssueOutputSchema>;

export async function suggestMaterialsForIssue(input: SuggestMaterialsForIssueInput): Promise<SuggestMaterialsForIssueOutput> {
  return suggestMaterialsForIssueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestMaterialsForIssuePrompt',
  input: {schema: SuggestMaterialsForIssueInputSchema},
  output: {schema: SuggestMaterialsForIssueOutputSchema},
  prompt: `You are an expert plumbing assistant. Given a plumbing issue, you will suggest a list of common parts and materials needed to fix it.\n\nIssue: {{{issue}}}\n\nSuggested Materials:`,
});

const suggestMaterialsForIssueFlow = ai.defineFlow(
  {
    name: 'suggestMaterialsForIssueFlow',
    inputSchema: SuggestMaterialsForIssueInputSchema,
    outputSchema: SuggestMaterialsForIssueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
