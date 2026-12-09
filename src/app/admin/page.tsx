"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Lock, Plus, Edit3, Trash2, X, Check, Loader2, Search, LogOut } from "lucide-react";
import { cn, CITY_LABELS, PROPERTY_TYPE_LABELS, LISTING_TYPE_LABELS } from "@/lib/utils";
import { apiUrl, adminInit } from "@/lib/api";
import { useFormat } from "@/store";
import { HavenSelect } from "@/components/ui/haven-select";
import { PageHero } from "@/components/layout/PageHero";
import type { Property } from "@/types";
import { toast } from "sonner";

const CITIES = Object.entries(CITY_LABELS).map(([value, label]) => ({ value, label }));
const PROPERTY_TYPES = Object.entries(PROPERTY_TYPE_LABELS).map(([value, label]) => ({ value, label }));
const LISTING_TYPES = [{ value: "buy", label: "For Sale" }, { value: "rent", label: "To Rent" }, { value: "new-development", label: "New Development" }];

interface AdminForm {
  title: string; slug: string; price: string; type: string; propertyType: string; city: string;
  neighbourhood: string; neighbourhoodName: string; address: string; beds: string; baths: string;
  sqft: string; description: string; images: string; features: string; isFeatured: boolean;
  furnished: boolean; parking: boolean; garden: boolean; newBuild: boolean; status: string;
}

const EMPTY_FORM: AdminForm = {
  title: "", slug: "", price: "", type: "buy", propertyType: "apartment", city: "lagos",
  neighbourhood: "", neighbourhoodName: "", address: "", beds: "3", baths: "2", sqft: "1500",
  description: "", images: "", features: "", isFeatured: false, furnished: false,
  parking: true, garden: false, newBuild: false, status: "active",
};

type AuthState = "checking" | "unauthed" | "authed";

