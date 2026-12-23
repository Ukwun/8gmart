"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRightIcon, BagIcon, UserIcon } from "@/components/icons";
import { MockBanner } from "@/components/storefront";
import { useAuth } from "@/components/firebase-auth";

type AccountOrder = {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  totalKobo: number;
  createdAt: string | null;
  items: { id: string; name: string; quantity: number; lineTotalKobo: number }[];
};

function formatOrderTotal(kobo: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(kobo / 100);
}

export function ConnectedAuthPage({ register = false }: { register?: boolean }) {
  const { configured, login, register: createAccount } = useAuth(); const router = useRouter(); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [displayName, setDisplayName] = useState(""); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) { event.preventDefault(); setError(""); setBusy(true); try { if (!configured) throw new Error("Firebase is not configured yet. Add the project values to .env.local."); if (register) await createAccount(email, password, displayName); else await login(email, password); router.push("/account"); } catch (caught) { setError(caught instanceof Error ? caught.message : "Unable to complete authentication."); } finally { setBusy(false); } }
  return <><MockBanner /><main className="auth-page container"><div className="auth-card"><span className="eyebrow">8G Mart account</span><h1>{register ? "Create your account." : "Welcome back."}</h1><p>{register ? "Keep your orders, delivery details and considered finds in one place." : "Sign in to see your orders and keep your edit close."}</p><form onSubmit={submit}>{register && <label>Full name<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required placeholder="Your name" /></label>}<label>Email address<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required placeholder="you@example.com" /></label><label>Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required minLength={6} placeholder="••••••••" /></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark button-wide" disabled={busy} type="submit">{busy ? "Please wait…" : register ? "Create account" : "Sign in"} <ArrowRightIcon size={18} /></button></form><p className="auth-switch">{register ? "Already have an account?" : "New to 8G Mart?"} <Link href={register ? "/account/login" : "/account/register"}>{register ? "Sign in" : "Create an account"}</Link></p></div></main></>;
}

export function ConnectedAccountPage({ orders = false }: { orders?: boolean }) {
  const { user, loading, configured, logout } = useAuth(); const router = useRouter(); const [orderHistory, setOrderHistory] = useState<AccountOrder[]>([]); const [ordersLoading, setOrdersLoading] = useState(orders); const [ordersError, setOrdersError] = useState("");
  useEffect(() => {
    if (!orders || !user) return;
    let active = true;
    fetch("/api/account/orders")
      .then(async (response) => {
        const data = await response.json() as { orders?: AccountOrder[]; error?: string };
        if (!response.ok) throw new Error(data.error ?? "Unable to load your orders.");
        return data.orders ?? [];
      })
      .then((history) => { if (active) setOrderHistory(history); })
      .catch((error: unknown) => { if (active) setOrdersError(error instanceof Error ? error.message : "Unable to load your orders."); })
      .finally(() => { if (active) setOrdersLoading(false); });
    return () => { active = false; };
  }, [orders, user]);
  if (loading) return <main className="container account-page"><div className="account-empty"><h3>Loading your account…</h3></div></main>;
  if (!configured) return <><MockBanner /><main className="container account-page"><div className="account-empty"><span className="empty-icon"><UserIcon size={22} /></span><h3>Account sign-in is unavailable.</h3><p>Please try again later.</p><Link className="button button-dark" href="/account/login">Sign in <ArrowRightIcon size={17} /></Link></div></main></>;
  if (!user) return <><MockBanner /><main className="container account-page"><div className="account-empty"><span className="empty-icon"><UserIcon size={22} /></span><h3>Sign in to your account.</h3><p>Your orders and tracking updates are private to you.</p><Link className="button button-dark" href="/account/login">Sign in <ArrowRightIcon size={17} /></Link></div></main></>;
  return <><MockBanner /><main className="container account-page"><div className="account-sidebar"><span className="eyebrow">Your account</span><h1>{orders ? "Orders" : "Welcome back."}</h1><nav><Link className={!orders ? "active" : ""} href="/account">Overview</Link><Link className={orders ? "active" : ""} href="/account/orders">Orders & tracking</Link><button className="account-signout" onClick={async () => { await logout(); router.push("/"); }}>Sign out</button></nav></div><div className="account-content">{orders ? <><div className="content-heading"><span className="eyebrow">Order history</span><h2>Your orders</h2><p>Confirmed purchases and their latest fulfilment status.</p></div>{ordersLoading ? <div className="account-empty" role="status"><h3>Loading your orders…</h3></div> : ordersError ? <div className="account-empty" role="alert"><h3>Orders unavailable</h3><p>{ordersError}</p></div> : orderHistory.length ? <div className="order-history-list">{orderHistory.map((order) => <article className="order-history-card" key={order.id}><div className="order-history-heading"><div><span className="eyebrow">{order.orderNumber}</span><p>{order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-NG", { dateStyle: "long" }) : "Date unavailable"}</p></div><span className="order-status">{order.status.replaceAll("_", " ")}</span></div><ul>{order.items.map((item) => <li key={item.id}><span>{item.name} × {item.quantity}</span><strong>{formatOrderTotal(item.lineTotalKobo)}</strong></li>)}</ul><div className="order-history-total"><span>{order.paymentStatus.replaceAll("_", " ")}</span><strong>{formatOrderTotal(order.totalKobo)}</strong></div></article>)}</div> : <div className="account-empty"><span className="empty-icon"><BagIcon size={22} /></span><h3>No orders yet</h3><p>Your confirmed orders and live tracking updates will appear here.</p><Link className="button button-dark" href="/shop">Start shopping <ArrowRightIcon size={17} /></Link></div>}</> : <><div className="content-heading"><span className="eyebrow">Account overview</span><h2>Made for your rhythm.</h2><p>Signed in as {user.email}. Your private account data will appear here as Firebase collections are connected.</p></div><div className="account-cards"><Link href="/account/orders" className="account-card"><span className="account-card-number">01</span><h3>Orders & tracking</h3><p>Follow every confirmed order from dispatch to delivery.</p><ArrowRightIcon size={18} /></Link><Link href="/contact" className="account-card"><span className="account-card-number">02</span><h3>Need a hand?</h3><p>Our customer support team is here for product and order questions.</p><ArrowRightIcon size={18} /></Link></div></>}</div></main></>;
}
