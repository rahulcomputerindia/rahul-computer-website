export function createServiceIcon(item = {}, className = "service-icon") {
  const icon = document.createElement("span");
  icon.className = className;
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = String(item?.icon || "🧾");
  return icon;
}
