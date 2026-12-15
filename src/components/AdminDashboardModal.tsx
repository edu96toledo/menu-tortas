"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import {
  X,
  Database,
  ClipboardList,
  Users,
  Download,
  Upload,
  Search,
  Plus,
  Trash2,
  Edit3,
  MessageCircle,
  Calendar,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  Cliente,
  Orden,
  OrderStatus,
  getAllClientes,
  getAllOrdenes,
  saveCliente,
  deleteCliente,
  updateOrden,
  deleteOrden,
  buildDatabaseBackup,
  importDatabaseBackup,
  downloadFile,
  exportOrdenesToCsv,
  exportClientesToCsv,
  normalizePhone,
} from "@/lib/pasteleriaDb";
import { formatCLP } from "@/data/cakes";

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  accentColor: string;
  onDataChanged?: () => void;
}

const STATUS_META: Record<
  OrderStatus,
  { label: string; bg: string; text: string }
> = {
  pendiente: {
    label: "Pendiente",
    bg: "bg-amber-500/20 border-amber-400/40",
    text: "text-amber-300",
  },
  en_preparacion: {
    label: "En preparación",
    bg: "bg-sky-500/20 border-sky-400/40",
    text: "text-sky-300",
  },
  lista: {
    label: "Lista para entrega",
    bg: "bg-emerald-500/20 border-emerald-400/40",
    text: "text-emerald-300",
  },
  entregada: {
    label: "Entregada",
    bg: "bg-white/10 border-white/20",
    text: "text-white/75",
  },
  cancelada: {
    label: "Cancelada",
    bg: "bg-rose-500/20 border-rose-400/40",
    text: "text-rose-300",
  },
};

