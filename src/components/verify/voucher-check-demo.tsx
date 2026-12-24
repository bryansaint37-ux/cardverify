"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { CardSelector } from "@/components/ui/card-selector";
import { Icon } from "@/components/ui/icon";
import { InputCode } from "@/components/ui/input-code";
import { ResultCard } from "@/components/ui/result-card";
import { Section, SectionHeading } from "@/components/ui/section";
import { defaultVoucherBrand, verificationVoucherBrands } from "@/content/vouchers";
import { validateVoucherFormat } from "@/lib/validate-voucher";
import { VoucherPreview } from "@/components/verify/voucher-preview";

const currencies = [
  { id: "EUR", label: "EUR (€)", gradient: "from-emerald-400 to-teal-500" },
  { id: "USD", label: "USD ($)", gradient: "from-sky-400 to-indigo-600" },
  { id: "GBP", label: "GBP (£)", gradient: "from-violet-400 to-fuchsia-600" },
  { id: "CHF", label: "CHF (Fr)", gradient: "from-red-400 to-rose-600" },
];

const PHASE_DELAY = 800;

type Status = "idle" | "running" | "done";
type TicketDraft = { id: string; amount: string; code: string };
type SimulationResult = {
  ticketNumber: number;
  amount: number;
  balance: string;
  verdict: "plausible" | "suspect";
  formatValid: boolean;
  code: string;
  processedAt: Date;
};
type VerifyResponse = {
  status: "success" | "error";
  message?: string;
  result?: {
    amount?: number;
    verdict?: "plausible" | "suspect";
    formatValid?: boolean;
  };
};

