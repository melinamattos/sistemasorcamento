// Match the immutable account IDs also enforced by the database read policy.
const COMMISSION_VIEWERS = new Set([
  "fd15c4d8-b2e1-42c3-a5ee-5d08e8a0e06a",
  "64db4088-fb36-4218-937a-9c752283efba",
]);

export const canViewCommissions = (userId: string) => COMMISSION_VIEWERS.has(userId);
export const SELLERS = ["Valmir", "Fabricio", "Eduardo"];
export const formatPaymentDays = (days: string) => days.trim() ? `${days.trim()} dias` : "";

type Delivery = { fabricationDeadline?: string; installationDeadline?: string; deliveryDeadline?: string };
export function deliveryFields(quote: Delivery) {
  if (quote.fabricationDeadline !== undefined || quote.installationDeadline !== undefined) {
    return { fabricationDeadline: quote.fabricationDeadline || "", installationDeadline: quote.installationDeadline || "" };
  }
  const legacy = quote.deliveryDeadline || "";
  const match = legacy.match(/^Fabricação\s+(.+?)\s+e\s+instalação\s+(.+)$/i);
  return { fabricationDeadline: match?.[1] || legacy, installationDeadline: match?.[2] || "" };
}
export function formatDelivery(quote: Delivery) {
  const fields = deliveryFields(quote);
  return [fields.fabricationDeadline && `Fabricação: ${fields.fabricationDeadline}`, fields.installationDeadline && `Instalação: ${fields.installationDeadline}`].filter(Boolean).join(" • ");
}