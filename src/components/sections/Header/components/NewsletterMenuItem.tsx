"use client";

import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useTranslation } from "@/providers/translations";

type NewsletterMenuItemProps = {
  label: string;
  className?: string;
};

export function NewsletterMenuItem({
  label,
  className,
}: NewsletterMenuItemProps) {
  const { t } = useTranslation("navbar");
  const [open, setOpen] = useState(false);
  const [showUnavailableMessage, setShowUnavailableMessage] = useState(false);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) setShowUnavailableMessage(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowUnavailableMessage(true);
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Trigger asChild>
        <button type="button" className={className}>
          {label}
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[10000] bg-black/60" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[10001] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-custom-blue p-6 text-white shadow-2xl outline-none sm:p-10">
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label={t("close_newsletter_popup")}
              className="absolute right-4 top-4 rounded-full p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </Dialog.Close>

          <div className="grid gap-8 pt-4 md:grid-cols-[0.9fr_1.1fr] md:items-center">
            <div>
              <Dialog.Title className="text-2xl font-bold leading-tight sm:text-3xl">
                {t("newsletter_popup_title")}
              </Dialog.Title>
              <Dialog.Description className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                {t("newsletter_popup_description")}
              </Dialog.Description>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-sm font-medium">
              <label className="flex flex-col gap-2">
                {t("newsletter_name_label")}
                <input
                  name="name"
                  autoComplete="name"
                  required
                  placeholder={t("newsletter_name_placeholder")}
                  className="rounded-md border border-white/60 bg-transparent px-3 py-3 text-white outline-none placeholder:text-white/60 focus:border-white focus:ring-2 focus:ring-white/30"
                />
              </label>

              <label className="flex flex-col gap-2">
                {t("newsletter_email_label")}
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  placeholder={t("newsletter_email_placeholder")}
                  className="rounded-md border border-white/60 bg-transparent px-3 py-3 text-white outline-none placeholder:text-white/60 focus:border-white focus:ring-2 focus:ring-white/30"
                />
              </label>

              <button
                type="submit"
                className="mt-1 rounded-lg bg-white py-3 text-base font-semibold text-black transition-colors hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {t("newsletter_signup_button")}
              </button>

              {showUnavailableMessage && (
                <p role="status" className="text-sm text-white/80">
                  {t("newsletter_signup_unavailable")}
                </p>
              )}
            </form>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
