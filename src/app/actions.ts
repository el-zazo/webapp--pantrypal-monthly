'use server';

import {
  suggestEssentialItems,
  type SuggestEssentialItemsInput,
} from '@/ai/flows/suggest-essential-items';

interface SuccessResponse {
  suggestedItems: string[];
}
interface ErrorResponse {
  error: string;
}

export async function getAiSuggestions(
  input: SuggestEssentialItemsInput
): Promise<SuccessResponse | ErrorResponse> {
  try {
    const result = await suggestEssentialItems(input);
    return { suggestedItems: result.suggestedItems };
  } catch (e) {
    console.error(e);
    // This is a developer-facing error, should not be shown to the user.
    // In a real app, you would log this and return a generic error message.
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return {
      error: `Failed to get suggestions. ${errorMessage}`,
    };
  }
}
