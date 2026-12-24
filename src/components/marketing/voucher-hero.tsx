"use client";

import { motion, type Variants } from "framer-motion";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/ui/icon";

const cardPositions = [
  { left: "2%", top: "5%", rotate: -13 },
  { left: "44%", top: "0%", rotate: 9 },
  { left: "23%", top: "25%", rotate: 5 },
  { left: "53%", top: "32%", rotate: -8 },
  { left: "4%", top: "57%", rotate: 8 },
  { left: "43%", top: "64%", rotate: 13 },
  { left: "17%", top: "72%", rotate: -5 },
  { left: "56%", top: "73%", rotate: 7 },
];

const giftCards = [
  { name: "amazon", label: "amazon", initials: "a", gradient: "from-zinc-950 via-zinc-900 to-amber-900" },
  { name: "PlayStation", label: "PLAYSTATION", initials: "PS", gradient: "from-blue-950 via-blue-800 to-cyan-500" },
  { name: "Nintendo eShop", label: "Nintendo eShop", initials: "N", gradient: "from-red-700 via-rose-600 to-orange-400" },
  { name: "Steam", label: "STEAM", initials: "S", gradient: "from-slate-950 via-blue-950 to-slate-700" },
  { name: "Spotify Premium", label: "Spotify Premium", initials: "≋", gradient: "from-emerald-500 via-green-600 to-emerald-900" },
  { name: "Roblox", label: "ROBLOX", initials: "R", gradient: "from-zinc-950 via-zinc-800 to-indigo-950" },
  { name: "Zalando", label: "zalando", initials: "Z", gradient: "from-orange-400 via-orange-600 to-red-600" },
  { name: "PCS", label: "PCS", initials: "PCS", gradient: "from-black via-slate-900 to-amber-800" },
];

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

export function VoucherHero() {
  const t = useTranslations("hero");

  return (
    <section className="relative isolate overflow-hidden bg-[#080b11] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-40 top-12 h-96 w-96 rounded-full bg-orange-600/30 blur-[110px]" />
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-cyan-500/25 blur-[110px]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#080b11] to-transparent" />
      </div>

      <Container className="grid items-center gap-8 py-16 sm:py-20 lg:min-h-[650px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-4 lg:py-24">
        <motion.div variants={container} initial="hidden" animate="show" className="relative z-10 max-w-xl">
          <motion.span
            variants={item}
            className="inline-flex items-center gap-2 rounded-full border border-orange-300/25 bg-orange-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-orange-200"
          >
            <span className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_14px_#fb923c]" />
            {t("badge")}
          </motion.span>

          <motion.h1 variants={item} className="mt-7 text-balance text-4xl font-black leading-[1.04] tracking-tight sm:text-5xl lg:text-6xl">
            {t("titleStart")}<br />
            <span className="bg-gradient-to-r from-orange-300 via-orange-400 to-cyan-300 bg-clip-text text-transparent">
              {t("titleHighlight")}
            </span>
          </motion.h1>

          <motion.p variants={item} className="mt-6 max-w-lg text-pretty text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            {t("description")}
          </motion.p>

          <motion.div variants={item} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/verifier" size="lg" className="bg-orange-500 text-white hover:bg-orange-400">
              {t("ctaPrimary")}
              <Icon name="arrow-right" size={18} />
            </ButtonLink>
            <ButtonLink href="#cartes" variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
              {t("ctaSecondary")}
            </ButtonLink>
          </motion.div>

          <motion.div variants={item} className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-slate-300 sm:text-sm">
            {(["local", "noData", "cards"] as const).map((key) => (
              <span key={key} className="inline-flex items-center gap-2">
                <Icon name="check" size={15} className="text-cyan-300" />
                {t(`trust.${key}`)}
              </span>
            ))}
          </motion.div>
        </motion.div>

        <div role="img" aria-label={t("previewLabel")} className="relative mx-auto h-[440px] w-full max-w-[620px] sm:h-[510px]">
          <div aria-hidden="true" className="absolute inset-4 rotate-[-8deg] rounded-[2.5rem] bg-[linear-gradient(135deg,#f65c16_0%,#ff8b16_38%,#078eb4_39%,#0da8c9_62%,#12243c_63%)] shadow-2xl shadow-orange-950/40 sm:inset-2" />
          <div aria-hidden="true" className="absolute inset-4 rounded-[2.5rem] bg-[linear-gradient(115deg,transparent_0_37%,rgba(255,255,255,.12)_37.2%,transparent_52%,rgba(255,255,255,.08)_52.2%,transparent_69%)] sm:inset-2" />

          {giftCards.map((brand, index) => {
            const position = cardPositions[index]!;
            return (
              <motion.div
                key={brand.name}
                initial={{ opacity: 0, y: 24, rotate: position.rotate - 4 }}
                animate={{ opacity: 1, y: 0, rotate: position.rotate }}
                transition={{ duration: 0.65, delay: 0.18 + index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                style={{ left: position.left, top: position.top, rotate: `${position.rotate}deg` }}
                aria-hidden="true"
                className="absolute z-10 w-[47%] max-w-[270px]"
              >
                <div
                  className={`relative flex aspect-[1.58] items-end overflow-hidden rounded-2xl border border-white/35 bg-gradient-to-br ${brand.gradient} p-4 shadow-2xl shadow-black/40 sm:rounded-[1.4rem] sm:p-5`}
                >
                  <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(255,255,255,.5),transparent_28%),linear-gradient(145deg,transparent_40%,rgba(0,0,0,.24))]" />
                  <span className="absolute right-4 top-3 rounded-full border border-white/30 bg-black/15 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-white/85 sm:text-[10px]">
                    {t("previewBadge")}
                  </span>
                  <div className="relative min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/70 sm:text-xs">Gift card</span>
                    <span className="mt-1 block truncate text-lg font-black tracking-tight text-white drop-shadow sm:text-2xl">{brand.name}</span>
                  </div>
                  <span aria-hidden="true" className="absolute right-4 bottom-3 text-3xl font-black text-white/35 sm:text-4xl">{brand.initials}</span>
                </div>
              </motion.div>
            );
          })}

          <span className="absolute bottom-1 right-2 z-20 rounded-full border border-white/20 bg-slate-950/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/75 backdrop-blur sm:bottom-0 sm:right-0">
            {t("previewLabel")}
          </span>
        </div>
      </Container>
    </section>
  );
}
