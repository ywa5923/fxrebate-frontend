"use server";

import { apiClient } from "@/lib/api-client";
import logger from "@/lib/logger";

type NewsletterSignupResult = {
  success: boolean;
  message: string;
};

export async function subscribeToNewsletter(
  name: string,
  email: string,
): Promise<NewsletterSignupResult> {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim();

  if (!normalizedName || !normalizedEmail) {
    return { success: false, message: "Please enter your name and email." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { success: false, message: "Please enter a valid email address." };
  }

  const log = logger.child("lib/newsletter-actions/subscribeToNewsletter");
  try {
    const response = await apiClient<unknown>("/newsletters", false, {
      method: "POST",
      body: JSON.stringify({ name: normalizedName, email: normalizedEmail }),
    });

    if (!response.success) {
      return {
        success: false,
        message: response.message || "Unable to subscribe right now. Please try again.",
      };
    }

    return { success: true, message: "You have successfully subscribed." };
  } catch (error) {
    log.error("Newsletter subscription failed", {
      message: error instanceof Error ? error.message : String(error),
    });
    return { success: false, message: "Unable to subscribe right now. Please try again." };
  }
}
