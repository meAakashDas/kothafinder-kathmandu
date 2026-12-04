export function formatNPR(amount) {
  if (amount === null || amount === undefined || amount === "") {
    return "NPR 0";
  }
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) ? Math.round(numeric) : 0;
  return `NPR ${safeValue.toLocaleString("en-US")}`;
}

export function formatDate(value) {
  if (!value) {
    return "-";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
