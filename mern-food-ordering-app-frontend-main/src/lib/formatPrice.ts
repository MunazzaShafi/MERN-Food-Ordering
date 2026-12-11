export const formatRs = (paisa: number) => {
  // Order total is empty until the Stripe webhook marks the order as paid
  if (!Number.isFinite(paisa)) return "—";

  return `Rs ${(paisa / 100).toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
};