export default function AdminPage() {
  // Auth state — start by checking, show spinner; resolve to authed/unauthed
  const [authState, setAuthState] = useState<AuthState>("checking");
  const [password, setPassword] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<AdminForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const format = useFormat();

  // On mount: check if already authenticated (cookie still valid)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(apiUrl("/api/auth/check"), {
          credentials: "include",
        });
        const data = await res.json();
        if (!cancelled) setAuthState(data?.authenticated ? "authed" : "unauthed");
      } catch {
        if (!cancelled) setAuthState("unauthed");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const fetchProperties = useCallback(async () => {
    setLoading(true);
    try {
      // Load every page so the dashboard lists all properties, however many there are.
      const all: Property[] = [];
      for (let page = 1; ; page++) {
        const res = await fetch(apiUrl(`/api/properties?limit=100&page=${page}`), {
          credentials: "include",
        });
        if (res.status === 401) {
          setAuthState("unauthed");
          return;
        }
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const json = await res.json();
        all.push(...(json.data ?? []));
        if (page >= (json.pages ?? 1)) break;
      }
      setProperties(all);
    } catch { toast.error("Failed to load properties"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (authState === "authed") fetchProperties(); }, [authState, fetchProperties]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    setLoggingIn(true);
    try {
      const res = await fetch(apiUrl("/api/auth/login"), {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Login failed");
        return;
      }
      setAuthState("authed");
      setPassword("");
      toast.success("Signed in");
    } catch (e: any) {
      toast.error(e.message || "Login failed");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch(apiUrl("/api/auth/logout"), {
        method: "POST",
        credentials: "include",
      });
    } catch { /* ignore — clearing client state anyway */ }
    setAuthState("unauthed");
    setProperties([]);
    toast.success("Signed out");
  };

  const openCreate = () => { setForm(EMPTY_FORM); setEditingSlug(null); setShowForm(true); };

  const openEdit = (p: Property) => {
    setForm({
      title: p.title, slug: p.slug, price: String(p.price), type: p.type, propertyType: p.propertyType,
      city: p.city, neighbourhood: p.neighbourhood, neighbourhoodName: p.neighbourhoodName, address: p.address,
      beds: String(p.beds), baths: String(p.baths), sqft: String(p.sqft), description: p.description,
      images: (p.images || []).join("\n"), features: (p.features || []).join(", "),
      isFeatured: p.isFeatured, furnished: p.furnished, parking: p.parking, garden: p.garden, newBuild: p.newBuild, status: p.status,
    });
    setEditingSlug(p.slug);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.price) { toast.error("Title and price are required"); return; }
    setSaving(true);
    const payload = {
      title: form.title, slug: form.slug || undefined, price: Number(form.price), type: form.type,
      propertyType: form.propertyType, city: form.city, neighbourhood: form.neighbourhood || form.city,
      neighbourhoodName: form.neighbourhoodName || form.neighbourhood || form.city, address: form.address,
      beds: Number(form.beds) || 0, baths: Number(form.baths) || 0, sqft: Number(form.sqft) || 0,
      description: form.description, images: form.images.split("\n").map((s) => s.trim()).filter(Boolean),
      features: form.features.split(",").map((s) => s.trim()).filter(Boolean),
      isFeatured: form.isFeatured, furnished: form.furnished, parking: form.parking, garden: form.garden,
      newBuild: form.newBuild, status: form.status,
    };
    try {
      const url = editingSlug ? apiUrl(`/api/properties/${editingSlug}`) : apiUrl("/api/properties");
      const method = editingSlug ? "PUT" : "POST";
      const res = await fetch(url, { method, ...adminInit({ body: JSON.stringify(payload) }) });
      if (res.status === 401) { setAuthState("unauthed"); return; }
      if (!res.ok) { const body = await res.json().catch(() => ({})); throw new Error(body.error || `Failed (${res.status})`); }
      toast.success(editingSlug ? "Property updated" : "Property created");
      setShowForm(false);
      fetchProperties();
    } catch (e: any) { toast.error(e.message || "Save failed"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (slug: string) => {
    if (!confirm("Delete this property? This cannot be undone.")) return;
    try {
      const res = await fetch(apiUrl(`/api/properties/${slug}`), { method: "DELETE", ...adminInit({}) });
      if (res.status === 401) { setAuthState("unauthed"); return; }
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Property deleted");
      fetchProperties();
    } catch { toast.error("Delete failed"); }
  };

  const filtered = properties.filter((p) => !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.city.toLowerCase().includes(search.toLowerCase()) || p.neighbourhoodName.toLowerCase().includes(search.toLowerCase()));

  // ----- "Checking session..." spinner state -----
  if (authState === "checking") {
    return (
      <>
        <PageHero eyebrow="Admin" title="Haven Admin" subtitle="Checking your session..." breadcrumb={[{ label: "Home", href: "/" }, { label: "Admin" }]} />
        <section className="bg-background py-24">
          <div className="mx-auto max-w-md px-6 flex flex-col items-center gap-4">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
            <p className="text-sm text-muted-foreground">Verifying session…</p>
          </div>
        </section>
      </>
    );
  }

  // ----- Login form -----
  if (authState === "unauthed") {
    return (
      <>
        <PageHero eyebrow="Admin" title="Haven Admin" subtitle="Sign in to manage property listings." breadcrumb={[{ label: "Home", href: "/" }, { label: "Admin" }]} />
        <section className="bg-background py-24">
          <div className="mx-auto max-w-md px-6">
            <form onSubmit={handleLogin} className="rounded-2xl border border-border bg-card p-8 shadow-card">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/10"><Lock className="h-5 w-5 text-gold" /></div>
                <div><h2 className="font-display text-xl text-card-foreground">Admin Login</h2><p className="text-sm text-muted-foreground">Enter your password</p></div>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
                autoFocus
                disabled={loggingIn}
              />
              <button
                type="submit"
                disabled={loggingIn || !password.trim()}
                className="mt-4 w-full rounded-full bg-gold py-3 text-sm font-medium text-white hover:bg-gold-dark disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {loggingIn ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : "Sign in"}
              </button>
              <p className="mt-4 text-xs text-muted-foreground">
                Password is <code className="rounded bg-muted px-1.5 py-0.5">BuiltByClay</code>
              </p>
            </form>
          </div>
        </section>
      </>
    );
  }

  // ----- Authenticated dashboard -----
  return (
    <>
      <PageHero eyebrow="Admin" title="Listings Dashboard" subtitle="Create, edit and delete property listings." breadcrumb={[{ label: "Home", href: "/" }, { label: "Admin" }]} />
      <section className="bg-background py-12">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search listings..." className="w-full rounded-full border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none" />
            </div>
            <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-white hover:bg-gold-dark"><Plus className="h-4 w-4" /> New Listing</button>
            <button onClick={handleLogout} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-sm text-foreground hover:border-gold"><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[{ label: "Total", value: properties.length }, { label: "Featured", value: properties.filter((p) => p.isFeatured).length }, { label: "For Sale", value: properties.filter((p) => p.type === "buy").length }, { label: "For Rent", value: properties.filter((p) => p.type === "rent").length }].map((s) => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-4"><div className="font-display text-3xl text-foreground">{s.value}</div><div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div></div>
            ))}
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            {loading ? <div className="p-12 text-center text-muted-foreground">Loading...</div> : filtered.length === 0 ? (
              <div className="p-12 text-center"><p className="text-muted-foreground">No properties found.</p><button onClick={openCreate} className="mt-3 text-sm text-gold hover:underline">Create your first listing</button></div>
            ) : (
              <>
                {/* ─── Desktop table (md+) ─── */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-border bg-muted/50"><tr className="text-left text-xs uppercase tracking-wider text-muted-foreground"><th className="px-4 py-3">Property</th><th className="px-4 py-3">City</th><th className="px-4 py-3">Price</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Beds</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
                    <tbody>
                      {filtered.map((p) => (
                        <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                          <td className="px-4 py-3"><div className="flex items-center gap-3"><img src={p.images[0]} alt="" className="h-10 w-14 flex-shrink-0 rounded object-cover" /><div className="min-w-0"><div className="truncate text-sm font-medium text-foreground">{p.title}</div><div className="truncate text-xs text-muted-foreground">{p.neighbourhoodName}</div></div>{p.isFeatured && <span className="rounded-full bg-gold/10 px-2 py-0.5 text-xs text-gold">Featured</span>}</div></td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{CITY_LABELS[p.city] ?? p.city}</td>
                          <td className="px-4 py-3 text-sm font-medium text-foreground">{format(p.price)}{p.type === "rent" && <span className="text-muted-foreground">/mo</span>}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{LISTING_TYPE_LABELS[p.type]}</td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{p.beds}</td>
                          <td className="px-4 py-3"><div className="flex justify-end gap-1"><button onClick={() => openEdit(p)} aria-label="Edit" className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-gold"><Edit3 className="h-4 w-4" /></button><button onClick={() => handleDelete(p.slug)} aria-label="Delete" className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-haven-error"><Trash2 className="h-4 w-4" /></button></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* ─── Mobile stacked cards (<md) ─── */}
                <div className="md:hidden divide-y divide-border">
                  {filtered.map((p) => (
                    <div key={p.id} className="p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <img src={p.images[0]} alt="" className="h-16 w-20 flex-shrink-0 rounded-md object-cover" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start gap-2">
                            <h3 className="text-sm font-medium text-foreground leading-snug line-clamp-2 flex-1">{p.title}</h3>
                            {p.isFeatured && <span className="rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-medium text-gold flex-shrink-0">Featured</span>}
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">{p.neighbourhoodName} · {CITY_LABELS[p.city] ?? p.city}</p>
                          <div className="flex items-center gap-2 mt-1.5 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">{format(p.price)}{p.type === "rent" && <span className="text-muted-foreground">/mo</span>}</span>
                            <span aria-hidden>·</span>
                            <span>{LISTING_TYPE_LABELS[p.type]}</span>
                            <span aria-hidden>·</span>
                            <span>{p.beds} bed</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button onClick={() => openEdit(p)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-gold hover:text-gold"><Edit3 className="h-3.5 w-3.5" /> Edit</button>
                        <button onClick={() => handleDelete(p.slug)} aria-label={`Delete ${p.title}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-haven-error/40 hover:text-haven-error"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-haven-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setShowForm(false)}>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} onClick={(e) => e.stopPropagation()} className="my-8 w-full max-w-2xl rounded-2xl bg-background shadow-elevated">
            <div className="flex items-center justify-between border-b border-border p-6"><h2 className="font-display text-2xl text-foreground">{editingSlug ? "Edit Listing" : "New Listing"}</h2><button onClick={() => setShowForm(false)} aria-label="Close" className="text-muted-foreground hover:text-foreground"><X className="h-5 w-5" /></button></div>
            <form onSubmit={handleSave} className="max-h-[70vh] overflow-y-auto p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Title *</label><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="Garden Apartment on Mount Street" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Slug (optional)</label><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="auto-generated from title" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Price (USD) *</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="1500000" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Listing Type</label><HavenSelect value={form.type} onChange={(v) => setForm({ ...form, type: v })} options={LISTING_TYPES} className="w-full" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Property Type</label><HavenSelect value={form.propertyType} onChange={(v) => setForm({ ...form, propertyType: v })} options={PROPERTY_TYPES} className="w-full" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">City</label><HavenSelect value={form.city} onChange={(v) => setForm({ ...form, city: v })} options={CITIES} className="w-full" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Neighbourhood Slug</label><input value={form.neighbourhood} onChange={(e) => setForm({ ...form, neighbourhood: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="mayfair" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Neighbourhood Name</label><input value={form.neighbourhoodName} onChange={(e) => setForm({ ...form, neighbourhoodName: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="Mayfair" /></div>
                <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="1 Mount Street, Mayfair" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Bedrooms</label><input type="number" value={form.beds} onChange={(e) => setForm({ ...form, beds: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Bathrooms</label><input type="number" value={form.baths} onChange={(e) => setForm({ ...form, baths: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Sqft</label><input type="number" value={form.sqft} onChange={(e) => setForm({ ...form, sqft: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" /></div>
                <div><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Status</label><HavenSelect value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={[{ value: "active", label: "Active" }, { value: "under-offer", label: "Under Offer" }, { value: "sold", label: "Sold" }, { value: "let", label: "Let" }]} className="w-full" /></div>
                <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</label><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="Set in the heart of..." /></div>
                <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Images (one URL per line)</label><textarea value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} rows={4} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="https://images.unsplash.com/..." /></div>
                <div className="sm:col-span-2"><label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Features (comma-separated)</label><input value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="Underfloor heating, Private terrace, Concierge" /></div>
                <div className="sm:col-span-2"><label className="mb-2 block text-xs font-medium uppercase tracking-wider text-muted-foreground">Flags</label><div className="flex flex-wrap gap-4">{[{ key: "isFeatured", label: "Featured" }, { key: "furnished", label: "Furnished" }, { key: "parking", label: "Parking" }, { key: "garden", label: "Garden" }, { key: "newBuild", label: "New Build" }].map((f) => (<label key={f.key} className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form[f.key as keyof AdminForm] as boolean} onChange={(e) => setForm({ ...form, [f.key]: e.target.checked })} className="h-4 w-4 rounded border-border accent-gold" /><span className="text-sm text-foreground">{f.label}</span></label>))}</div></div>
              </div>
              <div className="mt-6 flex gap-3 border-t border-border pt-4"><button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-full border border-border py-2.5 text-sm text-foreground hover:border-gold">Cancel</button><button type="submit" disabled={saving} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-gold py-2.5 text-sm font-medium text-white hover:bg-gold-dark disabled:opacity-60">{saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Check className="h-4 w-4" /> {editingSlug ? "Update" : "Create"} Listing</>}</button></div>
            </form>
          </motion.div>
        </div>
      )}
    </>
  );
}
