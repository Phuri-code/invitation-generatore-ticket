import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarHeart,
  Check,
  CreditCard,
  Globe2,
  Images,
  Languages,
  MapPin,
  Music4,
  Palette,
  QrCode,
  Share2,
  Upload,
  Users,
} from "lucide-react";
import { TemplateArt, TemplateCard } from "@/components/templates/TemplateArt";
import { Reveal } from "@/components/shared/Reveal";
import { GoldDivider, GoldDust, LotusMark, PetalField } from "@/components/decorations/Khmer";
import { TEMPLATES } from "@/lib/templates";
import { DEMO_IMAGES } from "@/lib/demo";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#180a10] text-cream">
      <img
        src={DEMO_IMAGES.hero}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-75"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#180a10]/65 via-[#180a10]/25 to-[#180a10]/95" />
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_25%_45%,rgba(96,32,45,0.25),transparent_70%)]" />
      <div className="absolute inset-0 khmer-pattern opacity-20" />
      <GoldDust />
      <PetalField className="hidden sm:block" color="#d9a0ac" />

      <div className="container-page relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:py-24">
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-300">
              <span className="h-px w-10 bg-gold-400/70" />
              Cambodian weddings, beautifully digital
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h1 className="mt-6 max-w-2xl font-display text-[clamp(2.9rem,6.2vw,5.2rem)] font-medium leading-[0.95] tracking-[-0.02em] text-cream">
              Create your beautiful
              <span className="mt-1 block italic text-gold-300">wedding invitation</span>
            </h1>
          </Reveal>

          <Reveal delay={0.16}>
            <p className="mt-6 max-w-xl text-[15px] leading-8 text-cream/70 sm:text-base">
              A living invitation with your photographs, music, ceremony schedule, map and
              RSVP — wrapped in the gold, ruby and lotus motifs of Khmer tradition. Build it
              yourself in minutes.
            </p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="btn-gold px-7 py-3.5">
                Create your invitation
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/templates"
                className="btn border border-cream/25 px-7 py-3.5 text-cream hover:border-cream/60 hover:bg-white/[0.06]"
              >
                Explore templates
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.32}>
            <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-[12px] text-cream/55">
              {["Khmer & English", "No coding needed", "Mobile-first", "Shareable link"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-gold-300" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.2} y={40} className="relative mx-auto w-full max-w-[360px] lg:max-w-[400px]">
          <div className="absolute -inset-6 rounded-[2.5rem] bg-gold-400/10 blur-3xl" aria-hidden="true" />
          <div className="relative rotate-[-2.5deg] overflow-hidden rounded-[1.6rem] border border-gold-200/20 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.9)] transition duration-700 hover:rotate-0">
            <div className="aspect-[3/4.1] w-full">
              <TemplateArt template={TEMPLATES[0]} />
            </div>
          </div>
          <div className="absolute -left-5 top-10 hidden rotate-[-6deg] rounded-2xl border border-white/15 bg-white/95 px-4 py-3 text-ink shadow-lift sm:block">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                <Music4 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold">Your music</p>
                <p className="text-[10px] text-ink/50">Khmer Dreams · looping</p>
              </div>
            </div>
          </div>
          <div className="absolute -right-3 top-[42%] hidden rotate-[4deg] rounded-2xl border border-white/15 bg-white/95 px-4 py-3 text-ink shadow-lift sm:block">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eef5ef] text-[#2f6b54]">
                <Users className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] font-semibold">RSVP live</p>
                <p className="text-[10px] text-ink/50">124 guests attending</p>
              </div>
            </div>
          </div>
          <Link
            href="/invitation/sok-dara-and-srey-neang"
            className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-gold-300/40 bg-[#241017]/90 px-4 py-2.5 text-[11px] font-semibold text-gold-200 backdrop-blur transition hover:border-gold-300 hover:text-gold-100"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-300 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-300" />
            </span>
            Open the live demo invitation
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </div>

      <div className="relative border-t border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="container-page grid grid-cols-2 gap-6 py-5 text-center sm:grid-cols-4">
          {[
            ["6", "Heirloom templates"],
            ["3", "Languages"],
            ["10+", "Invitation sections"],
            ["∞", "Beautiful memories"],
          ].map(([value, label]) => (
            <div key={label}>
              <p className="font-display text-2xl text-gold-200">{value}</p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.2em] text-cream/45">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TemplateShowcase() {
  return (
    <section className="relative py-20 sm:py-24" id="templates">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <Reveal>
              <p className="eyebrow">The collection</p>
              <h2 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">
                Designed for your <span className="italic text-gold-700">love story</span>
              </h2>
              <p className="mt-4 text-[15px] leading-7 text-ink/60">
                Six original themes — from royal Khmer gold to quiet editorial minimalism.
                Every template is a living, fully interactive invitation.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <Link href="/templates" className="btn-outline">
              View all templates
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((template, index) => (
            <Reveal key={template.id} delay={index * 0.06} y={30}>
              <TemplateCard template={template} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: Upload,
    title: "Your own photographs",
    description: "Drag in engagement photos and upload them at full quality. Reorder, crop and set a cover.",
    tint: "bg-[#f4ece0] text-[#8a5a1f]",
  },
  {
    icon: Music4,
    title: "Your song, your moment",
    description: "Upload an MP3 or WAV. Guests press play once and your music floats with them as they scroll.",
    tint: "bg-[#f2e7ef] text-[#8d4c5e]",
  },
  {
    icon: Palette,
    title: "Royal Khmer palettes",
    description: "Gold, ruby, champagne and lotus pink — every colour is adjustable in the visual editor.",
    tint: "bg-[#f5e9e2] text-[#9c5b35]",
  },
  {
    icon: Languages,
    title: "Khmer, English & Chinese",
    description: "Every label is translated. Khmer typography is tuned for proper line height and wrapping.",
    tint: "bg-[#eaf0ec] text-[#2f6b54]",
  },
  {
    icon: CalendarHeart,
    title: "Live countdown",
    description: "A precise countdown to your ceremony, calculated against Phnom Penh time — correct anywhere.",
    tint: "bg-[#f1e9dd] text-[#9a6c2c]",
  },
  {
    icon: MapPin,
    title: "Maps that guide guests",
    description: "Venue details, an embedded map and one-tap directions so nobody gets lost.",
    tint: "bg-[#e9eef5] text-[#43577d]",
  },
  {
    icon: Users,
    title: "RSVP & guest list",
    description: "Guests respond in seconds. Track attendance, plus-ones, and importing your list from CSV.",
    tint: "bg-[#f3ece6] text-[#7a5a44]",
  },
  {
    icon: QrCode,
    title: "QR & payment code",
    description: "Show your invitation QR and an optional ABA or Wing gift QR in one elegant panel.",
    tint: "bg-[#efeaf5] text-[#5b3b79]",
  },
  {
    icon: Share2,
    title: "Made for sharing",
    description: "Rich Telegram, WhatsApp and Facebook previews, with a unique, memorable link.",
    tint: "bg-[#eaf2f0] text-[#2f6b54]",
  },
];

export function Features() {
  return (
    <section className="relative overflow-hidden bg-[#f4ecdd] py-20 sm:py-24" id="features">
      <div className="absolute inset-0 khmer-pattern opacity-40" aria-hidden="true" />
      <div className="container-page relative">
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <p className="eyebrow">Everything included</p>
            <h2 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              More than an invitation.<br />
              <span className="italic text-gold-700">A celebration website.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-ink/60">
              Your guests arrive for the invitation and stay for the story — every detail
              they need, in one beautiful place.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <Reveal key={feature.title} delay={index * 0.04} y={22}>
              <div className="group h-full rounded-3xl border border-[#3d2a12]/[0.07] bg-white/70 p-6 backdrop-blur-sm transition duration-500 hover:-translate-y-1 hover:bg-white hover:shadow-soft">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${feature.tint}`}>
                  <feature.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-display text-xl font-medium">{feature.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-ink/55">{feature.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    number: "01",
    title: "Choose a template",
    body: "Pick from six original Khmer wedding themes. Preview each one with your names.",
  },
  {
    number: "02",
    title: "Add photos & music",
    body: "Upload portraits, gallery moments and your favourite song. Everything is stored safely.",
  },
  {
    number: "03",
    title: "Tell your story",
    body: "Write your message in Khmer and English, add ceremonies, venue details and gift QR.",
  },
  {
    number: "04",
    title: "Preview & polish",
    body: "See exactly what guests see. Undo, auto-save, and switch desktop or mobile preview.",
  },
  {
    number: "05",
    title: "Publish & share",
    body: "One click gives you a beautiful link with a rich preview for Telegram, WhatsApp and Facebook.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-24" id="how-it-works">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">
                From first photo to<br />
                <span className="italic text-gold-700">first guest</span> in minutes.
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-7 text-ink/60">
                No design software, no coding, no confusing settings. A guided editor with a
                live preview and auto-save — so you can create on your phone between
                ceremony preparations.
              </p>
              <Link href="/register" className="btn-primary mt-7">
                Start building free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <div className="mt-8 flex items-center gap-3 text-[11px] text-ink/45">
                <LotusMark className="h-7 w-7 text-gold-600" />
                <span>Your draft is always saved, always yours.</span>
              </div>
            </Reveal>
          </div>

          <ol className="relative space-y-3">
            <span className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-gold-400/60 via-gold-400/20 to-transparent" aria-hidden="true" />
            {STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.08} y={24}>
                <li className="relative flex gap-5 rounded-3xl border border-transparent bg-white/60 p-5 transition hover:border-black/[0.06] hover:bg-white hover:shadow-soft sm:p-6">
                  <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold-400/40 bg-cream font-display text-lg text-gold-700">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-medium">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-ink/55">{step.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function DemoShowcase() {
  const sectionPreview = [
    { icon: CalendarHeart, label: "Countdown", detail: "Days · hours · minutes" },
    { icon: Images, label: "Gallery", detail: "Masonry & lightbox" },
    { icon: MapPin, label: "Location", detail: "Map + directions" },
    { icon: Users, label: "RSVP", detail: "Saved to your dashboard" },
    { icon: CreditCard, label: "Gift QR", detail: "Upload your ABA code" },
    { icon: Globe2, label: "3 languages", detail: "ខ្មែរ · English · 中文" },
  ];

  return (
    <section className="relative overflow-hidden bg-[#2b0d16] py-20 text-cream sm:py-24">
      <PetalField color="#c98a96" />
      <div className="absolute inset-0 khmer-pattern opacity-20" aria-hidden="true" />
      <div className="container-page relative grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto max-w-[420px]">
            <div className="absolute -inset-6 rounded-full bg-gold-500/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-gold-300/20 shadow-[0_60px_120px_-40px_rgba(0,0,0,0.9)]">
              <img src={DEMO_IMAGES.cover} alt="Sample Khmer wedding invitation" className="aspect-[4/5] w-full object-cover" />
            </div>
            <div className="absolute -bottom-4 -right-3 rounded-2xl border border-gold-300/30 bg-[#1f0a10]/95 px-4 py-3 backdrop-blur">
              <p className="text-[9px] uppercase tracking-[0.24em] text-gold-300/70">Demo invitation</p>
              <p className="mt-0.5 font-display text-lg text-gold-100">Dara & Neang</p>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-300">
              See it in motion
            </p>
            <h2 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              Step inside a real<br />
              <span className="italic text-gold-300">Khmer invitation.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-7 text-cream/65">
              Gold ornaments, floating petals, a traditional ceremony programme and a live
              RSVP — the complete guest experience, ready to explore.
            </p>
          </Reveal>

          <div className="mt-8 grid grid-cols-2 gap-2.5">
            {sectionPreview.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.05}>
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
                  <item.icon className="h-4 w-4 shrink-0 text-gold-300" />
                  <div>
                    <p className="text-xs font-semibold text-cream/85">{item.label}</p>
                    <p className="text-[10px] text-cream/40">{item.detail}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/invitation/sok-dara-and-srey-neang" className="btn-gold">
                Open the demo invitation
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/templates/royal-khmer"
                className="btn border border-cream/20 text-cream hover:bg-white/[0.06]"
              >
                Explore this template
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    question: "Can I write my invitation in Khmer?",
    answer:
      "Yes. Khmer is a first-class language across the platform, using Noto Serif Khmer and Battambang with generous line height. You can choose Khmer, English or Chinese as the invitation language, and every interface label switches with it.",
  },
  {
    question: "Do guests need an account to RSVP?",
    answer:
      "No. Guests open your link, tap RSVP and respond with their name and attendance. Responses appear instantly in your dashboard, and your guest list can also be imported from CSV.",
  },
  {
    question: "Will my music autoplay?",
    answer:
      "Modern browsers block autoplay, so we use an elegant “Open invitation” screen. Guests tap once, then your uploaded music begins and continues with a floating player they can mute at any time.",
  },
  {
    question: "Can I change my invitation after publishing?",
    answer:
      "Absolutely. The editor auto-saves as you work, and publishing simply makes your latest version public. You can unpublish, duplicate or delete invitations at any time.",
  },
  {
    question: "How are photos and music stored?",
    answer:
      "Uploads are validated on the server and stored persistently. This build ships with local disk storage so it runs immediately, and includes a complete Supabase schema plus setup guide for hosted deployments.",
  },
];

export function Faq() {
  return (
    <section className="py-20 sm:py-24" id="faq">
      <div className="container-narrow">
        <div className="text-center">
          <Reveal>
            <p className="eyebrow">Questions</p>
            <h2 className="mt-3 font-display text-4xl font-medium tracking-tight sm:text-5xl">
              A few things to know
            </h2>
          </Reveal>
        </div>

        <div className="mt-10 divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {FAQS.map((faq, index) => (
            <Reveal key={faq.question} delay={index * 0.04}>
              <details className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-ink">
                  {faq.question}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold-500/30 text-gold-700 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/55">{faq.answer}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-[#1c1510] py-20 text-cream sm:py-24">
      <div className="absolute inset-0 khmer-pattern opacity-20" aria-hidden="true" />
      <GoldDust />
      <div className="container-narrow relative text-center">
        <Reveal>
          <LotusMark className="mx-auto h-12 w-12 text-gold-400" />
          <h2 className="mt-6 font-display text-4xl font-medium tracking-tight sm:text-5xl lg:text-6xl">
            Your love story deserves
            <span className="mt-1 block italic text-gold-300">a beautiful beginning.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-7 text-cream/60">
            Join the couples bringing Khmer wedding tradition into a new, luminous digital age.
            Create your invitation today — it takes minutes.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/register" className="btn-gold px-8 py-3.5">
              Create your invitation
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="btn border border-cream/25 px-8 py-3.5 text-cream hover:bg-white/[0.06]"
            >
              Sign in to your dashboard
            </Link>
          </div>
          <GoldDivider className="mt-12 text-gold-400/50" />
        </Reveal>
      </div>
    </section>
  );
}
