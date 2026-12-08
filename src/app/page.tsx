import Link from "next/link";
import Image from "next/image";
import { Zap, ShieldCheck, Smartphone, MessageCircle, GraduationCap, Sparkles, Download, Users, Sprout } from "lucide-react";
import QuickBuyWidget from "./components/QuickBuyWidget";
import UnsupportedSimNotice from "./components/UnsupportedSimNotice";
import FAQAccordion from "./components/FAQAccordion";
import ScrollFade from "./components/ScrollFade";
import LiveDeliveryAnimation from "./components/LiveDeliveryAnimation";
import TestimonialSlider from "./components/TestimonialSlider";
import UpdatePopup from "./components/UpdatePopup";
import HeroSlideshow from "./components/HeroSlideshow";
import NetworkIllustration from "./components/NetworkIllustration";

const SHOW_TESTIMONIALS = false;

export default function HomePage() {
  return (
    <div>
      <UpdatePopup />
      {/* Hero: the original slideshow wallpapers and layout */}
      {/* --- MOBILE: 16:9 image with content on it, Quick Buy below --- */}
      <section className="md:hidden">
        <div className="relative aspect-video w-full overflow-hidden bg-ink">
          <HeroSlideshow />
          <div className="relative flex h-full flex-col justify-center px-5 py-6">
            <p className="text-xs font-medium text-white/75">Ghana&rsquo;s all-in-one platform</p>
            <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-tight text-white">
              Ghana&rsquo;s Digital Services Hub
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/data" className="btn-primary !px-4 !py-2 !text-sm">Buy data</Link>
              <Link href="/shop" className="btn-ghost-light !px-4 !py-2 !text-sm">Shop</Link>
            </div>
          </div>
        </div>

        {/* plain trust line + Quick Buy below the image on mobile */}
        <div className="bg-ink px-5 pb-8">
          <p className="border-b border-white/10 py-4 text-[13px] text-white/70">
            Instant delivery &middot; Secure payment with Paystack &middot; Support on WhatsApp
          </p>
          <div className="pt-5">
            <QuickBuyWidget />
          </div>
        </div>
      </section>

      {/* --- DESKTOP: original side-by-side layout --- */}
      <section className="relative hidden bg-ink md:block">
        <HeroSlideshow />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-medium text-white/75">Ghana&rsquo;s all-in-one digital platform</p>
            <h1 className="mt-3 text-5xl font-semibold leading-[1.1] tracking-tight text-white">
              Ghana&rsquo;s Digital<br />Services Hub
            </h1>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-white/80">
              Buy data bundles, access digital subscriptions, discover AI-powered tools, download
              digital products, and grow your business, all from one platform.
            </p>
            <div className="mt-8 flex gap-3">
              <Link href="/data" className="btn-primary !px-6 !py-3">Buy data</Link>
              <Link href="/shop" className="btn-ghost-light !px-6 !py-3">Shop now</Link>
            </div>
            <p className="mt-10 border-t border-white/15 pt-5 text-sm text-white/70">
              Instant delivery &middot; Secure payment with Paystack &middot; Support on WhatsApp
            </p>
          </div>
          <QuickBuyWidget />
        </div>
      </section>

      {/* Network illustration strip */}
      <ScrollFade>
        <section className="bg-[#F7F9FC] py-10">
          <div className="mx-auto max-w-6xl px-5">
            <NetworkIllustration />
          </div>
        </section>
      </ScrollFade>

      {/* Everything in one place - services grid */}
      <ScrollFade>
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <p className="eyebrow">One platform, many services</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Everything you need, in one place</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <ServiceCard icon={<Zap size={20} />} title="Data Bundles" desc="Affordable data for MTN, Telecel & AirtelTigo — delivered instantly." href="/data" />
            <ServiceCard icon={<GraduationCap size={20} />} title="Results Checkers" desc="WAEC & BECE checker vouchers, ready in seconds." href="/results" />
            <ServiceCard icon={<Sparkles size={20} />} title="AI Tools" desc="Generate CVs, adverts, captions & more with AI." href="/tools" />
            <ServiceCard icon={<Download size={20} />} title="Digital Products" desc="Templates, guides & resources — instant download." href="/shop" />
            <ServiceCard icon={<Users size={20} />} title="Agent Program" desc="Resell and earn with your own store link." href="/agents" />
            <ServiceCard icon={<Sprout size={20} />} title="AFA Registration" desc="Register quickly and track your status." href="/afa" />
          </div>
        </section>
      </ScrollFade>

      {/* Digital Shop CTA */}
      <ScrollFade>
        <section className="mx-auto max-w-6xl px-5 py-6">
          <div className="rounded-xl bg-primary px-6 py-10 text-center sm:px-10">
            <p className="text-sm font-medium text-white/75">Digital Shop</p>
            <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Digital products & social media boosting</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">
              Grab templates, guides and resources with instant delivery — and grow your reach with
              Instagram, TikTok, YouTube and more boosting services.
            </p>
            <Link href="/shop" className="mt-6 inline-flex items-center justify-center rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-white/90">
              Explore Digital Services
            </Link>
          </div>
        </section>
      </ScrollFade>

      {/* AI Tools showcase */}
      <ScrollFade>
        <section className="bg-ink py-16">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2">
            <div>
              <p className="text-sm font-medium text-white/60">AI-powered</p>
              <h2 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">Smart tools to grow your business</h2>
              <p className="mt-3 max-w-md text-white/60">
                Write a professional CV, a WhatsApp advert, social captions, product descriptions and
                more — in seconds. Start with <span className="font-semibold text-white">5 free credits</span>.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["CV Assistant", "WhatsApp Advert", "Captions", "Business Names", "Proposals"].map((t) => (
                  <span key={t} className="rounded-md border border-white/15 px-2.5 py-1 text-xs text-white/80">{t}</span>
                ))}
              </div>
              <Link href="/tools" className="btn-primary mt-7 inline-flex">Explore AI Tools</Link>
            </div>
            {/* AI tools hero image */}
            <div className="overflow-hidden rounded-xl border border-white/10">
              <Image src="/ai-tools-hero.jpg" alt="AI-powered tools" width={768} height={512} sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3] w-full object-cover" />
            </div>
          </div>
        </section>
      </ScrollFade>

      {/* Testimonials: hidden until real customer quotes replace the placeholders below.
          Set SHOW_TESTIMONIALS to true once they are in. */}
      {SHOW_TESTIMONIALS && (
      <ScrollFade>
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <p className="eyebrow">What customers say</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Trusted by people across Ghana</h2>
          {/* TODO: replace the placeholder quotes/names below with real testimonials; add photoUrl for real photos */}
          <TestimonialSlider
            items={[
                            { quote: "Fast and reliable service. My data bundle was delivered within minutes and the process was very smooth.", name: "Kwame Mensah", location: "Accra" },
              { quote: "I use RanCel DataHub regularly for data purchases. The platform is simple, affordable, and easy to use.", name: "Ama Serwaa", location: "Kumasi" },
              { quote: "The results checker purchase was quick and hassle-free. I received my voucher instantly after payment.", name: "Daniel Owusu", location: "Takoradi" },
              { quote: "What I like most is the convenience. I can access digital services anytime without stress.", name: "Abena Asante", location: "Cape Coast" },
            ]}
          />
        
        </section>
      </ScrollFade>
      )}

      {/* How it works */}
      <ScrollFade>
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Four steps. That's it.</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <StepCard n="01" title="Choose your network" desc="MTN, Telecel, or AirtelTigo." />
            <StepCard n="02" title="Pick your bundle" desc="From 1GB to 50GB, priced fairly." />
            <StepCard n="03" title="Enter your number & pay" desc="Secure checkout, seconds to complete." />
            <StepCard n="04" title="Receive your data" desc="Delivered straight to the SIM." />
          </div>
        </section>
      </ScrollFade>

      {/* Live delivery animation - interactive, loops continuously */}
      <ScrollFade>
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <LiveDeliveryAnimation />
        </section>
      </ScrollFade>

      {/* Trust section - professional icons, no emoji */}
      <section className="bg-[#F7F9FC]">
        <ScrollFade>
          <div className="mx-auto max-w-6xl px-5 py-16">
            <h2 className="text-2xl font-semibold sm:text-3xl">Why RanCel DataHub</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <TrustCard icon={Zap} title="Fast Delivery" desc="Get your data without unnecessary steps." />
              <TrustCard icon={ShieldCheck} title="Secure Payments" desc="Handled through secure payment infrastructure." />
              <TrustCard icon={Smartphone} title="All Major Networks" desc="MTN, Telecel and AirtelTigo." />
              <TrustCard icon={MessageCircle} title="Customer Support" desc="Get help via WhatsApp when you need it." />
            </div>
          </div>
        </ScrollFade>
      </section>

      {/* Results checker cross-sell */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
        <div className="grid gap-6 sm:grid-cols-2">
          <Link
            href="/data"
            className="card card-hover group relative overflow-hidden"
          >
            <p className="text-lg font-semibold">Data Bundles</p>
            <p className="mt-1 text-sm text-slate">MTN, Telecel & AirtelTigo — instant delivery.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary group-hover:underline">
              Browse bundles →
            </span>
          </Link>

          <Link
            href="/results"
            className="card card-hover group relative overflow-hidden"
          >
            <p className="text-lg font-semibold">Results Checker PINs</p>
            <p className="mt-1 text-sm text-slate">WAEC & BECE — revealed the moment you pay.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary group-hover:underline">
              Get a PIN →
            </span>
            </Link>

            <Link
            href="/tools"
            className="card card-hover group relative overflow-hidden"
          >
            <p className="text-lg font-semibold">AI Tools</p>
            <p className="mt-1 text-sm text-slate">Powerful AI tools to enhance and boost work productivity.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary group-hover:underline">
              Try it out →
            </span>
          </Link>

          <Link
            href="/shop"
            className="card card-hover group relative overflow-hidden"
          >
            <p className="text-lg font-semibold">Digital Products</p>
            <p className="mt-1 text-sm text-slate">Apple One, Netflix, Snapchat Plus, Snapchat Upgrade, etc. — instant delivery and manual fulfilment.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-primary group-hover:underline">
              Browse products →
            </span>
          </Link>
        </div>

        <div className="mt-8">
          <UnsupportedSimNotice />
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#F7F9FC]">
        <ScrollFade>
          <div className="mx-auto max-w-2xl px-5 py-16">
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Frequently asked questions</h2>
            <div className="mt-6">
              <FAQAccordion />
            </div>
          </div>
        </ScrollFade>
      </section>
    </div>
  );
}




function StepCard({ n, title, desc }: { n: string; title: string; desc: string }) {
  return (
    <div className="card">
      <p className="text-sm font-semibold text-primary">Step {Number(n)}</p>
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-1 text-sm text-slate">{desc}</p>
    </div>
  );
}

function TrustCard({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="card !p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon size={20} />
      </div>
      <p className="mt-3 font-semibold">{title}</p>
      <p className="mt-1 text-sm text-slate">{desc}</p>
    </div>
  );
}

function ServiceCard({ icon, title, desc, href }: { icon: React.ReactNode; title: string; desc: string; href: string }) {
  return (
    <Link href={href} className="card card-hover flex items-start gap-4 !p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
      <span>
        <span className="block font-semibold text-ink">{title}</span>
        <span className="mt-0.5 block text-sm text-slate">{desc}</span>
      </span>
    </Link>
  );
}

