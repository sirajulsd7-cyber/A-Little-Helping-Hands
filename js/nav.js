// Smooth navigation for "Book now" / "Send a request" links:
// if services are already in the basket, open the booking panel;
// otherwise scroll smoothly to #services so the customer can pick services.

import { bookingState } from "./booking-store.js";

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href="#book"]');
  if (!link) return;

  event.preventDefault();
  if (bookingState.selectedIds.length > 0) {
    document.dispatchEvent(new CustomEvent("booking:open"));
    return;
  }
  const servicesEl = document.getElementById("services");
  if (!servicesEl) return;
  servicesEl.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
});