export default function AdminDashboardModal({
  isOpen,
  onClose,
  accentColor,
  onDataChanged,
}: AdminDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<"ordenes" | "clientes" | "respaldo">(
    "ordenes"
  );
  const [ordenes, setOrdenes] = useState<Orden[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "todas">(
    "todas"
  );
  const [clientSearch, setClientSearch] = useState("");

  // Client form state
  const [editingClientId, setEditingClientId] = useState<string | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientNotes, setClientNotes] = useState("");

  // Feedback toast
  const [feedback, setFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showFeedback = (type: "ok" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [c, o] = await Promise.all([getAllClientes(), getAllOrdenes()]);
      setClientes(c);
      setOrdenes(o);
    } catch {
      showFeedback("error", "No se pudo leer la base de datos local.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, loadData]);

  if (!isOpen) return null;

  // KPI metrics
  const pendingCount = ordenes.filter(
    (o) => o.estado === "pendiente" || o.estado === "en_preparacion"
  ).length;
  const readyCount = ordenes.filter((o) => o.estado === "lista").length;
  const totalSales = ordenes
    .filter((o) => o.estado !== "cancelada")
    .reduce((acc, o) => acc + o.totalEstimado, 0);

  // Filtered lists
  const filteredOrdenes = ordenes.filter((o) => {
    if (statusFilter !== "todas" && o.estado !== statusFilter) return false;
    if (!orderSearch.trim()) return true;
    const q = orderSearch.toLowerCase();
    return (
      o.folio.toLowerCase().includes(q) ||
      o.clienteNombre.toLowerCase().includes(q) ||
      o.clienteTelefono.toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  const filteredClientes = clientes.filter((c) => {
    if (!clientSearch.trim()) return true;
    const q = clientSearch.toLowerCase();
    return (
      c.nombre.toLowerCase().includes(q) ||
      c.telefono.toLowerCase().includes(q) ||
      (c.direccion ?? "").toLowerCase().includes(q)
    );
  });

  // Order handlers
  const handleStatusChange = async (orderId: string, estado: OrderStatus) => {
    await updateOrden(orderId, { estado });
    await loadData();
    onDataChanged?.();
  };

  const handleAbonoChange = async (orderId: string, value: string) => {
    const abono = Math.max(0, Number(value.replace(/[^\d]/g, "")) || 0);
    await updateOrden(orderId, { abono });
    await loadData();
    onDataChanged?.();
  };

  const handleDeleteOrder = async (orderId: string, folio: string) => {
    if (!window.confirm(`¿Eliminar la orden ${folio} de la base de datos?`)) {
      return;
    }
    await deleteOrden(orderId);
    await loadData();
    onDataChanged?.();
    showFeedback("ok", `Orden ${folio} eliminada.`);
  };

  // Client handlers
  const resetClientForm = () => {
    setEditingClientId(null);
    setClientName("");
    setClientPhone("");
    setClientAddress("");
    setClientEmail("");
    setClientNotes("");
  };

  const handleEditClient = (c: Cliente) => {
    setEditingClientId(c.id);
    setClientName(c.nombre);
    setClientPhone(c.telefono);
    setClientAddress(c.direccion || "");
    setClientEmail(c.email || "");
    setClientNotes(c.notas || "");
  };

  const handleSubmitClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim()) {
      showFeedback("error", "Ingresa al menos nombre y teléfono del cliente.");
      return;
    }
    await saveCliente({
      id: editingClientId ?? undefined,
      nombre: clientName,
      telefono: clientPhone,
      direccion: clientAddress,
      email: clientEmail,
      notas: clientNotes,
    });
    const wasEdit = Boolean(editingClientId);
    resetClientForm();
    await loadData();
    onDataChanged?.();
    showFeedback(
      "ok",
      wasEdit ? "Cliente actualizado correctamente." : "Cliente guardado en la base de datos."
    );
  };

  const handleDeleteClient = async (c: Cliente) => {
    if (!window.confirm(`¿Eliminar al cliente ${c.nombre}?`)) return;
    await deleteCliente(c.id);
    if (editingClientId === c.id) resetClientForm();
    await loadData();
    onDataChanged?.();
    showFeedback("ok", `Cliente ${c.nombre} eliminado.`);
  };

  // Backup handlers
  const handleExportJson = async () => {
    const backup = await buildDatabaseBackup();
    const today = new Date().toISOString().slice(0, 10);
    downloadFile(
      JSON.stringify(backup, null, 2),
      `respaldo-pasteleria-casera-${today}.json`,
      "application/json"
    );
    showFeedback("ok", "Respaldo JSON descargado correctamente.");
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = await importDatabaseBackup(parsed);
      await loadData();
      onDataChanged?.();
      showFeedback(
        "ok",
        `Importados ${result.clientesImportados} clientes y ${result.ordenesImportadas} órdenes.`
      );
    } catch {
      showFeedback(
        "error",
        "No se pudo importar el archivo. Verifica que sea un respaldo JSON válido."
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const buildClientWhatsAppLink = (phone: string, text: string) => {
    const clean = normalizePhone(phone).replace(/^\+/, "");
    return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/75 backdrop-blur-md"
      />

      <div className="relative z-10 flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#141414] text-white shadow-2xl">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#1a1a1a] px-5 py-4 sm:px-7">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
              className="flex h-10 w-10 items-center justify-center rounded-xl"
            >
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-wide leading-none">
                Base de Datos · Pastelería Casera
              </h2>
              <p className="text-[11px] text-white/55 mt-0.5">
                Gestión local de órdenes, clientes y respaldos (IndexedDB)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Cerrar panel de administración"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* KPI Strip + Tabs */}
        <div className="border-b border-white/10 bg-[#171717] px-5 py-4 sm:px-7 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#1f1f1f] px-4 py-3">
              <span className="text-[10px] uppercase tracking-widest text-white/50">
                Pendientes / Prep.
              </span>
              <p className="font-display text-3xl font-black text-amber-300">
                {pendingCount}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#1f1f1f] px-4 py-3">
              <span className="text-[10px] uppercase tracking-widest text-white/50">
                Listas p/ Entrega
              </span>
              <p className="font-display text-3xl font-black text-emerald-300">
                {readyCount}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#1f1f1f] px-4 py-3">
              <span className="text-[10px] uppercase tracking-widest text-white/50">
                Total Ventas Reg.
              </span>
              <p className="font-display text-3xl font-black">
                {formatCLP(totalSales)}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#1f1f1f] px-4 py-3">
              <span className="text-[10px] uppercase tracking-widest text-white/50">
                Clientes Guardados
              </span>
              <p
                style={{ color: accentColor }}
                className="font-display text-3xl font-black"
              >
                {clientes.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("ordenes")}
                style={
                  activeTab === "ordenes"
                    ? { backgroundColor: accentColor, color: "#141414" }
                    : undefined
                }
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
                  activeTab === "ordenes"
                    ? ""
                    : "bg-white/5 text-white/75 hover:bg-white/15"
                }`}
              >
                <ClipboardList className="w-4 h-4" />
                <span>Órdenes ({ordenes.length})</span>
              </button>

              <button
                onClick={() => setActiveTab("clientes")}
                style={
                  activeTab === "clientes"
                    ? { backgroundColor: accentColor, color: "#141414" }
                    : undefined
                }
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
                  activeTab === "clientes"
                    ? ""
                    : "bg-white/5 text-white/75 hover:bg-white/15"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Clientes ({clientes.length})</span>
              </button>

              <button
                onClick={() => setActiveTab("respaldo")}
                style={
                  activeTab === "respaldo"
                    ? { backgroundColor: accentColor, color: "#141414" }
                    : undefined
                }
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition cursor-pointer ${
                  activeTab === "respaldo"
                    ? ""
                    : "bg-white/5 text-white/75 hover:bg-white/15"
                }`}
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Respaldo / Excel</span>
              </button>
            </div>

            {feedback && (
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                  feedback.type === "ok"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                    : "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                }`}
              >
                {feedback.type === "ok" ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {loading ? (
            <div className="py-20 text-center text-sm text-white/50">
              Cargando base de datos...
            </div>
          ) : activeTab === "ordenes" ? (
            <div className="space-y-5">
              {/* Search & Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Buscar por folio (#PC-0001), cliente, teléfono o torta..."
                    className="w-full rounded-xl border border-white/15 bg-[#1c1c1c] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/40"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as OrderStatus | "todas")
                  }
                  className="rounded-xl border border-white/15 bg-[#1c1c1c] px-4 py-2.5 text-sm text-white outline-none focus:border-white/40 cursor-pointer"
                >
                  <option value="todas">Todos los estados</option>
                  <option value="pendiente">Pendiente</option>
                  <option value="en_preparacion">En preparación</option>
                  <option value="lista">Lista para entrega</option>
                  <option value="entregada">Entregada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>

              {filteredOrdenes.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/15 py-16 text-center space-y-2 text-white/55">
                  <ClipboardList className="w-10 h-10 mx-auto opacity-35" />
                  <p className="text-sm font-medium">
                    No hay órdenes registradas todavía.
                  </p>
                  <p className="text-xs text-white/40 max-w-md mx-auto">
                    Agrega tortas al carrito desde el catálogo y guarda una orden
                    para verla aquí con su folio, estado y saldo.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrdenes.map((orden) => {
                    const meta = STATUS_META[orden.estado];
                    const saldo = Math.max(
                      0,
                      orden.totalEstimado - (orden.abono || 0)
                    );
                    return (
                      <div
                        key={orden.id}
                        className="rounded-2xl border border-white/10 bg-[#1b1b1b] p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                style={{ color: accentColor }}
                                className="font-display text-2xl font-black tracking-wide"
                              >
                                {orden.folio}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${meta.bg} ${meta.text}`}
                              >
                                {meta.label}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-white/60">
                                <Calendar className="w-3.5 h-3.5" />
                                Entrega: {orden.fechaEntrega || "Por definir"}
                                {orden.horaEntrega ? ` · ${orden.horaEntrega}` : ""}
                              </span>
                            </div>

                            <p className="mt-1 text-sm font-semibold text-white">
                              {orden.clienteNombre}{" "}
                              <span className="font-normal text-white/55">
                                · {orden.clienteTelefono}
                              </span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={orden.estado}
                              onChange={(e) =>
                                handleStatusChange(
                                  orden.id,
                                  e.target.value as OrderStatus
                                )
                              }
                              className="rounded-lg border border-white/15 bg-[#121212] px-3 py-1.5 text-xs font-semibold text-white outline-none cursor-pointer"
                            >
                              <option value="pendiente">Pendiente</option>
                              <option value="en_preparacion">
                                En preparación
                              </option>
                              <option value="lista">Lista para entrega</option>
                              <option value="entregada">Entregada</option>
                              <option value="cancelada">Cancelada</option>
                            </select>

                            <a
                              href={buildClientWhatsAppLink(
                                orden.clienteTelefono,
                                `Hola ${orden.clienteNombre}! Te escribimos de Pastelería Casera respecto a tu pedido ${orden.folio} (${meta.label}).`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Escribir por WhatsApp al cliente"
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 transition"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>

                            <button
                              onClick={() =>
                                handleDeleteOrder(orden.id, orden.folio)
                              }
                              title="Eliminar orden"
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 transition cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Items */}
                        <div className="rounded-xl bg-black/25 p-3.5 space-y-2">
                          {orden.items.map((item, idx) => (
                            <div
                              key={`${orden.id}-${idx}`}
                              className="flex items-start justify-between gap-3 text-xs"
                            >
                              <div>
                                <span className="font-bold text-white">
                                  {item.name} × {item.quantity}
                                </span>
                                <p className="text-white/55 mt-0.5">
                                  {item.details}
                                </p>
                              </div>
                              <span className="shrink-0 font-semibold text-white/85">
                                {item.priceLabel}
                              </span>
                            </div>
                          ))}
                          {orden.notasPedido && (
                            <p className="pt-2 border-t border-white/10 text-xs text-amber-200/90">
                              <strong>Notas / Dedicatoria:</strong>{" "}
                              {orden.notasPedido}
                            </p>
                          )}
                        </div>

                        {/* Financial summary */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="text-white/55">Abono ($):</span>
                            <input
                              type="number"
                              min={0}
                              step={1000}
                              defaultValue={orden.abono || 0}
                              onBlur={(e) =>
                                handleAbonoChange(orden.id, e.target.value)
                              }
                              className="w-28 rounded-lg border border-white/15 bg-[#121212] px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-white/40"
                            />
                          </div>

                          <div className="flex items-center gap-5">
                            <div>
                              <span className="text-white/50 mr-1.5">
                                Total:
                              </span>
                              <span className="font-display text-xl font-black">
                                {orden.totalEstimado > 0
                                  ? formatCLP(orden.totalEstimado)
                                  : "A confirmar"}
                              </span>
                            </div>
                            {orden.totalEstimado > 0 && (
                              <div>
                                <span className="text-white/50 mr-1.5">
                                  Saldo:
                                </span>
                                <span
                                  className={`font-display text-xl font-black ${
                                    saldo === 0
                                      ? "text-emerald-300"
                                      : "text-amber-300"
                                  }`}
                                >
                                  {formatCLP(saldo)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : activeTab === "clientes" ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Client Form */}
              <form
                onSubmit={handleSubmitClient}
                className="rounded-2xl border border-white/10 bg-[#1b1b1b] p-5 space-y-3.5 h-fit"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-2xl font-black uppercase">
                    {editingClientId ? "Editar Cliente" : "Nuevo Cliente"}
                  </h3>
                  {editingClientId && (
                    <button
                      type="button"
                      onClick={resetClientForm}
                      className="text-xs text-white/55 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/55 mb-1">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ej. María González"
                    className="w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white outline-none focus:border-white/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/55 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+56 9 1234 5678"
                    className="w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white outline-none focus:border-white/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/55 mb-1">
                    Dirección (opcional)
                  </label>
                  <input
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="Comuna / Calle / Depto"
                    className="w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white outline-none focus:border-white/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/55 mb-1">
                    Correo (opcional)
                  </label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="cliente@correo.cl"
                    className="w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white outline-none focus:border-white/40"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-white/55 mb-1">
                    Notas / Preferencias
                  </label>
                  <textarea
                    rows={2}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="Ej. Sin nueces, prefiere retiro en la tarde..."
                    className="w-full rounded-xl border border-white/15 bg-[#121212] px-3.5 py-2 text-sm text-white outline-none focus:border-white/40 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: accentColor }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full py-3 text-xs font-extrabold uppercase tracking-wider text-[#141414] hover:brightness-110 transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>
                    {editingClientId ? "Guardar Cambios" : "Guardar Cliente"}
                  </span>
                </button>
              </form>

              {/* Right: Clients List */}
              <div className="lg:col-span-2 space-y-4">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input
                    type="text"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                    placeholder="Buscar cliente por nombre, teléfono o dirección..."
                    className="w-full rounded-xl border border-white/15 bg-[#1c1c1c] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none focus:border-white/40"
                  />
                </div>

                {filteredClientes.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/15 py-16 text-center space-y-2 text-white/55">
                    <Users className="w-10 h-10 mx-auto opacity-35" />
                    <p className="text-sm font-medium">
                      Aún no hay clientes guardados.
                    </p>
                    <p className="text-xs text-white/40">
                      Regístralos en el formulario o guarda una orden desde el
                      catálogo para crearlos automáticamente.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {filteredClientes.map((c) => {
                      const clientOrders = ordenes.filter(
                        (o) => o.clienteId === c.id
                      );
                      const clientSpent = clientOrders
                        .filter((o) => o.estado !== "cancelada")
                        .reduce((acc, o) => acc + o.totalEstimado, 0);

                      return (
                        <div
                          key={c.id}
                          className="rounded-2xl border border-white/10 bg-[#1b1b1b] p-4 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-display text-2xl font-black uppercase leading-tight">
                                  {c.nombre}
                                </h4>
                                <p
                                  style={{ color: accentColor }}
                                  className="text-xs font-semibold mt-0.5"
                                >
                                  {c.telefono}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleEditClient(c)}
                                  title="Editar cliente"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/80 hover:bg-white/20 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <a
                                  href={buildClientWhatsAppLink(
                                    c.telefono,
                                    `Hola ${c.nombre}! Te saludamos desde Pastelería Casera.`
                                  )}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  onClick={() => handleDeleteClient(c)}
                                  title="Eliminar cliente"
                                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {c.direccion && (
                              <p className="mt-2 text-xs text-white/60">
                                📍 {c.direccion}
                              </p>
                            )}
                            {c.notas && (
                              <p className="mt-1 text-xs text-amber-200/80">
                                📝 {c.notas}
                              </p>
                            )}
                          </div>

                          <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-white/55">
                            <span>
                              {clientOrders.length}{" "}
                              {clientOrders.length === 1 ? "pedido" : "pedidos"}
                            </span>
                            <span className="font-bold text-white/85">
                              Total: {formatCLP(clientSpent)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Tab 3: Backup & Excel */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-white/10 bg-[#1b1b1b] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <FileSpreadsheet
                    className="w-6 h-6"
                    style={{ color: accentColor }}
                  />
                  <h3 className="font-display text-3xl font-black uppercase">
                    Exportar a Excel (.csv)
                  </h3>
                </div>
                <p className="text-xs text-white/65 leading-relaxed">
                  Descarga tus listas de órdenes y clientes en formato compatible
                  con Microsoft Excel y Google Sheets (con soporte de tildes y
                  ñ).
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={() => {
                      exportOrdenesToCsv(ordenes);
                      showFeedback("ok", "Excel de órdenes descargado.");
                    }}
                    style={{ backgroundColor: accentColor }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full py-3 px-4 text-xs font-extrabold uppercase tracking-wider text-[#141414] hover:brightness-110 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Órdenes ({ordenes.length})</span>
                  </button>
                  <button
                    onClick={() => {
                      exportClientesToCsv(clientes, ordenes);
                      showFeedback("ok", "Excel de clientes descargado.");
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 py-3 px-4 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-white/15 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Clientes ({clientes.length})</span>
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-[#1b1b1b] p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Database
                    className="w-6 h-6"
                    style={{ color: accentColor }}
                  />
                  <h3 className="font-display text-3xl font-black uppercase">
                    Respaldo Completo (.json)
                  </h3>
                </div>
                <p className="text-xs text-white/65 leading-relaxed">
                  Guarda una copia completa de toda tu base de datos para
                  respaldarla o pasar tus clientes y órdenes desde tu computador
                  a tu celular.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleExportJson}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 py-3 px-4 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-white/20 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Respaldo</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 py-3 px-4 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-white/15 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Importar Respaldo</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
