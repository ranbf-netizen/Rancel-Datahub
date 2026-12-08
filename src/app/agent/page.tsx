"use client";

import { useEffect, useState } from "react";
import FloatingJoinButton from "../components/FloatingJoinButton";
import StatusBadge from "../components/StatusBadge";
import { DashboardSkeleton } from "../components/Skeleton";
import { Wallet, Coins, ShoppingCart, TrendingUp } from "lucide-react";


type Profile = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";
  walletBalance: number;
  earningsBalance: number;
  discountPercent: number;
};

type Bundle = { id: string; network: string; dataSizeGb: number; sellingPrice: number; costPrice: number };
type Transaction = { id: string; type: string; amount: number; status: string; description: string | null; createdAt: string };
type Sale = { id: string; bundleId: string; beneficiaryNumber: string; resellerCost: number; customerPrice: number; profit: number; status: string; createdAt: string };
type StoreOrder = { id: string; dataSizeGb: number; network: string; beneficiaryNumber: string; amount: number; commission: number; paymentStatus: string; fulfillmentStatus: string; createdAt: string };
type AfaOffer = { id: string; fullName: string; phoneNumber: string; town: string; occupation: string; amount: number; paymentStatus: string; supplierStatus: string | null; createdAt: string };

type DigitalOrder = { id: string; title: string; amount: number; profit: number; paymentStatus: string; createdAt: string };

type ActivePanel = "prices" | "digital" | "topup" | "withdraw" | "payout" | "afa" | "store" | "api" | null;

const PER_PAGE = 10;

