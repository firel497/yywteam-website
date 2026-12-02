export async function copyFieldValue(input: HTMLInputElement | HTMLTextAreaElement) {
  const initialFocus = document.activeElement;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(input.value);
      return true;
    } catch {
      // Embedded browsers can advertise the API while disallowing writes.
    }
  }
  if (document.activeElement !== initialFocus) return false;
  input.focus({ preventScroll: true });
  input.select();
  try {
    if (!document.execCommand("copy")) return false;
    if (initialFocus instanceof HTMLButtonElement) initialFocus.focus({ preventScroll: true });
    return true;
  } catch {
    return false;
  }
}

export const copyContactNumber = copyFieldValue;
