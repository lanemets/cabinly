"use client";
import { Button } from "@/components/ui/button";
import { useState } from "react";
export function Newsletter() {
  const [message, setMessage] = useState("");
  return (
    <form
      className="newsletter"
      onSubmit={(e) => {
        e.preventDefault();
        setMessage(
          "Newsletter signup is not connected yet. Your email has not been saved or sent.",
        );
      }}
    >
      <label htmlFor="email">Notes from Cabinly.</label>
      <p>New places. Local perspectives. An occasional note.</p>
      <div>
        <input
          id="email"
          type="email"
          required
          placeholder="Your email address"
          autoComplete="email"
        />
        <Button type="submit">Keep me in the loop</Button>
      </div>
      <label className="consent">
        <input type="checkbox" required /> I agree to receive Cabinly emails and
        understand I can unsubscribe.
      </label>
      <small>Preview: signup is not connected to an email provider.</small>
      <p role="status">{message}</p>
    </form>
  );
}
