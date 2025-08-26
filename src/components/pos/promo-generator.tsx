"use client";

import * as React from 'react';
import { Wand2, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { useCart } from './cart-provider';
import { getPromoSuggestionAction } from '@/app/actions';

const promoFormSchema = z.object({
  seasonalTrends: z.string().min(1, 'Please enter a seasonal trend.'),
});

type PromoFormValues = z.infer<typeof promoFormSchema>;

interface Suggestion {
  suggestedOffer: string;
  reasoning: string;
}

export function PromoGenerator() {
  const [suggestion, setSuggestion] = React.useState<Suggestion | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { cartItems } = useCart();
  const [timeOfDay, setTimeOfDay] = React.useState('');

  React.useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) setTimeOfDay('morning');
    else if (hours < 18) setTimeOfDay('afternoon');
    else setTimeOfDay('evening');
  }, []);

  const form = useForm<PromoFormValues>({
    resolver: zodResolver(promoFormSchema),
    defaultValues: { seasonalTrends: '' },
  });

  async function onSubmit(data: PromoFormValues) {
    if(cartItems.length === 0) {
        toast({
            variant: "destructive",
            title: "Cart is empty",
            description: "Please add items to the cart to get a promo suggestion.",
        });
        return;
    }

    setIsLoading(true);
    setSuggestion(null);

    const transactionDetails = cartItems
      .map((item) => `${item.quantity}x ${item.name}`)
      .join(', ');

    try {
      const result = await getPromoSuggestionAction({
        ...data,
        transactionDetails,
        timeOfDay,
      });

      if (result.success && result.data) {
        setSuggestion(result.data);
      } else {
        toast({
            variant: "destructive",
            title: "Error",
            description: result.error || "Failed to generate suggestion.",
        });
      }
    } catch (error) {
       toast({
            variant: "destructive",
            title: "Error",
            description: "An unexpected error occurred.",
        });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="bg-card/50">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
            <Wand2 className="text-accent"/>
            AI Promo Suggestion
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="seasonalTrends"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Seasonal Trends / Events</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Summer, Christmas" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="mr-2 h-4 w-4" />
              )}
              Generate Suggestion
            </Button>
          </form>
        </Form>
        {suggestion && (
          <Alert className="mt-4 border-accent">
            <Wand2 className="h-4 w-4 !text-accent" />
            <AlertTitle className="text-accent">Suggested Offer</AlertTitle>
            <AlertDescription>
                <p className="font-semibold">{suggestion.suggestedOffer}</p>
                <p className="text-xs mt-1">{suggestion.reasoning}</p>
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
