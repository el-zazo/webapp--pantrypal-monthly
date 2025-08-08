'use server';

/**
 * @fileOverview An AI agent that suggests essential grocery items for a monthly cooking list.
 *
 * - suggestEssentialItems - A function that suggests essential grocery items.
 * - SuggestEssentialItemsInput - The input type for the suggestEssentialItems function.
 * - SuggestEssentialItemsOutput - The return type for the suggestEssentialItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestEssentialItemsInputSchema = z.object({
  pastLists: z
    .array(z.string())
    .describe('An array of past monthly grocery lists, each as a comma separated string of items.'),
  commonEssentials: z
    .string()
    .describe('A comma separated string of common cooking essential items.'),
});
export type SuggestEssentialItemsInput = z.infer<
  typeof SuggestEssentialItemsInputSchema
>;

const SuggestEssentialItemsOutputSchema = z.object({
  suggestedItems: z
    .array(z.string())
    .describe('An array of grocery items suggested as essential.'),
});
export type SuggestEssentialItemsOutput = z.infer<
  typeof SuggestEssentialItemsOutputSchema
>;

export async function suggestEssentialItems(
  input: SuggestEssentialItemsInput
): Promise<SuggestEssentialItemsOutput> {
  return suggestEssentialItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestEssentialItemsPrompt',
  input: {schema: SuggestEssentialItemsInputSchema},
  output: {schema: SuggestEssentialItemsOutputSchema},
  prompt: `You are a helpful assistant that suggests essential grocery items for a user's monthly cooking list.

  Consider the user's past grocery lists and common cooking essentials to make your suggestions.

  Past Grocery Lists:
  {{#each pastLists}}
  - {{{this}}}
  {{/each}}

  Common Cooking Essentials: {{{commonEssentials}}}

  Suggest a list of essential grocery items, incorporating items from past lists and common essentials.  Return the list as an array of strings.
  Ensure that the returned suggestions are relevant to cooking and baking needs. Do not suggest non-grocery items.
  `,
});

const suggestEssentialItemsFlow = ai.defineFlow(
  {
    name: 'suggestEssentialItemsFlow',
    inputSchema: SuggestEssentialItemsInputSchema,
    outputSchema: SuggestEssentialItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
