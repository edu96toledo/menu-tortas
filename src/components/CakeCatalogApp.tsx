"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  Save,
  CheckCircle2,
  Database,
} from "lucide-react";
import {
  SPECIAL_CAKES,
  BUSINESS_INFO,
  Cake,
  PriceCategory,
  PriceRow,
  formatCLP,
} from "@/data/cakes";
import {
  createOrden,
  getAllOrdenes,
  getAllClientes,
  Cliente,
  Orden,
} from "@/lib/pasteleriaDb";
import CakeHero from "./CakeHero";
import CakeMenuSection, { CustomCakePayload } from "./CakeMenuSection";
import AdminDashboardModal from "./AdminDashboardModal";

interface CartItem {
  id: string;
  name: string;
  details: string;
  price: number | null;
  priceLabel: string;
  image: string;
  bgColor: string;
  quantity: number;
}

function getDefaultDeliveryDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toISOString().slice(0, 10);
}

export default function CakeCatalogApp() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Database state for badges & autocomplete
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [savedClients, setSavedClients] = useState<Cliente[]>([]);

  // Checkout customer & delivery form
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryDate, setDeliveryDate] = useState(getDefaultDeliveryDate);
  const [deliveryTime, setDeliveryTime] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastSavedOrder, setLastSavedOrder] = useState<Orden | null>(null);

  const activeCake = SPECIAL_CAKES[currentIndex];

  const refreshDbSummary = useCallback(async () => {
    try {
      const [ordenes, clientes] = await Promise.all([
        getAllOrdenes(),
        getAllClientes(),
      ]);
      setPendingOrdersCount(
        ordenes.filter(
          (o) => o.estado === "pendiente" || o.estado === "en_preparacion"
        ).length
      );
      setSavedClients(clientes);
    } catch {
      // IndexedDB unavailable
    }
  }, []);

  useEffect(() => {
    refreshDbSummary();
  }, [refreshDbSummary]);

  const addCartItem = (newItem: Omit<CartItem, "quantity">) => {
    setLastSavedOrder(null);
    setFormError(null);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === newItem.id);
      if (existing) {
        return prev.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleAddSpecialCake = (cake: Cake) => {
    addCartItem({
      id: `special-${cake.id}`,
      name: cake.name,
      details: cake.priceNote,
      price: cake.basePrice,
      priceLabel: cake.priceLabel,
      image: cake.cakeImage,
      bgColor: cake.bgColor,
    });
  };

  const handleAddSizedCake = (category: PriceCategory, row: PriceRow) => {
    addCartItem({
      id: `sized-${category.id}-${row.servings}`,
      name: `${category.title} (${row.servings})`,
      details: category.description,
      price: row.priceNumber,
      priceLabel: row.price,
      image: activeCake.cakeImage,
      bgColor: activeCake.bgColor,
    });
  };

  const handleAddCustomCake = (custom: CustomCakePayload) => {
    addCartItem({
      id: `custom-${custom.title}-${custom.details}`,
      name: custom.title,
      details: custom.details,
      price: custom.price,
      priceLabel: formatCLP(custom.price),
      image: custom.image,
      bgColor: custom.bgColor,
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === itemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const knownTotal = cart.reduce(
    (acc, item) => acc + (item.price ? item.price * item.quantity : 0),
    0
  );
  const hasUnconfirmed = cart.some((item) => item.price === null);

  const buildWhatsAppUrl = (folio?: string) => {
    const lines = [
      `Hola! Quiero encargar las siguientes tortas de Pastelería Casera${
        folio ? ` (Orden ${folio})` : ""
      }:`,
      "",
      ...(customerName.trim()
        ? [`Cliente: ${customerName.trim()} (${customerPhone.trim()})`]
        : []),
      ...(deliveryDate
        ? [
            `Entrega solicitada: ${deliveryDate}${
              deliveryTime ? ` a las ${deliveryTime}` : ""
            }`,
          ]
        : []),
      "",
      ...cart.map(
        (item, idx) =>
          `${idx + 1}. ${item.name} x${item.quantity} (${item.priceLabel})\n   ${item.details}`
      ),
      ...(orderNotes.trim() ? ["", `Notas / Dedicatoria: ${orderNotes.trim()}`] : []),
      "",
      knownTotal > 0
        ? `Total estimado: ${formatCLP(knownTotal)}${
            hasUnconfirmed ? " (+ tortas con precio a confirmar)" : ""
          }`
        : "Por favor confirmar disponibilidad y valor.",
    ];
    return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  const handleSaveOrder = async (openWhatsApp: boolean) => {
    if (!customerName.trim() || !customerPhone.trim()) {
      setFormError("Ingresa nombre y teléfono del cliente para guardar la orden.");
      return;
    }

    setFormError(null);
    setSavingOrder(true);
    try {
      const { orden } = await createOrden({
        clienteNombre: customerName,
        clienteTelefono: customerPhone,
        items: cart.map(({ id, name, details, price, priceLabel, quantity }) => ({
          id,
          name,
          details,
          price,
          priceLabel,
          quantity,
        })),
        totalEstimado: knownTotal,
        tienePrecioPorConfirmar: hasUnconfirmed,
        fechaEntrega: deliveryDate,
        horaEntrega: deliveryTime,
        notasPedido: orderNotes,
      });

      const waUrl = buildWhatsAppUrl(orden.folio);
      setLastSavedOrder(orden);
      setCart([]);
      setOrderNotes("");
      await refreshDbSummary();

      if (openWhatsApp) {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setFormError("No se pudo guardar la orden en la base de datos local.");
    } finally {
      setSavingOrder(false);
    }
  };

  const handlePickExistingClient = (clientId: string) => {
    const found = savedClients.find((c) => c.id === clientId);
    if (found) {
      setCustomerName(found.nombre);
      setCustomerPhone(found.telefono);
    }
  };

  return (
    <main className="relative w-full overflow-x-hidden">
      <CakeHero
        currentIndex={currentIndex}
        onSelectIndex={setCurrentIndex}
        onAddSpecialCake={handleAddSpecialCake}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        cartCount={totalCount}
        pendingOrdersCount={pendingOrdersCount}
      />

      <CakeMenuSection
        activeCake={activeCake}
        onSelectCake={setCurrentIndex}
        onAddSpecialCake={handleAddSpecialCake}
        onAddSizedCake={handleAddSizedCake}
        onAddCustomCake={handleAddCustomCake}
      />

      {/* Interactive Slide-Over Order Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#161616] text-white shadow-2xl border-l border-white/10">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  className="w-5 h-5"
                  style={{ color: activeCake.accentColor }}
                />
                <h3 className="font-display text-2xl font-black uppercase tracking-wider">
                  Tu Pedido
                </h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                aria-label="Cerrar pedido"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {lastSavedOrder && cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center space-y-3">
                  <CheckCircle2
                    className="w-14 h-14"
                    style={{ color: activeCake.accentColor }}
                  />
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest">
                    Orden {lastSavedOrder.folio} guardada
                  </span>
                  <h4 className="font-display text-3xl font-black uppercase">
                    ¡Pedido Registrado!
                  </h4>
                  <p className="text-xs text-white/65 max-w-xs leading-relaxed">
                    El cliente <strong>{lastSavedOrder.clienteNombre}</strong> y
                    su orden ya están guardados en tu base de datos local.
                  </p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsAdminOpen(true);
                    }}
                    style={{ backgroundColor: activeCake.accentColor }}
                    className="mt-2 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#141414] cursor-pointer"
                  >
                    <Database className="w-4 h-4" />
                    <span>Ver en Gestión BD</span>
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-2 text-white/55">
                  <ShoppingBag className="w-10 h-10 opacity-40" />
                  <p className="text-sm">Tu pedido está vacío.</p>
                  <p className="text-xs text-white/40 max-w-xs">
                    Elige una torta especial, selecciona un tamaño en la tabla
                    de precios o arma tu torta a medida.
                  </p>
                </div>
              ) : (
                <>
                  {/* Cart items */}
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
                      >
                        <div
                          style={{ backgroundColor: item.bgColor }}
                          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl p-1"
                        >
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-12 w-12 object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-display text-lg font-black uppercase leading-tight">
                            {item.name}
                          </h4>
                          <p className="mt-0.5 text-[11px] text-white/60 leading-snug line-clamp-2">
                            {item.details}
                          </p>
                          <p
                            style={{ color: activeCake.accentColor }}
                            className="mt-1 text-xs font-bold"
                          >
                            {item.priceLabel}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleUpdateQty(item.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-4 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => handleUpdateQty(item.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Customer & Delivery Data to Save in DB */}
                  <div className="rounded-2xl border border-white/10 bg-black/25 p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-white/70">
                        Datos del Cliente y Entrega
                      </span>
                      {savedClients.length > 0 && (
                        <select
                          defaultValue=""
                          onChange={(e) =>
                            handlePickExistingClient(e.target.value)
                          }
                          className="max-w-[160px] rounded-lg border border-white/15 bg-[#121212] px-2 py-1 text-[11px] text-white/80 outline-none cursor-pointer"
                        >
                          <option value="" disabled>
                            Cliente guardado...
                          </option>
                          {savedClients.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombre}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Nombre cliente *"
                        className="w-full rounded-xl border border-white/15 bg-[#121212] px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-white/40"
                      />
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Teléfono / WhatsApp *"
                        className="w-full rounded-xl border border-white/15 bg-[#121212] px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-white/40"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-white/45 mb-1">
                          Fecha entrega
                        </label>
                        <input
                          type="date"
                          value={deliveryDate}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#121212] px-3 py-1.5 text-xs text-white outline-none focus:border-white/40"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-white/45 mb-1">
                          Hora (opcional)
                        </label>
                        <input
                          type="time"
                          value={deliveryTime}
                          onChange={(e) => setDeliveryTime(e.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-[#121212] px-3 py-1.5 text-xs text-white outline-none focus:border-white/40"
                        />
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Dedicatoria, diseño, topper o notas especiales..."
                      className="w-full rounded-xl border border-white/15 bg-[#121212] px-3 py-2 text-xs text-white placeholder:text-white/40 outline-none focus:border-white/40 resize-none"
                    />

                    {formError && (
                      <p className="text-[11px] font-semibold text-rose-300">
                        {formError}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-white/10 px-6 py-4 space-y-2.5">
                <div className="flex items-center justify-between text-sm pb-1">
                  <div>
                    <span className="block text-white/65 uppercase tracking-widest text-[11px]">
                      Total estimado
                    </span>
                    {hasUnconfirmed && (
                      <span className="text-[10px] text-white/45">
                        + tortas con precio a confirmar
                      </span>
                    )}
                  </div>
                  <span className="font-display text-3xl font-black">
                    {knownTotal > 0 ? formatCLP(knownTotal) : "A confirmar"}
                  </span>
                </div>

                <button
                  disabled={savingOrder}
                  onClick={() => handleSaveOrder(true)}
                  style={{ backgroundColor: activeCake.accentColor }}
                  className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-extrabold uppercase tracking-wider text-[#141414] hover:brightness-110 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                >
                  <MessageCircle className="w-4 h-4 stroke-[2.5]" />
                  <span>Guardar Orden y Enviar por WhatsApp</span>
                </button>

                <button
                  disabled={savingOrder}
                  onClick={() => handleSaveOrder(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/15 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Solo Guardar en Base de Datos</span>
                </button>

                <p className="text-center text-[10px] text-white/45">
                  {BUSINESS_INFO.leadTime} · {BUSINESS_INFO.whatsappDisplay}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Database & Admin Management Modal */}
      <AdminDashboardModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        accentColor={activeCake.accentColor}
        onDataChanged={refreshDbSummary}
      />
    </main>
  );
}