const MAX_TICKETS = 20;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function VoucherCheckDemo() {
  const t = useTranslations();
  const locale = useLocale();
  const [brandId, setBrandId] = useState(defaultVoucherBrand.id);
  const [currency, setCurrency] = useState<string>(currencies[0]!.id);
  const [tickets, setTickets] = useState<TicketDraft[]>([
    { id: "ticket-1", amount: "", code: "" },
  ]);
  const nextTicketIdRef = useRef(2);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [phase, setPhase] = useState(0);
  const [result, setResult] = useState<SimulationResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const timeoutsRef = useRef<number[]>([]);
  const verdictRef = useRef<HTMLDivElement>(null);
  const scrolledAttemptRef = useRef<number | null>(null);

  const loadingPhases = [
    t("verifyPage.loadingPhases.preparing"),
    t("verifyPage.loadingPhases.analyzing"),
    t("verifyPage.loadingPhases.finalizing"),
  ];

  function formatCurrency(value: number, currencyCode: string) {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  }

  function scrollToVerdict() {
    if (status !== "done" || !result || scrolledAttemptRef.current === attempt) return;

    scrolledAttemptRef.current = attempt;
    verdictRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const selectedBrand =
    verificationVoucherBrands.find((brand) => brand.id === brandId) ?? defaultVoucherBrand;
  const formatHint = t(`cardFormats.${brandId}.hint`);
  const formatExample = t(`cardFormats.${brandId}.example`);
  const ticketValidations = tickets.map((ticket) => {
    const amountValue = Number(ticket.amount.replace(",", "."));
    const parsedAmount = Number.isFinite(amountValue) ? amountValue : NaN;
    const code = ticket.code.trim()
      ? validateVoucherFormat(brandId, ticket.code)
      : null;

    return {
      amountValid: Number.isFinite(parsedAmount) && parsedAmount > 0,
      parsedAmount,
      code,
    };
  });

  useEffect(() => {
    return () => timeoutsRef.current.forEach((id) => window.clearTimeout(id));
  }, []);

  function updateTicket(id: string, field: "amount" | "code", value: string) {
    setTickets((current) =>
      current.map((ticket) => (ticket.id === id ? { ...ticket, [field]: value } : ticket)),
    );
    setError(null);
    setResult(null);
  }

  function addTicket() {
    if (tickets.length >= MAX_TICKETS) return;
    const id = `ticket-${nextTicketIdRef.current++}`;
    setTickets((current) => [...current, { id, amount: "", code: "" }]);
    setError(null);
    setResult(null);
  }

  function removeTicket(id: string) {
    setTickets((current) => current.filter((ticket) => ticket.id !== id));
    setError(null);
    setResult(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "running") return;
    setShowValidationErrors(true);

    if (tickets.length === 0) {
      setError(t("verifyPage.errors.noTickets"));
      return;
    }

    if (!isValidEmail(email)) {
      setError(t("verifyPage.errors.invalidEmail"));
      return;
    }

    const invalidAmountIndex = ticketValidations.findIndex((ticket) => !ticket.amountValid);
    if (invalidAmountIndex !== -1) {
      setError(t("verifyPage.errors.invalidAmountForTicket", { number: invalidAmountIndex + 1 }));
      return;
    }

    const missingCodeIndex = ticketValidations.findIndex(
      (_, i) => !tickets[i]!.code.trim(),
    );
    if (missingCodeIndex !== -1) {
      setError(t("verifyPage.errors.missingCode"));
      return;
    }

    setError(null);
    setStatus("running");
    setPhase(0);
    setResult(null);

    timeoutsRef.current.forEach((id) => window.clearTimeout(id));

    const verificationRequests = tickets.map((ticket, index) =>
      fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: brandId,
          amount: ticketValidations[index]!.parsedAmount,
          currency,
          rechargeCode: ticket.code,
          email,
        }),
      }),
    );

    const phaseTimers = loadingPhases.map((_, index) =>
      window.setTimeout(() => setPhase(index), PHASE_DELAY * index),
    );

    const finishTimer = window.setTimeout(async () => {
      try {
        const responses = await Promise.all(verificationRequests);
        const submittedResults = await Promise.all(
          responses.map(async (response, index) => {
            const data = (await response.json().catch(() => null)) as VerifyResponse | null;
            if (!data) throw new Error(t("verifyPage.errors.invalidServerResponse"));
            if (!response.ok || data.status !== "success") {
              throw new Error(data.message || t("verifyPage.errors.verificationFailed"));
            }
            const amountValue = Number(data.result?.amount ?? ticketValidations[index]!.parsedAmount);
            return {
              ticketNumber: index + 1,
              amount: amountValue,
              balance: formatCurrency(amountValue, currency),
              verdict: data.result?.verdict ?? "suspect",
              formatValid: data.result?.formatValid ?? false,
              code: tickets[index]!.code,
              processedAt: new Date(),
            } satisfies SimulationResult;
          }),
        );
        setResult(submittedResults);
        setStatus("done");
        setAttempt((current) => current + 1);
      } catch (error) {
        setStatus("idle");
        setError(error instanceof Error ? error.message : t("verifyPage.errors.unableToVerify"));
      }
    }, PHASE_DELAY * loadingPhases.length + 200);

    timeoutsRef.current = [...phaseTimers, finishTimer];
  }

  return (
    <Section id="verifier" className="border-t border-divider">
      <div className="mx-auto mb-8 max-w-6xl">
        <ButtonLink href="/" variant="outline" size="sm">
          <Icon name="arrow-left" size={16} />
          {t("common.home")}
        </ButtonLink>
      </div>
      <SectionHeading
        eyebrow={t("verifyPage.eyebrow")}
        title={t("verifyPage.title")}
        description={t("verifyPage.description")}
        as="h1"
      />

      <div className="mx-auto mt-12 grid max-w-6xl gap-8 lg:grid-cols-[1.2fr_0.95fr] lg:gap-10">
        <div className="space-y-8">
          <div className="glass rounded-[2rem] border border-line-soft p-8 shadow-2xl shadow-slate-900/5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-accent">
                  {t("verifyPage.formEyebrow")}
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink-1 sm:text-4xl">
                  {t("verifyPage.formTitle")}
                </h2>
              </div>
              <Badge tone="neutral">{t("verifyPage.couponBadge")}</Badge>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
              <div className="grid gap-5 lg:grid-cols-2">
                <CardSelector
                  label={t("verifyPage.cardTypeLabel")}
                  options={verificationVoucherBrands.map((brand) => ({
                    id: brand.id,
                    label: brand.name,
                    gradient: brand.gradient,
                    logo: brand.logo,
                  }))}
                  value={brandId}
                  onChange={(id) => {
                    setBrandId(id);
                    setError(null);
                    setResult(null);
                  }}
                />
                <CardSelector
                  label={t("verifyPage.currencyLabel")}
                  options={currencies}
                  value={currency}
                  onChange={(id) => {
                    setCurrency(id);
                    setError(null);
                    setResult(null);
                  }}
                />
              </div>

              <div className="space-y-4">
                {tickets.map((ticket, index) => {
                  const validation = ticketValidations[index]!;
                  const codeHint = !ticket.code.trim()
                    ? t("verifyPage.codeHintDefault", {
                        hint: formatHint,
                        example: formatExample,
                      })
                    : validation.code?.valid
                      ? t("verifyPage.codeHintSuccess")
                      : t("voucherValidation.charset", { hint: formatHint });

                  return (
                    <article
                      key={ticket.id}
                      className="rounded-2xl border border-line-soft bg-card p-5 sm:p-6"
                    >
                      <div className="mb-5 flex items-center justify-between gap-3">
                        <h3 className="text-base font-semibold text-ink-1">
                          {t("verifyPage.ticketLabel", { number: index + 1 })}
                        </h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTicket(ticket.id)}
                          aria-label={t("verifyPage.removeTicket")}
                        >
                          <Icon name="trash" size={16} />
                          <span className="hidden sm:inline">{t("verifyPage.removeTicket")}</span>
                        </Button>
                      </div>

                      <div className="grid gap-5 lg:grid-cols-2">
                        <InputCode
                          label={t("verifyPage.amountLabel")}
                          type="number"
                          min={0}
                          step="0.01"
                          placeholder="50"
                          value={ticket.amount}
                          onChange={(event) => updateTicket(ticket.id, "amount", event.target.value)}
                          hint={
                            showValidationErrors && !validation.amountValid
                              ? t("verifyPage.errors.invalidAmountForTicket", { number: index + 1 })
                              : t("verifyPage.amountHint")
                          }
                          state={
                            showValidationErrors && !validation.amountValid ? "error" : "default"
                          }
                        />
                        <InputCode
                          label={t("verifyPage.codeLabel")}
                          placeholder={formatExample}
                          value={ticket.code}
                          onChange={(event) => updateTicket(ticket.id, "code", event.target.value)}
                          hint={codeHint}
                          state={
                            !ticket.code.trim()
                              ? "default"
                              : validation.code?.valid
                                ? "success"
                                : "error"
                          }
                        />
                      </div>
                    </article>
                  );
                })}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addTicket}
                  disabled={tickets.length >= MAX_TICKETS}
                  className="w-full sm:w-auto"
                >
                  <span aria-hidden="true" className="text-xl leading-none">+</span>
                  {t("verifyPage.addTicket")}
                </Button>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                <InputCode
                  label={t("verifyPage.emailLabel")}
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setError(null);
                    setResult(null);
                  }}
                  hint={t("verifyPage.emailHint")}
                  state={showValidationErrors && !isValidEmail(email) ? "error" : "default"}
                />
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xl text-sm leading-6 text-ink-4">
                  {t("verifyPage.footerNote")}
                </p>
                <Button type="submit" disabled={status === "running"} className="w-full sm:w-auto">
                  {status === "running" ? loadingPhases[phase] : t("verifyPage.submit")}
                </Button>
              </div>

              {error ? (
                <Alert tone="danger" className="rounded-3xl">
                  {error}
                </Alert>
              ) : null}
            </form>
          </div>

          <div className="relative mx-auto w-full max-w-2xl" style={{ perspective: 850 }}>
            <VoucherPreview brand={selectedBrand} code={tickets[0]?.code ?? ""} />
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass rounded-[2rem] border border-line-soft p-8 shadow-2xl shadow-slate-900/5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.35em] text-accent">
                  {t("verifyPage.result.eyebrow")}
                </p>
                <h3 className="mt-3 text-2xl font-bold tracking-tight text-ink-1">
                  {t("verifyPage.result.title")}
                </h3>
              </div>
              <span className="rounded-2xl bg-chip px-3 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-ink-4">
                {t("verifyPage.result.responsiveBadge")}
              </span>
            </div>

            <div className="mt-8 space-y-5">
              <AnimatePresence mode="wait">
                {status === "running" ? (
                  <motion.div
                    key="progress"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="rounded-3xl border border-line-soft bg-card p-6"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                      <p className="text-sm font-semibold text-ink-1">
                        {t("verifyPage.result.analyzing")}
                      </p>
                      <p className="mt-2 text-sm text-ink-4">
                        {t("verifyPage.result.analyzingDetail")}
                        </p>
                      </div>
                      <span className="inline-flex h-12 w-12 items-center justify-center rounded-3xl bg-accent/10 text-accent">
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" />
                      </span>
                    </div>
                  </motion.div>
                ) : status === "done" && result ? (
                  <motion.div
                    key={`result-${attempt}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-5"
                  >
                    {result.map((ticketResult) => {
                      const verdictTone = ticketResult.verdict === "plausible" ? "success" : "warning";
                      const verdictLabel = ticketResult.verdict === "plausible"
                        ? t("verifyPage.result.verdictPlausible")
                        : t("verifyPage.result.verdictSuspect");
                      const formatLabel = ticketResult.formatValid
                        ? t("verifyPage.result.formatValid")
                        : t("verifyPage.result.formatInvalid");
                      const processedAtStr = new Intl.DateTimeFormat(locale, {
                        dateStyle: "short",
                        timeStyle: "medium",
                      }).format(ticketResult.processedAt);

                      return (
                        <div
                          key={ticketResult.ticketNumber}
                          ref={ticketResult.ticketNumber === 1 ? verdictRef : undefined}
                          className="space-y-3 scroll-mt-24"
                        >
                          <ResultCard
                            tone={verdictTone}
                            title={`${t("verifyPage.ticketLabel", { number: ticketResult.ticketNumber })} — ${verdictLabel}`}
                            onAnimationComplete={
                              ticketResult.ticketNumber === 1 ? scrollToVerdict : undefined
                            }
                            description={
                              <div className="space-y-2">
                                <p className="text-3xl font-semibold text-ink-1">
                                  {ticketResult.balance}
                                </p>
                                <p className="text-sm text-ink-4">
                                  {t("verifyPage.result.balanceDetailAmount")}
                                </p>
                              </div>
                            }
                          />

                          <div className="grid gap-3 rounded-3xl border border-line-soft bg-card p-5 text-sm text-ink-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs uppercase tracking-[0.28em] text-ink-4">
                                {t("verifyPage.result.typeLabel")}
                              </p>
                              <p className="mt-2 font-medium text-ink-1">{selectedBrand.name}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.28em] text-ink-4">
                                {t("verifyPage.result.currencyLabel")}
                              </p>
                              <p className="mt-2 font-medium text-ink-1">{currency}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.28em] text-ink-4">
                                {t("verifyPage.result.amountLabel")}
                              </p>
                              <p className="mt-2 font-medium text-ink-1">
                                {formatCurrency(ticketResult.amount, currency)}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.28em] text-ink-4">
                                {t("verifyPage.result.formatLabel")}
                              </p>
                              <p className={`mt-2 font-medium ${ticketResult.formatValid ? "text-emerald-500" : "text-amber-500"}`}>
                                {formatLabel}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.28em] text-ink-4">
                                {t("verifyPage.result.emailLabel")}
                              </p>
                              <p className="mt-2 truncate font-medium text-ink-1">{email}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.28em] text-ink-4">
                                {t("verifyPage.result.processedAtLabel")}
                              </p>
                              <p className="mt-2 font-medium text-ink-1">{processedAtStr}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="rounded-3xl border border-line-soft bg-card p-8 text-center"
                  >
                    <p className="text-sm text-ink-3">{t("verifyPage.result.placeholder")}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
