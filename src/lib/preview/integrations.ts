// Internal application ports. A future live implementation must replace these
// together and explicitly enable a separately reviewed live booking workflow.
export interface HostedCheckout {
  createSession(holdId: string): Promise<{ url: string }>;
}
export interface ReservationStore {
  hold(
    propertyId: string,
    checkIn: string,
    checkOut: string,
    expiresAt: Date,
  ): Promise<{ id: string }>;
}
export interface TransactionalEmail {
  sendReservationNotice(reservationId: string): Promise<void>;
}
export interface OwnerAuthorization {
  requireOwner(): Promise<{ id: string }>;
}

async function unconfigured(): Promise<never> {
  throw new Error(
    "Live reservation services are disabled in the booking preview.",
  );
}

export const liveIntegrations: {
  checkout: HostedCheckout;
  reservations: ReservationStore;
  email: TransactionalEmail;
  owner: OwnerAuthorization;
} = {
  checkout: { createSession: unconfigured },
  reservations: { hold: unconfigured },
  email: { sendReservationNotice: unconfigured },
  owner: { requireOwner: unconfigured },
};
