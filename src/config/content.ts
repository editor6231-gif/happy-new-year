export interface WishesContent {
  happiness: string;
  adventures: string;
  dreams: string;
  success: string;
}

export interface GreetingContent {
  recipientName: string;
  welcomeGreeting: string;
  welcomeMessage: string;
  freshBeginningMessage: string;
  wishes: WishesContent;
  giftCardMessage: string;
  personalGreeting: string;
  personalLetter: string;
  personalSignature: string;
  finalCelebrationMessage: string;
}

/**
 * Single source of truth for all personal content.
 * Intentionally left empty until personal copy is added.
 * All components handle empty strings gracefully without placeholders or collapsed layouts.
 */
export const content: GreetingContent = {
  recipientName: '',
  welcomeGreeting: '',
  welcomeMessage: '',
  freshBeginningMessage: '',
  wishes: {
    happiness: '',
    adventures: '',
    dreams: '',
    success: '',
  },
  giftCardMessage: '',
  personalGreeting: '',
  personalLetter: '',
  personalSignature: '',
  finalCelebrationMessage: '',
};

/** Helper to safely check whether a personal text field has non-whitespace content. */
export function hasText(value: string | undefined | null): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
