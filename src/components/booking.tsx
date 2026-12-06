import { ShieldCheck } from "lucide-react";

export function BookingWidget() {
  return (
    <section id="booking" className="booking-panel">
      <p className="eyebrow">YOUR STAY</p>
      <h2>A stay to look forward to.</h2>
      <span className="status-label">Demonstration property</span>
      <p>This sample listing is for exploring Cabinly’s collection.</p>
      <button disabled className="button">
        Reservations not yet open
      </button>
      <div className="booking-note">
        <ShieldCheck size={18} /> Payment and reservation services are
        disconnected.
      </div>
    </section>
  );
}
