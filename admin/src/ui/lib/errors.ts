/**
 * The words to show for a failure. An app's API errors extend Error with a
 * message written for people, so that message is shown as it is.
 */
export function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Something went wrong.';
}
