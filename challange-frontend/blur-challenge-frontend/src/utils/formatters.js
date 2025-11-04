// Tarihi "HH:mm dd.MM.yyyy" formatında yerel saate göre gösterir
export function formatDateTR(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const HH = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const MM = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${HH}:${mm} ${dd}.${MM}.${yyyy}`;
}

// TL'yi iki ondalıkla gösterir, ₺ simgesiyle
export function formatTRY(value) {
  const n = Number(value ?? 0);
  return n.toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
}
