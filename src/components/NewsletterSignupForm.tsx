"use client";

import { useState, type FormEvent } from "react";
import { subscribeToNewsletter } from "@/lib/newsletter-actions";

type NewsletterSignupFormProps = {
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  submitLabel: string;
  terms?: string;
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
};

export default function NewsletterSignupForm({
  nameLabel,
  namePlaceholder,
  emailLabel,
  emailPlaceholder,
  submitLabel,
  terms,
  className = "flex flex-col gap-4 text-sm font-medium",
  inputClassName,
  buttonClassName,
}: NewsletterSignupFormProps) {
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setIsSubmitting(true);
    setMessage("");
    setIsSuccess(false);

    try {
      const formData = new FormData(form);
      const result = await subscribeToNewsletter(
        String(formData.get("name") ?? ""),
        String(formData.get("email") ?? ""),
      );

      setMessage(result.message);
      setIsSuccess(result.success);
      if (result.success) form.reset();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      <label className="flex flex-col gap-2">
        {nameLabel}
        <input
          name="name"
          autoComplete="name"
          required
          placeholder={namePlaceholder}
          className={inputClassName}
        />
      </label>

      <label className="flex flex-col gap-2">
        {emailLabel}
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          onInvalid={(event) => event.currentTarget.setCustomValidity("Please enter a valid email address.")}
          onInput={(event) => event.currentTarget.setCustomValidity("")}
          placeholder={emailPlaceholder}
          className={inputClassName}
        />
      </label>

      <button type="submit" disabled={isSubmitting} className={buttonClassName}>
        {isSubmitting ? "Submitting…" : submitLabel}
      </button>

      {message && (
        <p
          role="status"
          className={
            isSuccess
              ? "rounded-md border border-emerald-300 bg-emerald-100 px-4 py-3 text-lg font-semibold text-emerald-900"
              : undefined
          }
        >
          {message}
        </p>
      )}
      {terms && <p>{terms}</p>}
    </form>
  );
}