export default function AgentDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<{ todaySalesCount: number; todayRevenue: number; totalProfit: number; totalSalesCount: number } | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [storeOrders, setStoreOrders] = useState<StoreOrder[]>([]);
  const [digitalOrders, setDigitalOrders] = useState<DigitalOrder[]>([]);
  const [digitalPage, setDigitalPage] = useState(1);
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [afaOffers, setAfaOffers] = useState<AfaOffer[]>([]);
  const [afaPrice, setAfaPrice] = useState(0);
  const [loading, setLoading] = useState(true);
  const [panel, setPanel] = useState<ActivePanel>(null);
  const [notApplied, setNotApplied] = useState(false);

  // pagination
  const [afaPage, setAfaPage] = useState(1);
  const [salesPage, setSalesPage] = useState(1);
  const [recentSalesPage, setRecentSalesPage] = useState(1);
  const [txPage, setTxPage] = useState(1);

  function load() {
    fetch("/api/agents/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.profile) {
          setNotApplied(true);
        } else {
          setProfile(d.profile);
          setStats(d.stats);
          setTransactions(d.recentTransactions || []);
          setSales(d.recentSales || []);
          setStoreOrders(d.storeOrders || []);
          setDigitalOrders(d.digitalOrders || []);
        }
      })
      .finally(() => setLoading(false));

    fetch("/api/agents/bundles").then((r) => r.json()).then((d) => setBundles(Array.isArray(d) ? d : []));
    fetch("/api/agents/afa")
      .then((r) => r.json())
      .then((d) => {
        setAfaOffers(d.offers || []);
        setAfaPrice(d.price || 0);
      })
      .catch(() => {});
  }

  useEffect(load, []);

  if (loading) return <DashboardSkeleton />;

  if (notApplied) {
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">You haven&rsquo;t applied yet</h1>
        <p className="mt-3 text-slate">Head to the Agents page to apply for a RanCel Agent account.</p>
        <a href="/agents" className="btn-primary mt-6 inline-flex">Become an Agent</a>
      </div>
    );
  }

  if (profile && profile.status !== "APPROVED") {
    const messages: Record<string, string> = {
      PENDING: "Your agent application is under review. We'll notify you once it's approved.",
      REJECTED: "Your agent application wasn't approved. Contact support via WhatsApp for details.",
      SUSPENDED: "Your agent account is currently suspended. Contact support via WhatsApp.",
    };
    return (
      <div className="mx-auto max-w-lg px-5 py-20 text-center">
        <h1 className="text-2xl font-bold">Agent status: {profile.status}</h1>
        <p className="mt-3 text-slate">{messages[profile.status]}</p>
      </div>
    );
  }

  const afaSlice = afaOffers.slice((afaPage - 1) * PER_PAGE, afaPage * PER_PAGE);
  const storeSlice = storeOrders.slice((salesPage - 1) * PER_PAGE, salesPage * PER_PAGE);
  const recentSalesSlice = sales.slice((recentSalesPage - 1) * PER_PAGE, recentSalesPage * PER_PAGE);
  const digitalSlice = digitalOrders.slice((digitalPage - 1) * PER_PAGE, digitalPage * PER_PAGE);
  const txSlice = transactions.slice((txPage - 1) * PER_PAGE, txPage * PER_PAGE);

  return (
    <div className="dash mx-auto max-w-5xl px-5 py-10">
      <p className="eyebrow">Agent</p>
      <h1 className="page-title">Your dashboard</h1>
      <p className="page-lead">Your balances, sales and earnings at a glance.</p>

      {/* Wallet + stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Top-up wallet (for orders)" value={`GH₵ ${profile!.walletBalance.toFixed(2)}`} highlight />
        <StatCard icon={Coins} label="Earnings (withdrawable)" value={`GH₵ ${(profile!.earningsBalance ?? 0).toFixed(2)}`} highlight />
        <StatCard icon={ShoppingCart} label="Today's sales" value={String(stats?.todaySalesCount ?? 0)} />
        <StatCard icon={TrendingUp} label="Total profit" value={`GH₵ ${(stats?.totalProfit ?? 0).toFixed(2)}`} />
      </div>

      {/* Quick actions */}
      <div className="mt-4 flex flex-nowrap gap-3 overflow-x-auto pb-2">
        <button onClick={() => setPanel(panel === "topup" ? null : "topup")} className="btn-primary shrink-0 whitespace-nowrap">Top Up Wallet</button>
        <button onClick={() => setPanel(panel === "prices" ? null : "prices")} className="btn-primary shrink-0 whitespace-nowrap">Price List</button>
        <button onClick={() => setPanel(panel === "digital" ? null : "digital")} className="btn-primary shrink-0 whitespace-nowrap">Sell Shop Products</button>
        <button onClick={() => setPanel(panel === "afa" ? null : "afa")} className="btn-secondary shrink-0 whitespace-nowrap">Create AFA Offer</button>
        <button onClick={() => setPanel(panel === "withdraw" ? null : "withdraw")} className="btn-secondary shrink-0 whitespace-nowrap">Withdraw</button>
        <button onClick={() => setPanel(panel === "payout" ? null : "payout")} className="btn-secondary shrink-0 whitespace-nowrap">Payout Settings</button>
        <button onClick={() => setPanel(panel === "store" ? null : "store")} className="btn-secondary shrink-0 whitespace-nowrap">My Store</button>
        <button onClick={() => setPanel(panel === "api" ? null : "api")} className="btn-secondary shrink-0 whitespace-nowrap">API Access</button>
      </div>

      {panel === "prices" && <PriceListPanel bundles={bundles} discountPercent={profile!.discountPercent} />}
      {panel === "digital" && <DigitalProductsPanel onOpenStore={() => setPanel("store")} />}
              {panel === "topup" && <TopUpPanel />}
      {panel === "withdraw" && <WithdrawPanel balance={profile!.earningsBalance ?? 0} onDone={() => { setPanel(null); load(); }} />}
        {panel === "payout" && <PayoutSettingsPanel />}
      {panel === "afa" && <AfaPanel price={afaPrice} onDone={() => { setPanel(null); load(); }} />}
      {panel === "store" && <StorePanel />}
      {panel === "api" && <ApiKeyPanel />}

      {/* AFA Services */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">AFA Services</h2>
        <div className="inline-flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-4 py-2">
          <span className="text-xs font-medium uppercase tracking-wide text-slate">Current AFA Price</span>
          <span className="text-lg font-bold text-primary">GH₵ {afaPrice.toFixed(2)}</span>
        </div>
      </div>

      <div className="card mt-4 overflow-x-auto !p-2">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr>
              <th className="py-2">Customer</th><th>Phone</th><th>Town</th><th>Occupation</th><th>Amount</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {afaSlice.map((o) => (
              <tr key={o.id} className="border-b border-ink/5">
                <td className="py-2">{o.fullName}</td>
                <td>{o.phoneNumber}</td>
                <td>{o.town}</td>
                <td>{o.occupation}</td>
                <td>GH₵ {o.amount.toFixed(2)}</td>
                <td><StatusBadge status={o.supplierStatus || o.paymentStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {afaOffers.length === 0 && <p className="px-3 py-4 text-sm text-slate">No AFA offers yet.</p>}
      </div>
      <Pager page={afaPage} totalPages={Math.max(1, Math.ceil(afaOffers.length / PER_PAGE))} onChange={setAfaPage} count={afaOffers.length} />

      {/* Store sales */}
      <h2 className="mt-10 text-lg font-semibold">Store Sales</h2>
      <p className="text-xs text-slate">Orders customers placed through your store link. Commission is added to your earnings once an order is delivered.</p>
      <div className="card mt-3 overflow-x-auto !p-2">
        <table className="w-full min-w-[620px] text-sm">
          <thead>
            <tr>
              <th className="py-2">Date &amp; time</th><th>Bundle</th><th>Recipient</th><th>Paid</th><th>Commission</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {storeSlice.map((o) => {
              const delivered = o.fulfillmentStatus === "DELIVERED";
              const failed = o.fulfillmentStatus === "FAILED";
              const unpaid = o.paymentStatus !== "PAID";
              const statusLabel = unpaid ? "Awaiting payment" : delivered ? "Delivered" : failed ? "Failed" : "Processing";
                            return (
                <tr key={o.id} className="border-b border-ink/5">
                  <td className="py-2 whitespace-nowrap">{new Date(o.createdAt).toLocaleString()}</td>
                  <td className="whitespace-nowrap">{o.dataSizeGb}GB {o.network}</td>
                  <td>{o.beneficiaryNumber}</td>
                  <td>GH₵ {o.amount.toFixed(2)}</td>
                  <td className="text-primary">GH₵ {o.commission.toFixed(2)}</td>
                  <td><StatusBadge status={unpaid ? "PENDING" : o.fulfillmentStatus} label={statusLabel} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {storeOrders.length === 0 && <p className="px-3 py-4 text-sm text-slate">No store sales yet. Share your store link to start earning commission.</p>}
      </div>
      <Pager page={salesPage} totalPages={Math.max(1, Math.ceil(storeOrders.length / PER_PAGE))} onChange={setSalesPage} count={storeOrders.length} />

      {/* Shop product sales through the store link */}
      <h2 className="mt-10 text-lg font-semibold">Shop Product Sales</h2>
      <p className="text-xs text-slate">Shop products customers bought through your links. Your profit is added to your earnings as soon as they pay.</p>
      <div className="card mt-3 overflow-x-auto !p-2">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr>
              <th className="py-2">Date &amp; time</th><th>Product</th><th>Paid</th><th>Your profit</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {digitalSlice.map((o) => {
              const paid = o.paymentStatus === "PAID";
              return (
                <tr key={o.id} className="border-b border-ink/5">
                  <td className="py-2 whitespace-nowrap">{new Date(o.createdAt).toLocaleString()}</td>
                  <td>{o.title}</td>
                  <td>GH₵ {o.amount.toFixed(2)}</td>
                  <td className="text-primary">GH₵ {o.profit.toFixed(2)}</td>
                  <td><StatusBadge tone={paid ? "good" : "warn"} label={paid ? "Paid" : "Awaiting payment"} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {digitalOrders.length === 0 && <p className="px-3 py-4 text-sm text-slate">No shop product sales yet. Tap &ldquo;Sell Shop Products&rdquo; to set your prices and get your store link.</p>}
      </div>
      <Pager page={digitalPage} totalPages={Math.max(1, Math.ceil(digitalOrders.length / PER_PAGE))} onChange={setDigitalPage} count={digitalOrders.length} />

      {/* Recent sales */}
      <h2 className="mt-10 text-lg font-semibold">Recent Sales</h2>
      <div className="card mt-3 overflow-x-auto !p-2">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr>
              <th className="py-2">Recipient</th><th>Cost</th><th>Charged</th><th>Profit</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recentSalesSlice.map((s) => (
              <tr key={s.id} className="border-b border-ink/5">
                <td className="py-2">{s.beneficiaryNumber}</td>
                <td>GH₵ {s.resellerCost.toFixed(2)}</td>
                <td>GH₵ {s.customerPrice.toFixed(2)}</td>
                <td className="text-primary">GH₵ {s.profit.toFixed(2)}</td>
                <td><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {sales.length === 0 && <p className="px-3 py-4 text-sm text-slate">No sales yet.</p>}
      </div>
      <Pager page={recentSalesPage} totalPages={Math.max(1, Math.ceil(sales.length / PER_PAGE))} onChange={setRecentSalesPage} count={sales.length} />

      {/* Recent transactions */}
      <h2 className="mt-10 text-lg font-semibold">Recent Transactions</h2>
      <div className="mt-3 space-y-2">
        {txSlice.map((t) => (
          <div key={t.id} className="card flex items-center justify-between text-sm">
            <div>
              <p className="font-medium">{t.description || t.type}</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate">{new Date(t.createdAt).toLocaleString()} <StatusBadge status={t.status} /></p>
            </div>
            <span className={t.amount >= 0 ? "text-primary font-semibold" : "text-ghRed font-semibold"}>
              {t.amount >= 0 ? "+" : ""}GH₵ {t.amount.toFixed(2)}
            </span>
          </div>
        ))}
        {transactions.length === 0 && <p className="text-sm text-slate">No transactions yet.</p>}
      </div>
            <Pager page={txPage} totalPages={Math.max(1, Math.ceil(transactions.length / PER_PAGE))} onChange={setTxPage} count={transactions.length} />

                  <FloatingJoinButton
        href="https://chat.whatsapp.com/G1CXfZyi9UuDg5cZ1brdSX"
        label="Join Agent Community"
        icon="community"
        color="blue"
        position="bottom-4 left-4"
      />
    </div>
  );
}

function Pager({ page, totalPages, onChange, count }: { page: number; totalPages: number; onChange: (p: number) => void; count: number }) {
  if (count === 0) return null;
  return (
    <div className="mt-3 flex items-center justify-between text-sm">
      <span className="text-slate">{count} total</span>
      <div className="flex items-center gap-3">
        <span className="text-slate">Page {page} of {totalPages}</span>
        <button onClick={() => onChange(Math.max(1, page - 1))} disabled={page <= 1} className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-40">Prev</button>
        <button onClick={() => onChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages} className="rounded-md border border-ink/15 px-3 py-1 text-xs font-medium hover:bg-mist disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}

function StatCard({ label, value, highlight, icon: Icon }: { label: string; value: string; highlight?: boolean; icon?: React.ElementType }) {
  return (
    <div className="card !p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate">{label}</p>
        {Icon && (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${highlight ? "bg-primary/10 text-primary" : "bg-ink/[0.05] text-ink/60"}`}>
            <Icon size={16} />
          </span>
        )}
      </div>
      <p className={`mt-2 text-xl font-bold tracking-tight sm:text-2xl ${highlight ? "text-primary" : ""}`}>{value}</p>
    </div>
  );
}

// Matches what the agent API (/api/v1/order) charges: cost + the agent's
// admin-set rate (discountPercent).
function PriceListPanel({ bundles, discountPercent }: { bundles: Bundle[]; discountPercent: number }) {
  const NETWORK_LABELS: Record<string, string> = {
    MTN: "MTN", TELECEL: "Telecel",
    AIRTELTIGO_ISHARE: "AirtelTigo (iShare)", AIRTELTIGO_BIGTIME: "AirtelTigo (BigTime)",
  };
  const sorted = [...bundles].sort(
    (a, b) => a.network.localeCompare(b.network) || a.dataSizeGb - b.dataSizeGb
  );

  return (
    <div className="card mt-4">
      <p className="text-sm font-semibold">Your agent price list</p>
      <p className="mt-1 text-xs text-slate">
        As an approved agent you get every data bundle at a special agent rate. The prices below
        are exactly what is taken from your wallet for each bundle.
      </p>
      <div className="card mt-4 overflow-x-auto !p-2">
        <table className="w-full min-w-[420px] text-sm">
          <thead>
            <tr>
              <th className="py-2">Network</th><th>Bundle</th><th>Validity</th><th className="text-right">Your price</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((b) => (
              <tr key={b.id} className="border-b border-ink/5">
                <td className="py-2 whitespace-nowrap">{NETWORK_LABELS[b.network] || b.network}</td>
                <td className="font-medium">{b.dataSizeGb}GB</td>
                <td className="text-slate">{(b as any).validityDays ?? "—"} days</td>
                <td className="text-right font-semibold text-primary">
                  GH₵ {(Math.round(b.costPrice * (1 + discountPercent / 100) * 100) / 100).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {sorted.length === 0 && <p className="px-3 py-4 text-sm text-slate">No bundles available yet.</p>}
      </div>
    </div>
  );
}


function WithdrawPanel({ balance, onDone }: { balance: number; onDone: () => void }) {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      setError("Minimum withdrawal amount is GH₵10.");
      return;
    }

    if (numericAmount > balance) {
      setError("Insufficient balance. Please enter an amount within your available balance.");
      return;
    }

    setLoading(true);

    try {
      // Confirm that payout details have been saved.
      const settingsRes = await fetch("/api/agents/payout-settings");
      const settings = await settingsRes.json();

      if (!settingsRes.ok) {
        setError(settings.error || "Unable to verify your payout details.");
        return;
      }

      if (!settings.momoPhone || !settings.momoNetwork) {
        setError("Please set up your Mobile Money payout details before requesting a withdrawal.");
        return;
      }

      // Submit withdrawal request.
      const res = await fetch("/api/agents/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: numericAmount }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Withdrawal request failed. Please try again.");
        return;
      }

      setAmount("");
      onDone();
    } catch {
      setError("Something went wrong. Please check your internet connection and try again.");
    } finally {
      setLoading(false);
    }
  }






  return (
    <form onSubmit={submit} className="card mt-4 max-w-md space-y-3">
      <p className="text-sm font-semibold">Withdraw earnings</p>
      <p className="text-xs text-slate">Available to withdraw: GH₵ {balance.toFixed(2)} · Minimum GH₵ 10</p>
      <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (GH₵)" type="number" step="0.01" className="field" required />
      <p className="text-xs text-slate">We'll settle this to you manually — usually within 24 hours.</p>
      {error && <p className="text-sm text-ghRed">{error}</p>}
      <button className="btn-primary w-full" disabled={loading}>{loading ? "Requesting…" : "Request Withdrawal"}</button>
    </form>
  );
}


const PAYOUT_NETWORKS = [
  { value: "MTN", label: "MTN Mobile Money", image: "/images/mtn-momo.jpg" },
  { value: "TELECEL", label: "Telecel Cash", image: "/images/telecel-cash.jpg" },
  { value: "AIRTELTIGO", label: "AT Money", image: "/images/at-money.jpg" },
];

function PayoutSettingsPanel() {
  const [phone, setPhone] = useState("");
  const [network, setNetwork] = useState("MTN");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/agents/payout-settings");
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Could not load payout settings.");
          return;
        }

        setPhone(data.momoPhone || "");
        setNetwork(data.momoNetwork || "MTN");
      } catch {
        setError("Unable to load your payout details.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^0\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit Ghanaian Mobile Money number.");
      return;
    }

    setSaving(true);

    try {
      const res = await fetch("/api/agents/payout-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, network }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not save payout details.");
        return;
      }

      setPhone(data.momoPhone || phone);
      setNetwork(data.momoNetwork || network);
      setMessage("Your payout details have been saved successfully.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="card mt-4 text-sm text-slate">Loading payout settings...</div>;
  }

  return (
    <form onSubmit={save} className="card mt-4 max-w-md space-y-4">
      <div>
        <p className="text-sm font-semibold">Mobile Money Payout Settings</p>
        <p className="mt-1 text-xs text-slate">
          Set the Mobile Money account where your agent withdrawals should be paid.
        </p>
      </div>

      <div>
        <label className="label">Select your network</label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {PAYOUT_NETWORKS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setNetwork(item.value)}
              className={`rounded-xl border p-2 text-center text-xs ${
                network === item.value
                  ? "border-primary bg-primary/5"
                  : "border-ink/10"
              }`}
            >
              <img
                src={item.image}
                alt={item.label}
                className="mx-auto mb-2 h-10 w-10 rounded-lg object-contain"
              />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Mobile Money number</label>
        <input
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="024XXXXXXX"
          value={phone}
          onChange={(e) =>
            setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          className="field"
          required
        />
      </div>

      {error && <p className="text-sm text-ghRed">{error}</p>}
      {message && <p className="text-sm text-primary">{message}</p>}

      <button
        type="submit"
        disabled={saving}
        className="btn-primary w-full"
      >
        {saving ? "Saving..." : "Save Payout Details"}
      </button>
    </form>
  );
}



function AfaPanel({ price, onDone }: { price: number; onDone: () => void }) {
  const [form, setForm] = useState({
    fullName: "", phoneNumber: "", idNumber: "", dateOfBirth: "",
    town: "", occupation: "", region: "", cropProduce: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/agents/afa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Could not create offer."); return; }
    onDone();
  }

  return (
    <form onSubmit={submit} className="card mt-4 max-w-lg space-y-3">
      <p className="text-sm font-semibold">Create AFA Offer — GH₵ {price.toFixed(2)}</p>
      <div className="grid grid-cols-2 gap-3">
        <input value={form.fullName} onChange={(e) => update("fullName", e.target.value)} placeholder="Customer full name" className="field col-span-2" required />
        <input value={form.phoneNumber} onChange={(e) => update("phoneNumber", e.target.value.replace(/[^\d]/g, ""))} placeholder="Phone number" maxLength={10} className="field" required />
        <input value={form.idNumber} onChange={(e) => update("idNumber", e.target.value)} placeholder="ID number (Ghana Card)" className="field" required />
        <input value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} type="date" className="field" required />
        <input value={form.town} onChange={(e) => update("town", e.target.value)} placeholder="Town" className="field" required />
        <input value={form.occupation} onChange={(e) => update("occupation", e.target.value)} placeholder="Occupation" className="field" required />
        <input value={form.region} onChange={(e) => update("region", e.target.value)} placeholder="Region" className="field" required />
        <input value={form.cropProduce} onChange={(e) => update("cropProduce", e.target.value)} placeholder="Crop/produce (optional)" className="field" />
      </div>
      {error && <p className="text-sm text-ghRed">{error}</p>}
      <button className="btn-primary w-full" disabled={loading}>{loading ? "Submitting…" : `Create Offer — GH₵ ${price.toFixed(2)}`}</button>
    </form>
  );
}

function StorePanel() {
  const [slug, setSlug] = useState("");
  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/agents/store")
      .then((r) => r.json())
      .then((d) => {
        if (d.storeSlug) { setSlug(d.storeSlug); setSavedSlug(d.storeSlug); }
      })
      .catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null); setMsg(null); setLoading(true);
    const res = await fetch("/api/agents/store", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    });
    const d = await res.json();
    setLoading(false);
    if (!res.ok) { setErr(d.error || "Could not save."); return; }
    setSavedSlug(d.storeSlug);
    setMsg("Saved. Share your store link with customers.");
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = savedSlug ? `${origin}/store/${savedSlug}` : null;

  return (
    <form onSubmit={save} className="card mt-4 max-w-md">
      <p className="text-sm font-semibold">My Store</p>
      <p className="mt-1 text-xs text-slate">
        Get a public link customers buy from. You earn a fixed 4.7% commission on every delivered
        data order, added straight to your earnings. Shop products also show on your store at the
        prices you set under &ldquo;Sell Shop Products&rdquo;.
      </p>

      <label className="label mt-4">Store name (your link)</label>
      <div className="flex items-center gap-1">
        <span className="text-xs text-slate">/store/</span>
        <input
          className="field"
          placeholder="kwamedata"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase())}
        />
      </div>

      <div className="mt-4 rounded-lg bg-mist p-3 text-xs text-ink/70">
        Your commission rate: <span className="font-semibold text-ink">4.7%</span> on every sale through your store.
      </div>

      {err && <p className="mt-3 text-sm text-ghRed">{err}</p>}
      {msg && <p className="mt-3 text-sm text-primary">{msg}</p>}

      <button className="btn-primary mt-4 w-full" disabled={loading}>
        {loading ? "Saving…" : "Save store settings"}
      </button>

      {link && (
        <div className="mt-4 rounded-lg bg-mist p-3">
          <p className="text-xs text-slate">Your store link:</p>
          <div className="mt-1 flex items-center gap-2">
            <code className="flex-1 break-all text-xs text-ink">{link}</code>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(link)}
              className="btn-secondary !py-1 !px-3 !text-xs"
            >
              Copy
            </button>
          </div>
        </div>
      )}
    </form>
  );
}

function ApiKeyPanel() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [copied, setCopied] = useState(false);

  function load() {
    fetch("/api/agents/api-key")
      .then((r) => r.json())
      .then((d) => { setApiKey(d.key); setActive(d.active); })
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  async function generate() {
    if (apiKey && !confirm("Generate a new key? Your old key will stop working immediately.")) return;
    setWorking(true);
    const r = await fetch("/api/agents/api-key", { method: "POST" });
    const d = await r.json();
    setWorking(false);
    if (d.key) { setApiKey(d.key); setActive(true); }
    else alert(d.error || "Could not generate key.");
  }

  async function revoke() {
    if (!confirm("Revoke your API key? Any system using it will stop working.")) return;
    setWorking(true);
    await fetch("/api/agents/api-key", { method: "DELETE" });
    setWorking(false);
    setActive(false);
    setApiKey(null);
  }

  return (
    <div className="card mt-6">
      <h3 className="text-lg font-semibold">API Access</h3>
      <p className="mt-1 text-sm text-slate">
        Use your API key to sell data bundles from your own website or app. You&rsquo;re billed from
        your top-up wallet at reseller cost — set your own selling price to your customers.
      </p>

      {loading ? (
        <p className="mt-4 text-sm text-slate">Loading…</p>
      ) : apiKey && active ? (
        <>
          <label className="label mt-4">Your API key</label>
          <div className="flex gap-2">
            <input readOnly value={apiKey} className="field font-mono text-xs" />
            <button
              onClick={() => { navigator.clipboard.writeText(apiKey); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
              className="btn-secondary shrink-0 !py-2 !text-sm"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-2 text-xs text-ghRed">Keep this secret — anyone with it can place orders billed to your wallet.</p>

          <div className="mt-4 flex gap-2">
            <button onClick={generate} disabled={working} className="btn-secondary !py-2 !text-sm disabled:opacity-50">
              {working ? "Working…" : "Regenerate"}
            </button>
            <button onClick={revoke} disabled={working} className="rounded-xl border border-ghRed/30 px-4 py-2 text-sm font-semibold text-ghRed hover:bg-ghRed/5 disabled:opacity-50">
              Revoke
            </button>
          </div>
        </>
      ) : (
        <button onClick={generate} disabled={working} className="btn-primary mt-4 disabled:opacity-50">
          {working ? "Generating…" : "Generate API key"}
        </button>
      )}

      <div className="mt-6 rounded-lg bg-mist p-4 text-xs text-ink/70">
        <p className="font-semibold text-ink">Quick start</p>
        <p className="mt-2">Get bundles &amp; your reseller prices (sync anytime):</p>
        <pre className="mt-1 overflow-x-auto rounded bg-white p-2">GET /api/v1/bundles
Authorization: Bearer YOUR_API_KEY</pre>
        <p className="mt-2">See the full docs on the <a href="/api-docs" className="text-primary hover:underline">API page</a>.</p>
      </div>
    </div>
  );
}

function TopUpPanel() {
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/agents/topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount }),
    });
    const data = await res.json();
    if (data.authorizationUrl) { window.location.href = data.authorizationUrl; return; }
    setLoading(false);
    setError(data.error || "Could not start top-up.");
  }

  return (
    <form onSubmit={submit} className="card mt-4 max-w-md space-y-3">
      <p className="text-sm font-semibold">Top up your wallet</p>
      <p className="text-xs text-slate">Fund your top-up wallet via Paystack (mobile money or card). This balance pays for your orders.</p>
      <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (GH₵)" type="number" step="0.01" min="1" className="field" required />
      {error && <p className="text-sm text-ghRed">{error}</p>}
      <button className="btn-primary inline-flex w-full items-center justify-center gap-2" disabled={loading}>
        {loading ? "Starting payment…" : "Continue to Payment"}
      </button>
    </form>
  );
}

type ResellProduct = {
  id: string; title: string; coverUrl?: string | null; category?: string | null;
  shopPrice: number; resellerPrice: number; myPrice: number; profit: number;
  hasOptions: boolean; outOfStock: boolean;
};

// Shop products the agent can resell on their store link, at their own price.
function DigitalProductsPanel({ onOpenStore }: { onOpenStore: () => void }) {
  const [products, setProducts] = useState<ResellProduct[] | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function load() {
    fetch("/api/agents/digital-products")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) { setError(d.error); return; }
        setProducts(d.products || []);
        setSlug(d.storeSlug || null);
      })
      .catch(() => setError("Could not load products."));
  }
  useEffect(load, []);

  if (error) return <div className="card mt-4 text-sm text-ghRed">{error}</div>;
  if (!products) return <div className="card mt-4 text-sm text-slate">Loading…</div>;

  return (
    <div className="card mt-4">
      <p className="text-sm font-semibold">Sell shop products</p>
      <p className="mt-1 text-xs text-slate">
        Set your own selling price for each product. Customers pay on our secure checkout and the product is
        delivered to them automatically. Your profit (your price minus your cost) goes to your earnings as soon
        as they pay.
      </p>
      {slug && <StoreLinkBox slug={slug} />}
      {!slug && (
        <p className="mt-3 rounded-md bg-amber-50 p-3 text-xs text-ink">
          First create your store link. It's the one link you share for everything.{" "}
          <button type="button" onClick={onOpenStore} className="font-semibold text-primary underline">Set up My Store</button>
        </p>
      )}
      <div className="mt-4 space-y-3">
        {products.map((p) => <ResellRow key={p.id} p={p} onSaved={load} />)}
        {products.length === 0 && <p className="text-sm text-slate">No shop products are open to resellers yet. Check back soon.</p>}
      </div>
    </div>
  );
}

// One link for everything: the agent's store shows data bundles and every
// shop product at the agent's own prices.
function StoreLinkBox({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const link = `${origin}/store/${slug}`;
  async function copy() {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }
  return (
    <div className="mt-3 rounded-lg border border-primary/30 bg-primary/5 p-3">
      <p className="text-xs font-semibold text-ink">Your store link (share this one link)</p>
      <p className="mt-1 break-all text-sm font-medium text-primary">{link}</p>
      <p className="mt-1 text-xs text-slate">Customers see your data bundles and a Shop tab with all your shop products, at your prices.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={copy} className="btn-primary !py-2 text-sm">{copied ? "Copied!" : "Copy link"}</button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`Buy data bundles and more from my store: ${link}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary !py-2 text-sm"
        >
          Share on WhatsApp
        </a>
      </div>
    </div>
  );
}

function ResellRow({ p, onSaved }: { p: ResellProduct; onSaved: () => void }) {
  const [price, setPrice] = useState(p.myPrice.toFixed(2));
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const n = Number(price);
  const profit = Number.isFinite(n) ? n - p.resellerPrice : 0;

  async function save() {
    setSaving(true); setMsg(null);
    const res = await fetch("/api/agents/digital-products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: p.id, price: n }),
    });
    const d = await res.json();
    setSaving(false);
    if (!res.ok) { setMsg(d.error || "Could not save."); return; }
    setMsg("Saved.");
    onSaved();
  }

  return (
    <div className="rounded-lg border border-ink/10 p-3">
      <div className="flex items-start gap-3">
        {p.coverUrl && <img src={p.coverUrl} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />}
        <div className="min-w-0 flex-1">
          <p className="font-medium">{p.title}{p.outOfStock && <span className="ml-2 text-xs text-ghRed">Out of stock</span>}</p>
          <p className="text-xs text-slate">
            Your cost GH₵ {p.resellerPrice.toFixed(2)} · Shop price GH₵ {p.shopPrice.toFixed(2)}
            {p.hasOptions ? " · Has packages: you earn the same profit on each" : ""}
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <label className="text-xs">
          <span className="text-slate">Your price (GH₵)</span>
          <input type="number" step="0.01" min={p.resellerPrice} value={price} onChange={(e) => setPrice(e.target.value)} className="field mt-1 !w-28" />
        </label>
        <button type="button" onClick={save} disabled={saving} className="btn-primary !py-2 text-sm">{saving ? "Saving…" : "Save"}</button>
        <span className={`text-sm font-semibold ${profit >= 0 ? "text-primary" : "text-ghRed"}`}>Profit GH₵ {profit.toFixed(2)}</span>
      </div>
      {msg && <p className={`mt-2 text-xs ${msg === "Saved." ? "text-primary" : "text-ghRed"}`}>{msg}</p>}
    </div>
  );
}
