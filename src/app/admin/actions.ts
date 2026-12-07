"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import {
  endAdminSession,
  hasAdminSession,
  startAdminSession,
} from "@/lib/booking/admin-session";
import { bookingDatabaseUrl } from "@/lib/booking/database";
import { processInvoiceVoidJobs } from "@/lib/booking/invoice-void-worker";
import {
  confirmReservation,
  deleteReservation,
} from "@/lib/booking/reservations";

export async function signIn(form: FormData) {
  const signedIn = await startAdminSession(
    String(form.get("username") ?? ""),
    String(form.get("password") ?? ""),
  );
  redirect(signedIn ? "/admin" : "/admin?result=login");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin");
}

async function reservationId(form: FormData) {
  if (!(await hasAdminSession())) redirect("/admin");

  const id = String(form.get("id") ?? "").toLowerCase();
  if (!bookingDatabaseUrl()) redirect("/admin?result=unavailable");
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id)) {
    redirect("/admin?result=missing");
  }
  return id;
}

export async function finalizeReservation(form: FormData) {
  const id = await reservationId(form);
  let result;
  try {
    result = await confirmReservation(id);
  } catch (error) {
    console.error("Reservation confirmation failed", error);
    redirect("/admin?result=confirm-failed");
  }
  redirect(`/admin?result=${result}`);
}

export async function removeReservation(form: FormData) {
  const id = await reservationId(form);
  let result;
  try {
    result = await deleteReservation(id);
  } catch (error) {
    console.error("Reservation deletion failed", error);
    redirect("/admin?result=failed");
  }
  if (result === "deleted") {
    revalidatePath("/properties/[slug]", "page");
    revalidatePath("/checkout/[slug]", "page");
    after(async () => {
      try {
        await processInvoiceVoidJobs();
      } catch (error) {
        console.error("Invoice void jobs remain pending", error);
      }
    });
  }
  redirect(`/admin?result=${result}`);
}
