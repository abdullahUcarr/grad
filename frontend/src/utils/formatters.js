export const formatCurrency = (amount) =>
  new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
  }).format(amount || 0);

export const formatTitleCase = (text) =>
  text
    ? text
        .trim()
        .split(/\s+/)
        .map(
          (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        )
        .join(" ")
    : "";

export const formatDateTime = (timestamp) =>
  timestamp ? new Date(timestamp).toLocaleString("tr-TR") : "-";

export const formatShortId = (value) =>
  value ? `${value.substring(0, 8)}...` : "-";