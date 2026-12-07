import type { DateRange } from "./dates";

export type Tax = {
  label: string;
  basisPoints: number;
  taxable: { accommodation: boolean; cleaning: boolean };
};

export type PreviewConfig = {
  currency: "USD";
  nightlyCents: number;
  cleaningCents: number;
  minimumNights: number;
  opensOn: string;
  timezone: string;
  cancellation: "Non-refundable";
  taxes: readonly Tax[];
  blockedDates: readonly DateRange[];
};

export const bumblyBooking: PreviewConfig = {
  currency: "USD",
  nightlyCents: 25000,
  cleaningCents: 3000,
  minimumNights: 2,
  opensOn: "2026-12-10",
  timezone: "America/New_York",
  cancellation: "Non-refundable",
  // Confirm whether cleaning is taxable for each jurisdiction before live activation.
  taxes: [
    {
      label: "Maryland sales and use tax",
      basisPoints: 600,
      taxable: { accommodation: true, cleaning: true },
    },
    {
      label: "Garrett County accommodation tax",
      basisPoints: 800,
      taxable: { accommodation: true, cleaning: true },
    },
  ],
  blockedDates: [],
};
