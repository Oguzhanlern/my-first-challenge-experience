import { useEffect, useMemo, useState } from "react";
import { apiGet, apiPatch, apiDelete, simpleAPICall } from "../utils/requesting.jsx";
import { formatDateTR, formatTRY } from "../utils/formatters.js";
import Button from "../components/Button.jsx";

export default function Enterprises() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");
    const [okMsg, setOkMsg] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState("createdAt"); // title | balance | createdAt | verified | disabled
    const [sortDir, setSortDir] = useState("desc");    // asc | desc
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);

    const [detailOpen, setDetailOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailErr, setDetailErr] = useState("");
    const [selected, setSelected] = useState(null);

    const [createOpen, setCreateOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [touched, setTouched] = useState({});
    const [form, setForm] = useState({
        title: "",
        phone: "",
        email: "",
        balance: "",
        address: "",
        tax_number: "",
        tax_address: { province: "", district: "" },
    });

    async function load() {
        try {
            setLoading(true);
            setErr("");
            const params = new URLSearchParams();
            if (search) params.set("search", search);
            params.set("page", String(page));
            params.set("pageSize", String(pageSize));
            params.set("sortBy", sortBy);
            params.set("sortDir", sortDir);
            const data = await apiGet(`/api/enterprises?${params.toString()}`);

            setItems(Array.isArray(data?.items) ? data.items : []);
            setTotal(Number.isFinite(data?.total) ? data.total : 0);

            if (data?.page && data.page !== page) setPage(data.page);
            if (data?.pageSize && data.pageSize !== pageSize) setPageSize(data.pageSize);
        } catch (e) {
            setErr(e?.message || "Liste alınamadı");
            setItems([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, [search, sortBy, sortDir, page, pageSize]);

    async function openDetail(id) {
        setDetailErr("");
        setDetailLoading(true);
        setDetailOpen(true);
        try {
            const data = await apiGet(`/api/enterprises/${id}`);
            setSelected(data);
        } catch (e) {
            setDetailErr(e?.message || "Detay alınamadı");
            setSelected(null);
        } finally {
            setDetailLoading(false);
        }
    }


    async function toggleDisabled() {
        if (!selected) return;
        setDetailErr("");
        setDetailLoading(true);
        try {
            const updated = await apiPatch(`/api/enterprises/${selected.id}/toggle-disabled`);
            setSelected(updated);
            setItems(prev => prev.map(it => (it.id === updated.id ? { ...it, disabled: updated.disabled } : it)));
        } catch (e) {
            setDetailErr(e?.message || "Güncelleme başarısız");
        } finally {
            setDetailLoading(false);
        }
    }

    async function deleteEnterprise() {
        if (!selected) return;
        const ok = confirm(`"${selected.title}" şirketini silmek istediğine emin misin?`);
        if (!ok) return;
        setDetailErr("");
        setDetailLoading(true);
        try {
            await apiDelete(`/api/enterprises/${selected.id}`);
            setDetailOpen(false);
            setSelected(null);
            flashOk("Şirket silindi.");

            if (items.length === 1 && page > 1) {
                setPage(p => Math.max(1, p - 1));
            } else {
                load();
            }
        } catch (e) {
            setDetailErr(e?.message || "Silme başarısız");
        } finally {
            setDetailLoading(false);
        }
    }

    function setField(path, val) {
        setForm(prev => {
            const copy = structuredClone(prev);
            if (path === "tax_address.province") copy.tax_address.province = val;
            else if (path === "tax_address.district") copy.tax_address.district = val;
            else copy[path] = val;
            return copy;
        });
    }
    function markTouched(name) {
        setTouched(prev => ({ ...prev, [name]: true }));
    }
    function openCreate() {
        resetForm();
        setTouched({});
        setCreateOpen(true);
    }

    const errors = useMemo(() => validate(form), [form]);
    const formValid = Object.keys(errors).length === 0;

    async function submitCreate(e) {
        e?.preventDefault?.();
        if (!formValid) {
            setTouched({
                title: true,
                email: true,
                phone: true,
                balance: true,
                tax_number: true,
                "tax_address.province": true,
                "tax_address.district": true,
            });
            return;
        }

        setSubmitting(true);
        try {
            const payload = {
                title: form.title.trim(),
                phone: form.phone,
                email: form.email.trim(),
                balance: Number(form.balance),
                address: form.address?.trim(),
                tax_number: form.tax_number,
                tax_address: {
                    province: form.tax_address.province.trim(),
                    district: form.tax_address.district.trim(),
                },
            };

            await simpleAPICall({
                endpoint: "/api/enterprises",
                method: "POST",
                body: payload,
            });

            setCreateOpen(false);
            resetForm();
            setTouched({});
            setPage(1);   
            flashOk("Yeni şirket oluşturuldu.");
        } catch (e) {
            alert(e?.message || "Oluşturma başarısız");
        } finally {
            setSubmitting(false);
        }
    }

    function resetForm() {
        setForm({
            title: "",
            phone: "",
            email: "",
            balance: "",
            address: "",
            tax_number: "",
            tax_address: { province: "", district: "" },
        });
    }

    function flashOk(msg) {
        setOkMsg(msg);
        setTimeout(() => setOkMsg(""), 2500);
    }

    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const canPrev = page > 1;
    const canNext = page < totalPages;

    function toggleSort(key) {
        if (sortBy.toLowerCase() === key.toLowerCase()) {
            setSortDir(d => (d === "asc" ? "desc" : "asc"));
        } else {
            setSortBy(key);
            setSortDir("asc");
        }
    }
    function sortIcon(key) {
        const active = sortBy.toLowerCase() === key.toLowerCase();
        if (!active) return "↕";
        return sortDir === "asc" ? "↑" : "↓";
    }

    return (
        <div className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-base-content">Şirketler</h1>
                <div className="flex gap-2">
                    <Button
                        variant="white"
                        onClick={load}
                        disabled={loading}
                        title="Listeyi yenile"
                        icon="↻"
                        iconPosition="left"
                    >
                        {loading ? "Yükleniyor..." : "Yenile"}
                    </Button>

                    <Button variant="blue" onClick={openCreate}>
                        Yeni Şirket
                    </Button>
                </div>
            </div>

            <div className="mb-4 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                <div className="join w-full md:w-auto">
                    <input
                        className="input input-bordered join-item w-full md:w-80 text-base-content focus:outline-none focus:ring-0 focus:border-primary"
                        placeholder="Şirket adı, e-posta veya vergi no ile ara…"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                setPage(1);
                                setSearch(searchInput.trim());
                            }
                        }}
                    />
                    <Button
                        className="join-item z-30"
                        variant="blue"
                        onClick={() => {
                            setPage(1);
                            setSearch(searchInput.trim());
                        }}
                    >
                        Ara
                    </Button>
                    <Button
                        className="join-item "
                        variant="white"
                        onClick={() => {
                            setSearchInput("");
                            setSearch("");
                            setPage(1);
                        }}
                        title="Filtreyi temizle"
                    >
                        Temizle
                    </Button>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-sm opacity-70 text-base-content whitespace-nowrap">Sayfa boyutu:</span>
                    <select
                        className="select select-bordered select-sm  text-base-content z-30"
                        value={pageSize}
                        onChange={(e) => {
                            setPageSize(Number(e.target.value));
                            setPage(1);
                        }}
                    >
                        {[5, 10, 20, 50].map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="card bg-base-100 text-base-content shadow">
                <div className="card-body p-0">
                    <div className="overflow-x-auto">
                        <table className="table table-zebra text-base-content">
                            <thead className="bg-base-200/70">
                                <tr>
                                    <th
                                        className="cursor-pointer select-none"
                                        onClick={() => toggleSort("title")}
                                        title="İsme göre sırala"
                                    >
                                        Şirket Adı <span className="opacity-60">{sortIcon("title")}</span>
                                    </th>
                                    <th
                                        className="cursor-pointer select-none"
                                        onClick={() => toggleSort("balance")}
                                        title="Bakiyeye göre sırala"
                                    >
                                        Bakiye <span className="opacity-60">{sortIcon("balance")}</span>
                                    </th>
                                    <th
                                        className="cursor-pointer select-none"
                                        onClick={() => toggleSort("createdAt")}
                                        title="Tarihe göre sırala"
                                    >
                                        Oluşturulma Tarihi <span className="opacity-60">{sortIcon("createdAt")}</span>
                                    </th>
                                    <th
                                        className="cursor-pointer select-none"
                                        onClick={() => toggleSort("verified")}
                                        title="Doğrulanma durumuna göre sırala"
                                    >
                                        Doğrulandı <span className="opacity-60">{sortIcon("verified")}</span>
                                    </th>
                                    <th
                                        className="cursor-pointer select-none"
                                        onClick={() => toggleSort("disabled")}
                                        title="Aktif/Pasif durumuna göre sırala"
                                    >
                                        Aktif <span className="opacity-60">{sortIcon("disabled")}</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan={5}>
                                            <div className="p-6 text-center">Yükleniyor…</div>
                                        </td>
                                    </tr>
                                ) : items.length === 0 ? (
                                    <tr>
                                        <td colSpan={5}>
                                            <div className="p-6 text-center">Kayıt bulunamadı.</div>
                                        </td>
                                    </tr>
                                ) : (
                                    items.map((e) => (
                                        <tr
                                            key={e.id}
                                            className="cursor-pointer transition-all hover:bg-primary/10 active:bg-primary/20 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                                            onClick={() => openDetail(e.id)}
                                            title="Detayı aç"
                                            tabIndex={0}
                                        >
                                            <td className="font-medium">{e.title}</td>
                                            <td>{formatTRY(e.balance)}</td>
                                            <td>{formatDateTR(e.created_at)}</td>
                                            <td>
                                                {e.verified ? (
                                                    <span className="badge badge-success">Evet</span>
                                                ) : (
                                                    <span className="badge badge-ghost">Hayır</span>
                                                )}
                                            </td>
                                            <td>
                                                {!e.disabled ? (
                                                    <span className="badge badge-success">Aktif</span>
                                                ) : (
                                                    <span className="badge badge-warning">Pasif</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-3 border-t">
                        <div className="text-sm opacity-70">
                            Toplam <b>{total}</b> kayıt — Sayfa <b>{page}</b> / <b>{totalPages}</b>
                        </div>
                        <div className="join">
                            <Button
                                className="join-item"
                                variant="white"
                                onClick={() => setPage(1)}
                                disabled={!canPrev}
                                title="İlk sayfa"
                            >
                                «
                            </Button>
                            <Button
                                className="join-item"
                                variant="white"
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={!canPrev}
                                title="Önceki"
                            >
                                ‹
                            </Button>
                            <button className="join-item btn btn-ghost no-animation cursor-default">
                                {page} / {totalPages}
                            </button>
                            <Button
                                className="join-item"
                                variant="white"
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={!canNext}
                                title="Sonraki"
                            >
                                ›
                            </Button>
                            <Button
                                className="join-item"
                                variant="white"
                                onClick={() => setPage(totalPages)}
                                disabled={!canNext}
                                title="Son sayfa"
                            >
                                »
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- Detail Modal --- */}
            {detailOpen && (
                <div className="modal modal-open">
                    <div className="modal-box max-w-3xl bg-base-100 text-base-content p-0 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 bg-base-200">
                            <h3 className="font-bold text-lg">{selected ? selected.title : "Detay"}</h3>
                            <Button
                                variant="white"
                                icon="✕"
                                aria-label="Kapat"
                                className="btn-circle bg-base-200 border-transparent hover:bg-primary hover:text-primary-content"
                                onClick={() => setDetailOpen(false)}
                                title="Kapat"
                            />
                        </div>

                        <div className="p-6">
                            {detailErr && (
                                <div className="alert alert-error my-3">
                                    <span>{detailErr}</span>
                                </div>
                            )}

                            {detailLoading && !selected ? (
                                <div className="py-8 text-center">Yükleniyor…</div>
                            ) : selected ? (
                                <div className="overflow-x-auto">
                                    <table className="table table-sm">
                                        <tbody>
                                            <tr>
                                                <th className="w-48 text-xs uppercase tracking-wide opacity-70">Şirket Adı</th>
                                                <td className="font-medium">{selected.title}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">E-posta</th>
                                                <td className="font-medium">{selected.email}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Telefon</th>
                                                <td className="font-medium">{selected.phone}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Bakiye</th>
                                                <td className="font-medium">{formatTRY(selected.balance)}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Doğrulandı</th>
                                                <td className="font-medium">{selected.verified ? "Evet" : "Hayır"}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Durum</th>
                                                <td className="font-medium">{selected.disabled ? "Pasif" : "Aktif"}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Vergi No</th>
                                                <td className="font-medium">{selected.tax_number}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Vergi Adresi</th>
                                                <td className="font-medium">
                                                    {(selected.tax_address?.province ?? "") + " / " + (selected.tax_address?.district ?? "")}
                                                </td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70 align-top">Adres</th>
                                                <td className="font-medium whitespace-pre-wrap">{selected.address || "-"}</td>
                                            </tr>
                                            <tr>
                                                <th className="text-xs uppercase tracking-wide opacity-70">Oluşturulma</th>
                                                <td className="font-medium">{formatDateTR(selected.created_at)}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            ) : null}

                            <div className="mt-6 pt-4 border-t flex justify-end gap-2">
                                <button
                                    className="btn btn-warning"
                                    onClick={toggleDisabled}
                                    disabled={detailLoading || !selected}
                                >
                                    {selected?.disabled ? "Aktifleştir" : "Devre dışı bırak"}
                                </button>
                                <button
                                    className="btn btn-error"
                                    onClick={deleteEnterprise}
                                    disabled={detailLoading || !selected}
                                >
                                    Sil
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="modal-backdrop" onClick={() => setDetailOpen(false)} />
                </div>
            )}

            {/* --- Create Modal  --- */}
            {createOpen && (
                <div className="modal modal-open">
                    <div className="modal-box max-w-3xl bg-base-100 text-base-content p-0">
                        <div className="flex items-center justify-between px-6 py-4 bg-base-200">
                            <h3 className="font-bold text-lg">Yeni Şirket</h3>
                            <Button
                                variant="white"
                                icon="✕"
                                aria-label="Kapat"
                                className="btn-circle bg-base-200 border-transparent hover:bg-primary hover:text-primary-content"
                                onClick={() => setCreateOpen(false)}
                                title="Kapat"
                            />
                        </div>
                        <form onSubmit={submitCreate} className="max-h-[78vh] overflow-y-auto">
                            <div className="px-6 py-3 text-sm font-semibold">Genel Bilgiler</div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    name="title"
                                    label="Şirket Adı"
                                    value={form.title}
                                    onChange={v => setField("title", v)}
                                    onBlur={() => markTouched("title")}
                                    placeholder="Acme A.Ş."
                                    error={touched.title ? errors.title : ""}
                                    required
                                />
                                <Input
                                    name="email"
                                    label="E-posta"
                                    type="email"
                                    value={form.email}
                                    onChange={v => setField("email", v)}
                                    onBlur={() => markTouched("email")}
                                    placeholder="info@example.com"
                                    error={touched.email ? errors.email : ""}
                                    required
                                />
                                <Input
                                    name="phone"
                                    label="Telefon"
                                    value={form.phone}
                                    onChange={v => setField("phone", v.replace(/\D/g, ""))}
                                    onBlur={() => markTouched("phone")}
                                    placeholder="90 ile başlayan 12 hane (örn: 905551234567)"
                                    error={touched.phone ? errors.phone : ""}
                                    required
                                />
                                <Input
                                    name="balance"
                                    label="Bakiye (TL)"
                                    value={form.balance}
                                    onChange={v => setField("balance", v.replace(/[^0-9.]/g, ""))}
                                    onBlur={() => markTouched("balance")}
                                    placeholder="örn: 12345.67"
                                    error={touched.balance ? errors.balance : ""}
                                    required
                                />
                            </div>

                            <div className="px-6 py-3 text-sm font-semibold">Vergi ve Adres</div>
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Input
                                    name="tax_number"
                                    label="Vergi No"
                                    value={form.tax_number}
                                    onChange={v => setField("tax_number", v.replace(/\D/g, ""))}
                                    onBlur={() => markTouched("tax_number")}
                                    placeholder="10 hane"
                                    error={touched.tax_number ? errors.tax_number : ""}
                                    required
                                />
                                <Input
                                    name="tax_address.province"
                                    label="Vergi İli"
                                    value={form.tax_address.province}
                                    onChange={v => setField("tax_address.province", v)}
                                    onBlur={() => markTouched("tax_address.province")}
                                    placeholder="İl"
                                    error={touched["tax_address.province"] ? errors["tax_address.province"] : ""}
                                    required
                                />
                                <Input
                                    name="tax_address.district"
                                    label="Vergi İlçesi"
                                    value={form.tax_address.district}
                                    onChange={v => setField("tax_address.district", v)}
                                    onBlur={() => markTouched("tax_address.district")}
                                    placeholder="İlçe"
                                    error={touched["tax_address.district"] ? errors["tax_address.district"] : ""}
                                    required
                                />
                                <Input
                                    name="address"
                                    label="Adres"
                                    value={form.address}
                                    onChange={v => setField("address", v)}
                                    onBlur={() => markTouched("address")}
                                    placeholder="Adres (opsiyonel)"
                                />
                            </div>

                            <div className="sticky bottom-0 z-10 bg-base-100 px-6 pb-6 pt-4 border-t flex justify-end gap-2">
                                <Button
                                    variant="white"
                                    type="button"
                                    onClick={() => { resetForm(); setTouched({}); }}
                                    disabled={submitting}
                                >
                                    Temizle
                                </Button>
                                <Button
                                    variant="green"
                                    type="submit"
                                    disabled={!formValid || submitting}
                                    title={!formValid ? "Lütfen formu eksiksiz ve doğru doldurun" : "Kaydet"}
                                >
                                    {submitting ? "Kaydediliyor..." : "Onay"}
                                </Button>
                            </div>
                        </form>
                    </div>

                    <div className="modal-backdrop" onClick={() => setCreateOpen(false)} />
                </div>
            )}
        </div>
    );
}

function Field({ label, value }) {
    return (
        <div className="space-y-1">
            <div className="text-xs opacity-70">{label}</div>
            <div className="font-medium break-words whitespace-pre-wrap">{value}</div>
        </div>
    );
}

function Input({
    name,
    label,
    value,
    onChange,
    onBlur,
    placeholder,
    type = "text",
    error,
    required,
    className = "",
}) {
    return (
        <label className={`form-control ${className}`}>
            <div className="label">
                <span className="label-text">
                    {label}
                    {required && <span className="text-error"> *</span>}
                </span>
            </div>
            <input
                name={name}
                type={type}
                className={`input input-bordered ${error ? "input-error" : ""}`}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onBlur={onBlur}
                placeholder={placeholder}
                required={required}
                autoComplete="off"
            />
            {error && (
                <div className="label">
                    <span className="label-text-alt text-error">{error}</span>
                </div>
            )}
        </label>
    );
}

function validate(f) {
    const errs = {};
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRx = /^90\d{10}$/;           
    const taxRx = /^\d{10}$/;               
    const moneyRx = /^\d+(\.\d{1,2})?$/;   

    if (!f.title || f.title.trim().length < 2) errs.title = "En az 2 karakter olmalı.";
    if (!phoneRx.test(f.phone)) errs.phone = "90 ile başlayan 12 hane olmalı.";
    if (!emailRx.test(f.email || "")) errs.email = "Geçerli bir e-posta girin.";
    if (f.balance === "" || !moneyRx.test(String(f.balance))) errs.balance = "En fazla iki ondalık olacak şekilde sayı girin.";
    if (!taxRx.test(f.tax_number)) errs.tax_number = "Vergi no 10 hane olmalı.";
    if (!f.tax_address?.province || f.tax_address.province.trim().length < 2)
        errs["tax_address.province"] = "İl en az 2 karakter.";
    if (!f.tax_address?.district || f.tax_address.district.trim().length < 2)
        errs["tax_address.district"] = "İlçe en az 2 karakter.";

    return errs;
}
