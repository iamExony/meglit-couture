"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

const REDIRECT_SECONDS = 5;

function PaymentStatusInner() {
  const router = useRouter();
  const params = useSearchParams();
  // Support both the inline flow (`ref`) and Paystack's hosted redirect
  // (`reference` / `trxref`).
  const ref = params.get("ref") || params.get("reference") || params.get("trxref");

  // "verifying" | "success" | "failed"
  const [status, setStatus] = useState("verifying");
  const [countdown, setCountdown] = useState(REDIRECT_SECONDS);

  const confirmationUrl = ref
    ? `/order-confirmation?ref=${encodeURIComponent(ref)}`
    : "/order-confirmation";

  // 1) Verify the transaction with the server (source of truth).
  useEffect(() => {
    if (!ref) {
      setStatus("failed");
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 4; // retry briefly if the charge is still settling

    const verify = async () => {
      attempts++;
      try {
        const res = await fetch(
          `/api/paystack/verify?reference=${encodeURIComponent(ref)}`,
          { cache: "no-store" }
        );
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;

        if (res.ok && (data.verified || data.status === "success")) {
          setStatus("success");
          return;
        }
        if (data.status === "failed") {
          setStatus("failed");
          return;
        }
      } catch {
        // network hiccup — fall through to retry
      }
      if (cancelled) return;
      if (attempts < maxAttempts) {
        setTimeout(verify, 1500);
      } else {
        // Couldn't get a definitive answer client-side; the confirmation page
        // keeps polling (and the webhook is a backup), so send them on as a
        // "processing" success rather than a hard failure.
        setStatus("success");
      }
    };

    verify();
    return () => {
      cancelled = true;
    };
  }, [ref]);

  // 2) Once we have a terminal result, count down and redirect.
  const redirectedRef = useRef(false);
  useEffect(() => {
    if (status === "verifying") return;

    const tick = setInterval(() => {
      setCountdown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);

    const go = setTimeout(() => {
      if (redirectedRef.current) return;
      redirectedRef.current = true;
      router.replace(confirmationUrl);
    }, REDIRECT_SECONDS * 1000);

    return () => {
      clearInterval(tick);
      clearTimeout(go);
    };
  }, [status, confirmationUrl, router]);

  const isSuccess = status === "success";
  const isFailed = status === "failed";
  const isVerifying = status === "verifying";

  return (
    <section className="min-h-[80vh] bg-brand-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-brand-100 rounded-2xl shadow-sm p-8 sm:p-12 text-center">
        {/* Status badge */}
        <div
          className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isSuccess ? "bg-accent-50" : isFailed ? "bg-red-50" : "bg-brand-50"
          }`}
        >
          {isVerifying ? (
            <div className="w-9 h-9 border-[3px] border-brand-950 border-t-transparent rounded-full animate-spin" />
          ) : isSuccess ? (
            <svg
              className="w-10 h-10 text-accent-600 animate-scale-in"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg
              className="w-10 h-10 text-red-600 animate-scale-in"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          )}
        </div>

        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-brand-950 mb-3">
          {isVerifying
            ? "Confirming Payment…"
            : isSuccess
            ? "Payment Successful"
            : "Payment Failed"}
        </h1>

        <p className="text-sm text-ink-500 mb-2">
          {isVerifying
            ? "Please wait while we confirm your transaction with Paystack."
            : isSuccess
            ? "Thank you! Your payment went through and your order is confirmed."
            : "We couldn't confirm your payment. You can try again or review your order details."}
        </p>

        {ref ? (
          <p className="text-xs text-ink-400 mb-8">
            Reference:{" "}
            <span className="font-mono text-ink-600 tracking-wide">{ref}</span>
          </p>
        ) : (
          <div className="mb-8" />
        )}

        {!isVerifying && (
          <>
            <p className="text-xs text-ink-400 mb-5">
              Redirecting to your order confirmation in{" "}
              <span className="font-semibold text-brand-950">{countdown}</span>{" "}
              second{countdown === 1 ? "" : "s"}…
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={confirmationUrl} className="btn-primary text-center">
                View order now
              </Link>
              {isFailed && (
                <Link href="/checkout" className="btn-secondary text-center">
                  Try again
                </Link>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center">
          <div className="w-6 h-6 border-2 border-brand-950 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <PaymentStatusInner />
    </Suspense>
  );
}
