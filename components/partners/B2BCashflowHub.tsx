"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  BriefcaseBusiness,
  Crown,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import { PricingPlans } from "@/components/partners/PricingPlans";
import { Button } from "@/components/ui/button";
import { buildWhatsAppHref } from "@/lib/booking-links";
import {
  AD_PLANS,
  ELITE_MONTHLY_PRICE,
  VIP_MONTHLY_PRICE,
  getAdPlan,
  type AdPlanId,
} from "@/lib/listing-tier";

const PARTNER_TELEGRAM =
  process.env.NEXT_PUBLIC_PARTNER_TELEGRAM || "heybro_partners";

export function B2BCashflowHub({ locale }: { locale: "en" | "zh" }) {
  const [active, setActive] = useState<AdPlanId>("elite");
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [sentHint, setSentHint] = useState<string | null>(null);

  const plan = useMemo(() => getAdPlan(active), [active]);

  const telegramHref = `https://t.me/${PARTNER_TELEGRAM.replace(/^@/, "")}`;

  function selectPlan(planId: AdPlanId) {
    setActive(planId);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = getAdPlan(active);
    const href = buildWhatsAppHref(
      null,
      [
        `Hi HeyBro, I'd like to start the 7-day free trial for the ${selected.name} ($${selected.priceAud}) plan.`,
        name ? `Name: ${name}` : "",
        business ? `Venue: ${business}` : "",
        contact ? `Contact: ${contact}` : "",
        note ? `Notes: ${note}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
    window.open(href, "_blank", "noopener,noreferrer");
    setSentHint(
      locale === "zh"
        ? "已打开 WhatsApp 销售对话。"
        : "Opened WhatsApp sales chat with your selected plan.",
    );
  }

  return (
    <div className="b2b-hub" data-hub="cashflow">
      <section className="b2b-hero">
        <div className="eyebrow">
          <BriefcaseBusiness className="h-3.5 w-3.5" />
          {locale === "zh" ? "B2B 变现中心" : "B2B & Partner Solutions"}
        </div>
        <h1>
          {locale === "zh"
            ? "把目录流量变成持续现金流水"
            : "Turn directory traffic into recurring cashflow"}
        </h1>
        <p>
          {locale === "zh"
            ? `ELITE ${ELITE_MONTHLY_PRICE} · VIP ${VIP_MONTHLY_PRICE}——7 天免费试用后再付费。`
            : `ELITE ${ELITE_MONTHLY_PRICE} or VIP ${VIP_MONTHLY_PRICE} — try free for 7 days, then pay only if satisfied.`}
        </p>
        <div className="b2b-hero-pills">
          <span>
            <Sparkles className="h-3.5 w-3.5" />
            ELITE {ELITE_MONTHLY_PRICE}
          </span>
          <span>
            <Crown className="h-3.5 w-3.5" />
            VIP {VIP_MONTHLY_PRICE}
          </span>
        </div>
      </section>

      <PricingPlans onSelectPlan={selectPlan} />

      <section
        id="partner-lead"
        className="b2b-lead scroll-mt-24"
        aria-label="Partner lead capture"
      >
        <div>
          <div className="eyebrow">Lead desk</div>
          <h2>{plan.ctaText}</h2>
          <p>
            {locale === "zh"
              ? "选择 ELITE 或 VIP，留下联系方式，我们会通过 WhatsApp 跟进。"
              : "Pick ELITE or VIP, share your details, and we’ll follow up on WhatsApp."}
          </p>
          <div className="b2b-direct-ctas">
            <a
              href={buildWhatsAppHref(
                null,
                `Hi HeyBro, I'd like to start the 7-day free trial for the ${plan.name} ($${plan.priceAud}) plan.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="b2b-direct whatsapp"
            >
              <MessageCircle className="h-4 w-4" />
              {locale === "zh" ? "WhatsApp 销售" : "Business Sales WhatsApp"}
            </a>
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="b2b-direct telegram"
            >
              <Send className="h-4 w-4" />
              Telegram @{PARTNER_TELEGRAM.replace(/^@/, "")}
            </a>
          </div>
        </div>
        <form className="b2b-form" onSubmit={onSubmit}>
          <fieldset className="b2b-plan-radios">
            <legend>{locale === "zh" ? "选择方案" : "Select plan"}</legend>
            <div className="flex flex-col gap-2 sm:flex-row">
              {AD_PLANS.map((item) => (
                <label
                  key={item.id}
                  id={item.id === "vip" ? "vip-upgrade" : undefined}
                  className={`flex flex-1 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                    active === item.id
                      ? "border-amber-400 bg-amber-500/10 text-amber-100"
                      : "border-neutral-700 text-neutral-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="ad-plan"
                    value={item.id}
                    checked={active === item.id}
                    onChange={() => selectPlan(item.id)}
                  />
                  <span>
                    {item.name} · ${item.priceAud}/mo
                    {item.highlight ? " ★" : ""}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label>
            <span>{locale === "zh" ? "联系人" : "Your name"}</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Alex"
              required
            />
          </label>
          <label>
            <span>{locale === "zh" ? "场所 / 品牌" : "Venue or brand"}</span>
            <input
              value={business}
              onChange={(event) => setBusiness(event.target.value)}
              placeholder="Sydney CBD boutique"
              required
            />
          </label>
          <label>
            <span>WhatsApp / WeChat / Email</span>
            <input
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              placeholder="+61… / WeChat ID / email"
              required
            />
          </label>
          <label>
            <span>{locale === "zh" ? "需求备注" : "What do you need?"}</span>
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={
                locale === "zh"
                  ? "例如：开通 VIP 置顶、ELITE 落地页…"
                  : "e.g. VIP top slot, ELITE landing page…"
              }
              rows={3}
            />
          </label>
          <Button type="submit" className="b2b-submit">
            <Send className="h-4 w-4" />
            {plan.ctaText}
          </Button>
          {sentHint ? <p className="b2b-sent">{sentHint}</p> : null}
        </form>
      </section>
    </div>
  );
}
