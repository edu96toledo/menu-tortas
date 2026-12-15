export type OrderStatus =
  | "pendiente"
  | "en_preparacion"
  | "lista"
  | "entregada"
  | "cancelada";

export interface Cliente {
  id: string;
  nombre: string;
  telefono: string;
  email?: string;
  direccion?: string;
  notas?: string;
  creadoEn: string;
  actualizadoEn: string;
}

export interface OrderItem {
  id: string;
  name: string;
  details: string;
  price: number | null;
  priceLabel: string;
  quantity: number;
}

export interface Orden {
  id: string;
  folio: string;
  clienteId: string;
  clienteNombre: string;
  clienteTelefono: string;
  items: OrderItem[];
  totalEstimado: number;
  tienePrecioPorConfirmar: boolean;
  abono: number;
  fechaEntrega: string;
  horaEntrega?: string;
  notasPedido?: string;
  estado: OrderStatus;
  creadoEn: string;
}

export interface DatabaseBackup {
  version: number;
  exportedAt: string;
  clientes: Cliente[];
  ordenes: Orden[];
}

const DB_NAME = "PasteleriaCaseraDB";
const DB_VERSION = 1;
const STORE_CLIENTES = "clientes";
const STORE_ORDENES = "ordenes";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

export function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, "").trim();
}

function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isBrowser()) {
      reject(new Error("IndexedDB no disponible fuera del navegador."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_CLIENTES)) {
        const clientStore = db.createObjectStore(STORE_CLIENTES, {
          keyPath: "id",
        });
        clientStore.createIndex("telefono", "telefono", { unique: false });
        clientStore.createIndex("nombre", "nombre", { unique: false });
        clientStore.createIndex("creadoEn", "creadoEn", { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_ORDENES)) {
        const orderStore = db.createObjectStore(STORE_ORDENES, {
          keyPath: "id",
        });
        orderStore.createIndex("clienteId", "clienteId", { unique: false });
        orderStore.createIndex("estado", "estado", { unique: false });
        orderStore.createIndex("fechaEntrega", "fechaEntrega", {
          unique: false,
        });
        orderStore.createIndex("creadoEn", "creadoEn", { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Error abriendo IndexedDB"));
  });
}

function promisifyRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Error en operación IndexedDB"));
  });
}

// ==================== CLIENTES ====================

export async function getAllClientes(): Promise<Cliente[]> {
  if (!isBrowser()) return [];
  const db = await openDatabase();
  const tx = db.transaction(STORE_CLIENTES, "readonly");
  const store = tx.objectStore(STORE_CLIENTES);
  const all = await promisifyRequest<Cliente[]>(store.getAll());
  db.close();
  return all.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
}

export async function findClienteByTelefono(
  telefono: string
): Promise<Cliente | undefined> {
  const norm = normalizePhone(telefono);
  if (!norm) return undefined;
  const all = await getAllClientes();
  return all.find((c) => normalizePhone(c.telefono) === norm);
}

export async function saveCliente(input: {
  id?: string;
  nombre: string;
  telefono: string;
  email?: string;
  direccion?: string;
  notas?: string;
}): Promise<Cliente> {
  const db = await openDatabase();
  const now = new Date().toISOString();

  let existing: Cliente | undefined;
  if (input.id) {
    const readTx = db.transaction(STORE_CLIENTES, "readonly");
    existing = await promisifyRequest<Cliente | undefined>(
      readTx.objectStore(STORE_CLIENTES).get(input.id)
    );
  }

  const record: Cliente = {
    id: existing?.id ?? input.id ?? generateId("CLI"),
    nombre: input.nombre.trim(),
    telefono: input.telefono.trim(),
    email: input.email?.trim() || "",
    direccion: input.direccion?.trim() || "",
    notas: input.notas?.trim() || "",
    creadoEn: existing?.creadoEn ?? now,
    actualizadoEn: now,
  };

  const tx = db.transaction(STORE_CLIENTES, "readwrite");
  await promisifyRequest(tx.objectStore(STORE_CLIENTES).put(record));
  db.close();
  return record;
}

export async function deleteCliente(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_CLIENTES, "readwrite");
  await promisifyRequest(tx.objectStore(STORE_CLIENTES).delete(id));
  db.close();
}

// ==================== ÓRDENES / PEDIDOS ====================

export async function getAllOrdenes(): Promise<Orden[]> {
  if (!isBrowser()) return [];
  const db = await openDatabase();
  const tx = db.transaction(STORE_ORDENES, "readonly");
  const all = await promisifyRequest<Orden[]>(
    tx.objectStore(STORE_ORDENES).getAll()
  );
  db.close();
  return all.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn));
}

