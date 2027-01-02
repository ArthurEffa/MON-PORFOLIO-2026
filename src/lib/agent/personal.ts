// What the visitor may have written about themselves, as far as it can be recognised.
export const withoutContact = (text: string) => text
  .replace(/\S+@\S+/g, "[e-mail]")
  .replace(/(https?:\/\/|www\.)\S+/gi, "[lien]")
  .replace(/\+?\d(?:[ .\-/()]*\d){6,}/g, "[numéro]");
export const hasContact = (text: string) => withoutContact(text) !== text;
