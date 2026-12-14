"use client";

import React, { useState } from "react";
import { X, Plus, Minus, ShoppingBag, MessageCircle } from "lucide-react";
import {
  SPECIAL_CAKES,
  BUSINESS_INFO,
  Cake,
  PriceCategory,
  PriceRow,
  formatCLP,
} from "@/data/cakes";
import CakeHero from "./CakeHero";
import CakeMenuSection, { CustomCakePayload } from "./CakeMenuSection";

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

export default function CakeCatalogApp() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const activeCake = SPECIAL_CAKES[currentIndex];

  const addCartItem = (newItem: Omit<CartItem, "quantity">) => {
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

  const buildWhatsAppUrl = () => {
    const lines = [
      "Hola! Quiero encargar las siguientes tortas de Pastelería Casera:",
      "",
      ...cart.map(
        (item, idx) =>
          `${idx + 1}. ${item.name} x${item.quantity} (${item.priceLabel})\n   ${item.details}`
      ),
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

  return (
    <main className="relative w-full overflow-x-hidden">
      <CakeHero
        currentIndex={currentIndex}
        onSelectIndex={setCurrentIndex}
        onAddSpecialCake={handleAddSpecialCake}
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCount}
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
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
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

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-2 text-white/55">
                  <ShoppingBag className="w-10 h-10 opacity-40" />
                  <p className="text-sm">Tu pedido está vacío.</p>
                  <p className="text-xs text-white/40 max-w-xs">
                    Elige una torta especial, selecciona un tamaño en la tabla
                    de precios o arma tu torta a medida.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5"
                  >
                    <div
                      style={{ backgroundColor: item.bgColor }}
                      className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl p-1.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-13 w-13 object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-display text-xl font-black uppercase leading-tight">
                        {item.name}
                      </h4>
                      <p className="mt-0.5 text-[11px] text-white/60 leading-snug line-clamp-3">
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
                      <span className="w-5 text-center text-sm font-bold">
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
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-white/10 px-6 py-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="block text-white/65 uppercase tracking-widest text-xs">
                      Total estimado
                    </span>
                    {hasUnconfirmed && (
                      <span className="text-[11px] text-white/45">
                        + tortas con precio a confirmar
                      </span>
                    )}
                  </div>
                  <span className="font-display text-3xl font-black">
                    {knownTotal > 0 ? formatCLP(knownTotal) : "A confirmar"}
                  </span>
                </div>

                <a
                  href={buildWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: activeCake.accentColor }}
                  className="flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold uppercase tracking-wider text-[#141414] hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 stroke-[2.5]" />
                  <span>Enviar Pedido por WhatsApp</span>
                </a>

                <p className="text-center text-[11px] text-white/45">
                  {BUSINESS_INFO.leadTime} · {BUSINESS_INFO.whatsappDisplay}
                </p>
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
