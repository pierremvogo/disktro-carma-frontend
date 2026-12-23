"use client";

import React, { useEffect, useRef, useState, useId } from "react";

import {
  X,
  Check,
  CreditCard,
  ShieldCheck,
  Loader2,
  Music2,
  Sparkles,
  Crown,
  AlertCircle,
} from "lucide-react";

type ConfirmResult =
  { ok: true; message?: string } | { ok: false; message: string };

type SubscriptionModalProps = {
  text: any;
  showSubscriptionModal: boolean;
  selectedArtistForSubscription: any | null;

  handleConfirmSubscriptionStripe: () => Promise<void | ConfirmResult> | void;

  onClose: () => void;
  artistPlans: any[];
  plansLoading: boolean;
  plansError: string;
  selectedPlanId: string;
  setSelectedPlanId: (planId: string) => void;
};

export function SubscriptionModal({
  text,
  showSubscriptionModal,
  selectedArtistForSubscription,
  handleConfirmSubscriptionStripe,
  onClose,
  artistPlans,
  plansLoading,
  plansError,
  selectedPlanId,
  setSelectedPlanId,
}: SubscriptionModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const submittingRef = useRef(false);
  const titleId = useId();

  const t = text.subscription;

  useEffect(() => {
    if (!showSubscriptionModal) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setSuccessMessage("");
      setErrorMessage("");
    }
  }, [showSubscriptionModal]);

  useEffect(() => {
    if (!showSubscriptionModal) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submittingRef.current) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showSubscriptionModal, onClose]);

  const PLAN_ACCESS = {
    monthly: {
      label: t.plans.monthly.label,
      features: t.plans.monthly.features,
      icon: Music2,
    },

    quarterly: {
      label: t.plans.quarterly.label,
      features: t.plans.quarterly.features,
      icon: Sparkles,
    },

    annual: {
      label: t.plans.annual.label,
      features: t.plans.annual.features,
      icon: Crown,
    },
  };

  const availablePlans = artistPlans.filter((plan) => plan.active !== false);

  const selectedPlan = availablePlans.find(
    (plan) => String(plan.id) === selectedPlanId,
  );

  const canSubmit =
    !!selectedPlan && !plansLoading && !plansError && !isSubmitting;

  const formatPrice = (plan: any) => {
    try {
      return new Intl.NumberFormat(undefined, {
        style: "currency",
        currency: plan.currency || "EUR",
      }).format(Number(plan.price));
    } catch {
      return `${plan.price} ${plan.currency || "EUR"}`;
    }
  };

  const onConfirmClick = async () => {
    if (!canSubmit || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      // Stripe uniquement
      const result = await handleConfirmSubscriptionStripe();

      if (result && !result.ok) {
        setErrorMessage(result.message);
        submittingRef.current = false;
        setIsSubmitting(false);
        return;
      }

      if (result?.ok && result.message) {
        setSuccessMessage(result.message);
      }

      // Le handler Stripe effectue la redirection.
      // Le bouton reste bloqué pour éviter les doubles clics.
    } catch (error) {
      console.error("Stripe checkout error:", error);

      setErrorMessage(t.message.paymentFailed);
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (!showSubscriptionModal || !selectedArtistForSubscription) {
    return null;
  }

  const artistName =
    selectedArtistForSubscription.artistName ||
    selectedArtistForSubscription.name;

  return (
    <div
      className="
        fixed inset-0 z-[90]
        flex items-end justify-center
        bg-black/75 backdrop-blur-md
        sm:items-center sm:p-6
      "
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="
          flex w-full max-w-4xl flex-col
          max-h-[92dvh]
          overflow-hidden
          rounded-t-3xl sm:rounded-3xl
          border border-white/10
          bg-[#101015]
          shadow-2xl
        "
      >
        {/* Header */}

        <header className="flex items-start justify-between gap-4 border-b border-white/10 p-5 sm:p-7">
          <div>
            <h3 id={titleId} className="text-2xl font-bold text-white">
              {t.title}
            </h3>

            <p className="mt-2 text-sm text-white/50">
              {t.subtitle.replace("{{artistName}}", artistName)}
            </p>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close"
            className="
              rounded-xl bg-white/5 p-2
              text-white/60
              transition hover:bg-white/10
              hover:text-white
              disabled:opacity-40
            "
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable content */}

        <div className="overflow-y-auto overscroll-contain p-5 sm:p-7">
          {/* Stripe payment */}

          <div className="mb-6 flex items-center gap-4 rounded-2xl border border-purple-500/20 bg-purple-500/10 p-4">
            <div className="rounded-xl bg-purple-500/15 p-3">
              <CreditCard className="h-6 w-6 text-purple-400" />
            </div>

            <div className="flex-1">
              <p className="font-semibold text-white">{t.payment.stripe}</p>

              <p className="mt-1 text-xs text-white/50">
                {t.payment.secure || "Secure payment via Stripe"}
              </p>
            </div>

            <ShieldCheck className="h-6 w-6 text-emerald-400" />
          </div>

          {/* Loading */}

          {plansLoading && (
            <div className="flex items-center justify-center gap-3 py-14 text-white/60">
              <Loader2 className="h-6 w-6 animate-spin text-purple-400" />

              {t.loading || "Loading plans..."}
            </div>
          )}

          {/* Plans error */}

          {plansError && (
            <div
              role="alert"
              className="mb-4 flex items-center gap-3 rounded-xl bg-red-500/10 p-4 text-sm text-red-400"
            >
              <AlertCircle className="h-5 w-5 shrink-0" />
              {plansError}
            </div>
          )}

          {/* No plans */}

          {!plansLoading && !plansError && availablePlans.length === 0 && (
            <div className="rounded-2xl border border-white/10 py-12 text-center text-white/50">
              {t.noPlans || "No subscription plans available."}
            </div>
          )}

          {/* Dynamic artist plans */}

          {!plansLoading && !plansError && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {availablePlans.map((plan) => {
                const isSelected = selectedPlanId === String(plan.id);

                const cycle = String(
                  plan.billingCycle || plan.name,
                ).toLowerCase() as keyof typeof PLAN_ACCESS;

                const access = PLAN_ACCESS[cycle];

                const Icon = access?.icon || Music2;

                return (
                  <button
                    key={plan.id}
                    type="button"
                    disabled={isSubmitting}
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedPlanId(String(plan.id));
                      setErrorMessage("");
                    }}
                    className={`
                      relative flex flex-col rounded-2xl
                      border p-5 text-left transition-all
                      disabled:cursor-not-allowed
                      ${
                        isSelected
                          ? "border-purple-500 bg-purple-500/10 ring-1 ring-purple-500"
                          : "border-white/10 bg-white/[0.03] hover:border-purple-500/40"
                      }
                    `}
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div className="rounded-xl bg-purple-500/10 p-3">
                        <Icon className="h-6 w-6 text-purple-400" />
                      </div>

                      <div
                        className={`
                          flex h-5 w-5 items-center justify-center
                          rounded-full border
                          ${
                            isSelected
                              ? "border-purple-500 bg-purple-500"
                              : "border-white/25"
                          }
                        `}
                      >
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                    </div>

                    <h4 className="text-lg font-bold text-white">
                      {plan.name}
                    </h4>

                    <div className="my-5">
                      <span className="text-3xl font-bold text-white">
                        {formatPrice(plan)}
                      </span>

                      {access && (
                        <p className="mt-1 text-xs text-white/50">
                          / {access.label}
                        </p>
                      )}
                    </div>

                    {plan.description && (
                      <p className="mb-4 text-sm text-white/50">
                        {plan.description}
                      </p>
                    )}

                    <ul className="space-y-3 border-t border-white/10 pt-5">
                      {access?.features.map(
                        (feature: string, index: number) => (
                          <li
                            key={index}
                            className="flex items-start gap-2 text-xs leading-relaxed text-white/70"
                          >
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />

                            {feature}
                          </li>
                        ),
                      )}
                    </ul>
                  </button>
                );
              })}
            </div>
          )}

          {/* Result messages */}

          {successMessage && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-400"
            >
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-500/10 p-4 text-sm text-red-400"
            >
              {errorMessage}
            </div>
          )}
        </div>

        {/* Sticky footer */}

        <footer className="border-t border-white/10 bg-[#101015] p-5 sm:p-7">
          {selectedPlan && (
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm text-white/50">
                {t.total || "Subscription total"}
              </span>

              <span className="text-2xl font-bold text-white">
                {formatPrice(selectedPlan)}
              </span>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="
                flex-1 rounded-xl border border-white/10
                bg-white/5 px-5 py-3.5
                font-medium text-white
                transition hover:bg-white/10
                disabled:opacity-40
              "
            >
              {text.cancel}
            </button>

            <button
              type="button"
              onClick={onConfirmClick}
              disabled={!canSubmit}
              className="
                flex flex-[2] items-center justify-center
                gap-3 rounded-xl
                bg-gradient-to-r from-purple-600 to-violet-600
                px-5 py-3.5 font-semibold text-white
                transition hover:opacity-90
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  {t.button.redirecting}
                </>
              ) : (
                <>
                  <CreditCard className="h-5 w-5" />
                  {t.button.continue}
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 text-xs text-white/40">
            <ShieldCheck className="h-4 w-4" />

            {t.payment.poweredBy || "Secure checkout powered by Stripe"}
          </div>
        </footer>
      </div>
    </div>
  );
}
