// Implemented the generatePromoSuggestion flow with input and output schemas and a prompt to suggest relevant promotional offers.
'use server';
/**
 * @fileOverview An AI agent that suggests relevant promotional offers based on the current transaction, time of day, and seasonal trends.
 *
 * - generatePromoSuggestion - A function that generates promotional offer suggestions.
 * - GeneratePromoSuggestionInput - The input type for the generatePromoSuggestion function.
 * - GeneratePromoSuggestionOutput - The return type for the generatePromoSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePromoSuggestionInputSchema = z.object({
  transactionDetails: z
    .string()
    .describe('Details of the current transaction, including items and quantities.'),
  timeOfDay: z.string().describe('The current time of day (e.g., morning, afternoon, evening).'),
  seasonalTrends: z.string().describe('Any relevant seasonal trends or events.'),
  purchaseHistory: z.string().optional().describe('Optional: The customer purchase history.'),
});
export type GeneratePromoSuggestionInput = z.infer<typeof GeneratePromoSuggestionInputSchema>;

const GeneratePromoSuggestionOutputSchema = z.object({
  suggestedOffer: z.string().describe('A suggested promotional offer relevant to the transaction.'),
  reasoning: z.string().describe('The reasoning behind the suggested offer.'),
});
export type GeneratePromoSuggestionOutput = z.infer<typeof GeneratePromoSuggestionOutputSchema>;

export async function generatePromoSuggestion(
  input: GeneratePromoSuggestionInput
): Promise<GeneratePromoSuggestionOutput> {
  return generatePromoSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePromoSuggestionPrompt',
  input: {schema: GeneratePromoSuggestionInputSchema},
  output: {schema: GeneratePromoSuggestionOutputSchema},
  prompt: `You are a promotional offer expert.
  Based on the current transaction, time of day, and seasonal trends, suggest a relevant promotional offer that the cashier can inform the customer about.

  Consider the customer's purchase history, if provided, to make the suggestion more personalized.

  Current Transaction Details: {{{transactionDetails}}}
  Time of Day: {{{timeOfDay}}}
  Seasonal Trends: {{{seasonalTrends}}}
  Purchase History: {{{purchaseHistory}}}

  Suggest a promotional offer and explain your reasoning.
  `,
});

const generatePromoSuggestionFlow = ai.defineFlow(
  {
    name: 'generatePromoSuggestionFlow',
    inputSchema: GeneratePromoSuggestionInputSchema,
    outputSchema: GeneratePromoSuggestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
