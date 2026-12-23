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

  const selectedCycle = selectedPlan
    ? (String(
        selectedPlan.billingCycle || selectedPlan.name,
      ).toLowerCase() as keyof typeof PLAN_ACCESS)
    : null;

  const selectedAccess = selectedCycle ? PLAN_ACCESS[selectedCycle] : null;

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white text-slate-900 shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-8 sm:py-6">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
            >
              {t.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {t.subtitle.replace("{{artistName}}", artistName)}
            </p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close"
            className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-7">
          {plansLoading && (
            <div
              role="status"
              className="flex items-center justify-center gap-3 py-14 text-sm text-slate-600"
            >
              <Loader2
                className="h-5 w-5 animate-spin text-violet-600"
                aria-hidden="true"
              />
              {t.loading || "Loading plans..."}
            </div>
          )}

          {plansError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              {plansError}
            </div>
          )}

          {!plansLoading && !plansError && availablePlans.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center text-sm text-slate-600">
              {t.noPlans || "No subscription plans available."}
            </div>
          )}

          {!plansLoading && !plansError && availablePlans.length > 0 && (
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
                    className={`group relative flex h-full min-w-0 cursor-pointer flex-col rounded-2xl border p-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed ${
                      isSelected
                        ? "border-violet-600 bg-violet-50/70 ring-1 ring-violet-600 shadow-sm"
                        : "border-slate-200 bg-white hover:border-violet-300 hover:bg-slate-50"
                    }`}
                  >
                    <span className="mb-4 flex items-center justify-between gap-3">
                      <span
                        className={`grid h-11 w-11 place-items-center rounded-xl ${
                          isSelected
                            ? "bg-violet-100 text-violet-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>

                      <span
                        aria-hidden="true"
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                          isSelected
                            ? "border-violet-600 bg-violet-600 text-white"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        )}
                      </span>
                    </span>

                    <span className="break-words text-base font-semibold text-slate-900">
                      {plan.name}
                    </span>

                    <span className="mb-4 mt-2.5 block">
                      <span className="break-words text-3xl font-bold tracking-tight text-slate-950 tabular-nums">
                        {formatPrice(plan)}
                      </span>
                      {access && (
                        <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                          / {access.label}
                        </span>
                      )}
                    </span>

                    {plan.description && (
                      <span className="mb-4 block break-words text-sm leading-relaxed text-slate-600">
                        {plan.description}
                      </span>
                    )}

                    {access && access.features.length > 0 && (
                      <span className="mt-1 block w-full space-y-2.5 border-t border-slate-200 pt-4">
                        {access.features.map(
                          (feature: string, index: number) => (
                            <span
                              key={index}
                              className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                            >
                              <Check
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
                                aria-hidden="true"
                              />
                              <span className="min-w-0 break-words">
                                {feature}
                              </span>
                            </span>
                          ),
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Fixed footer */}
        <footer className="shrink-0 border-t border-slate-200 bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-5">
          {successMessage && (
            <div
              role="status"
              className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
            >
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">{errorMessage}</span>
            </div>
          )}

          {selectedPlan && !plansLoading && !plansError && (
            <div className="mb-4 flex items-center justify-between gap-4 rounded-xl bg-slate-50 px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-600">
                  {t.total || "Subscription total"}
                </p>
                <p className="mt-0.5 break-words text-sm font-semibold text-slate-900">
                  {selectedPlan.name}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xl font-bold tracking-tight text-slate-950 tabular-nums">
                  {formatPrice(selectedPlan)}
                </p>
                {selectedAccess && (
                  <p className="text-xs text-slate-600">
                    / {selectedAccess.label}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {text.cancel}
            </button>
            <button
              type="button"
              onClick={onConfirmClick}
              disabled={!canSubmit}
              aria-busy={isSubmitting}
              className="flex flex-[2] cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-violet-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                  {t.button.redirecting}
                </>
              ) : (
                <>
                  <CreditCard className="h-5 w-5" aria-hidden="true" />
                  {t.button.continue}
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-slate-600">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            {t.payment.poweredBy ||
              t.payment.secure ||
              "Secure checkout powered by Stripe"}
          </div>
        </footer>
      </div>
    </div>
  );
}
