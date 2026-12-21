import { useEffect, useState } from "react";
import { Loader2, Save, Store } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { businessApi } from "@/lib/api";
import BusinessSidebar from "@/components/business/BusinessSidebar";

const fieldsFromBusiness = (business) => ({
  name: business?.name || "",
  category: business?.category || "",
  description: business?.description || "",
  address: business?.address || "",
  phone: business?.phone || "",
  openingHours: business?.openingHours || "",
});

export default function BusinessSettings() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinessId, setSelectedBusinessId] = useState("");
  const [form, setForm] = useState(fieldsFromBusiness(null));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    businessApi.getMyBusinesses()
      .then((response) => {
        if (cancelled) return;
        const ownedBusinesses = response.businesses || [];
        setBusinesses(ownedBusinesses);
        if (ownedBusinesses[0]) {
          setSelectedBusinessId(ownedBusinesses[0]._id);
          setForm(fieldsFromBusiness(ownedBusinesses[0]));
        }
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || "Failed to load business settings.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  const handleBusinessChange = (businessId) => {
    const business = businesses.find((item) => item._id === businessId);
    setSelectedBusinessId(businessId);
    setForm(fieldsFromBusiness(business));
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      setSaving(true);
      const response = await businessApi.update(selectedBusinessId, form);
      setBusinesses((items) => items.map((business) =>
        business._id === selectedBusinessId ? response.business : business
      ));
      setForm(fieldsFromBusiness(response.business));
      setSuccess(response.message || "Business settings saved.");
    } catch (requestError) {
      setError(requestError.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-50 text-slate-900">
      <div className="flex h-full flex-col md:flex-row">
        <BusinessSidebar
          activeSection="settings"
          onOverview={() => navigate("/mybusiness")}
          onQueues={() => navigate("/mybusiness")}
        />
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto p-5 sm:p-8 lg:p-10">
          <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-indigo-600">BUSINESS DASHBOARD</p>
              <h1 className="mt-1 text-3xl font-bold">Settings</h1>
              <p className="mt-2 text-sm text-slate-500">Update the public details customers see for your business.</p>
            </div>
            {businesses.length > 1 && (
              <label className="text-sm font-medium text-slate-600">
                Business
                <select value={selectedBusinessId} onChange={(event) => handleBusinessChange(event.target.value)} className="mt-1 block min-w-56 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-slate-900 outline-none focus:border-indigo-500">
                  {businesses.map((business) => <option key={business._id} value={business._id}>{business.name}</option>)}
                </select>
              </label>
            )}
          </header>

          {loading ? (
            <div className="flex justify-center rounded-2xl border border-slate-200 bg-white py-16"><Loader2 className="size-7 animate-spin text-indigo-600" /></div>
          ) : !selectedBusinessId ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Store className="mx-auto size-9 text-slate-300" />
              <h2 className="mt-3 font-semibold">No business to configure</h2>
              <button type="button" onClick={() => navigate("/create-business")} className="mt-4 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Create a business</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-lg font-semibold">Business details</h2>
              <p className="mt-1 text-sm text-slate-500">These details appear on your customer-facing business page.</p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field label="Business name" name="name" value={form.name} onChange={setForm} required />
                <Field label="Category" name="category" value={form.category} onChange={setForm} required />
                <Field label="Phone" name="phone" value={form.phone} onChange={setForm} type="tel" />
                <Field label="Opening hours" name="openingHours" value={form.openingHours} onChange={setForm} placeholder="9:00 am to 6:00 pm" />
                <label className="sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Address</span>
                  <input name="address" value={form.address} onChange={(event) => setForm((current) => ({ ...current, address: event.target.value }))} required className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </label>
                <label className="sm:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Description</span>
                  <textarea name="description" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} rows={4} className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
                </label>
              </div>

              {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
              {success && <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p>}
              <button type="submit" disabled={saving} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                {saving ? "Saving..." : "Save settings"}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required = false, placeholder = "" }) {
  return (
    <label>
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={(event) => onChange((current) => ({ ...current, [name]: event.target.value }))}
        required={required}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
      />
    </label>
  );
}
