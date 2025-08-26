"use server";

import { generatePromoSuggestion, GeneratePromoSuggestionInput, GeneratePromoSuggestionOutput } from '@/ai/flows/generate-promo-suggestion';
import { z } from 'zod';

const promoSchema = z.object({
  transactionDetails: z.string(),
  timeOfDay: z.string(),
  seasonalTrends: z.string(),
  purchaseHistory: z.string().optional(),
});

export async function getPromoSuggestionAction(
  data: GeneratePromoSuggestionInput
): Promise<{ success: boolean; data?: GeneratePromoSuggestionOutput; error?: string }> {
  try {
    const validatedData = promoSchema.parse(data);
    const result = await generatePromoSuggestion(validatedData);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input data.' };
    }
    console.error('Error generating promo suggestion:', error);
    return { success: false, error: 'Failed to get a suggestion from the AI model.' };
  }
}