export async function createOrden(input: {
  clienteNombre: string;
  clienteTelefono: string;
  clienteDireccion?: string;
  items: OrderItem[];
  totalEstimado: number;
  tienePrecioPorConfirmar: boolean;
  fechaEntrega: string;
  horaEntrega?: string;
  notasPedido?: string;
  abono?: number;
}): Promise<{ orden: Orden; cliente: Cliente }> {
  // 1. Buscar o crear cliente automáticamente por teléfono
  let cliente = await findClienteByTelefono(input.clienteTelefono);
  if (cliente) {
    cliente = await saveCliente({
      ...cliente,
      nombre: input.clienteNombre || cliente.nombre,
      direccion: input.clienteDireccion || cliente.direccion,
    });
  } else {
    cliente = await saveCliente({
      nombre: input.clienteNombre,
      telefono: input.clienteTelefono,
      direccion: input.clienteDireccion,
    });
  }

  // 2. Generar folio correlativo #PC-0001
  const existingOrders = await getAllOrdenes();
  const nextNumber = existingOrders.length + 1;
  const folio = `#PC-${String(nextNumber).padStart(4, "0")}`;

  const orden: Orden = {
    id: generateId("ORD"),
    folio,
    clienteId: cliente.id,
    clienteNombre: cliente.nombre,
    clienteTelefono: cliente.telefono,
    items: input.items,
    totalEstimado: input.totalEstimado,
    tienePrecioPorConfirmar: input.tienePrecioPorConfirmar,
    abono: input.abono ?? 0,
    fechaEntrega: input.fechaEntrega,
    horaEntrega: input.horaEntrega?.trim() || "",
    notasPedido: input.notasPedido?.trim() || "",
    estado: "pendiente",
    creadoEn: new Date().toISOString(),
  };

  const db = await openDatabase();
  const tx = db.transaction(STORE_ORDENES, "readwrite");
  await promisifyRequest(tx.objectStore(STORE_ORDENES).put(orden));
  db.close();

  return { orden, cliente };
}

export async function updateOrden(
  id: string,
  patch: Partial<Pick<Orden, "estado" | "abono" | "fechaEntrega" | "horaEntrega" | "notasPedido">>
): Promise<Orden | null> {
  const db = await openDatabase();
  const readTx = db.transaction(STORE_ORDENES, "readonly");
  const existing = await promisifyRequest<Orden | undefined>(
    readTx.objectStore(STORE_ORDENES).get(id)
  );
  if (!existing) {
    db.close();
    return null;
  }

  const updated: Orden = { ...existing, ...patch };
  const writeTx = db.transaction(STORE_ORDENES, "readwrite");
  await promisifyRequest(writeTx.objectStore(STORE_ORDENES).put(updated));
  db.close();
  return updated;
}

export async function deleteOrden(id: string): Promise<void> {
  const db = await openDatabase();
  const tx = db.transaction(STORE_ORDENES, "readwrite");
  await promisifyRequest(tx.objectStore(STORE_ORDENES).delete(id));
  db.close();
}

// ==================== RESPALDO JSON & EXCEL (CSV) ====================

export async function buildDatabaseBackup(): Promise<DatabaseBackup> {
  const [clientes, ordenes] = await Promise.all([
    getAllClientes(),
    getAllOrdenes(),
  ]);
  return {
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    clientes,
    ordenes,
  };
}

export async function importDatabaseBackup(
  backup: DatabaseBackup
): Promise<{ clientesImportados: number; ordenesImportadas: number }> {
  if (!Array.isArray(backup.clientes) || !Array.isArray(backup.ordenes)) {
    throw new Error("El archivo de respaldo no tiene un formato válido.");
  }

  const db = await openDatabase();
  const tx = db.transaction([STORE_CLIENTES, STORE_ORDENES], "readwrite");
  const clientStore = tx.objectStore(STORE_CLIENTES);
  const orderStore = tx.objectStore(STORE_ORDENES);

  for (const c of backup.clientes) {
    if (c.id && c.nombre) {
      clientStore.put(c);
    }
  }
  for (const o of backup.ordenes) {
    if (o.id && o.folio) {
      orderStore.put(o);
    }
  }

  await new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Error importando respaldo"));
  });

  db.close();
  return {
    clientesImportados: backup.clientes.length,
    ordenesImportadas: backup.ordenes.length,
  };
}

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? "");
  if (/[",\n;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportOrdenesToCsv(ordenes: Orden[]) {
  const headers = [
    "Folio",
    "Estado",
    "Fecha Entrega",
    "Hora",
    "Cliente",
    "Teléfono",
    "Detalle Tortas",
    "Total Estimado",
    "Abono",
    "Saldo Pendiente",
    "Notas",
    "Creado En",
  ];

  const rows = ordenes.map((o) => {
    const detalle = o.items
      .map((i) => `${i.name} x${i.quantity} (${i.details})`)
      .join(" | ");
    const saldo = Math.max(0, o.totalEstimado - (o.abono || 0));
    return [
      o.folio,
      o.estado,
      o.fechaEntrega,
      o.horaEntrega || "",
      o.clienteNombre,
      o.clienteTelefono,
      detalle,
      o.totalEstimado,
      o.abono || 0,
      saldo,
      o.notasPedido || "",
      o.creadoEn,
    ]
      .map(escapeCsvCell)
      .join(";");
  });

  const csv = "\uFEFF" + [headers.join(";"), ...rows].join("\n");
  const today = new Date().toISOString().slice(0, 10);
  downloadFile(csv, `ordenes-pasteleria-${today}.csv`, "text/csv;charset=utf-8");
}

export function exportClientesToCsv(clientes: Cliente[], ordenes: Orden[]) {
  const headers = [
    "ID",
    "Nombre",
    "Teléfono",
    "Dirección",
    "Email",
    "Notas",
    "Total Pedidos",
    "Registrado En",
  ];

  const rows = clientes.map((c) => {
    const count = ordenes.filter((o) => o.clienteId === c.id).length;
    return [
      c.id,
      c.nombre,
      c.telefono,
      c.direccion || "",
      c.email || "",
      c.notas || "",
      count,
      c.creadoEn,
    ]
      .map(escapeCsvCell)
      .join(";");
  });

  const csv = "\uFEFF" + [headers.join(";"), ...rows].join("\n");
  const today = new Date().toISOString().slice(0, 10);
  downloadFile(
    csv,
    `clientes-pasteleria-${today}.csv`,
    "text/csv;charset=utf-8"
  );
}
