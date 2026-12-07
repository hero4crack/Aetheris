/**
 * Visor de Demos Interactivas en Sandbox Seguro (Solo Lectura / Datos Simulados) — Aetheris Systems
 * Permite explorar la interfaz real de cada paquete sin exponer código fuente ni bases de datos privadas.
 */
const CONTABLE_TENANTS = {
  andina: {
    id: 'andina',
    name: 'Corporación Industrial Andina C.A.',
    rif: 'J-30491822-0',
    tipo: 'Sujeto Pasivo Especial SENIAT',
    retIva: '75%',
    periodo: '2026-12',
    ventasUsd: 48920,
    comprasUsd: 21450,
    retencionesIva: 18,
    empleados: 24,
    diario: [
      ['AS-0142', '07/12/2026', '1.1.02.01 Banco Nacional · Cobro Factura #00912', 'Bs. 224.420,00', 'Bs. 0,00', 'Cuadrado'],
      ['AS-0142', '07/12/2026', '4.1.01.01 Ventas Gravadas 16% · Cliente Beta', 'Bs. 0,00', 'Bs. 193.465,52', 'Cuadrado'],
      ['AS-0142', '07/12/2026', '2.1.02.01 Débito Fiscal IVA (16%)', 'Bs. 0,00', 'Bs. 30.954,48', 'Cuadrado'],
      ['AS-0141', '05/12/2026', '5.1.04.01 Gastos de Nómina Quincenal (LOTTT)', 'Bs. 147.018,00', 'Bs. 147.018,00', 'Cuadrado']
    ],
    seniat: [
      ['20261200000018', 'Retención IVA 75%', 'Inversiones Omega C.A.', 'Bs. 146.560,00', 'Bs. 17.587,20', 'Emitido PDF'],
      ['20261200000017', 'Retención ISLR (Dec. 1.808)', 'Servicios Logísticos Delta', 'Bs. 84.730,00', 'Bs. 1.694,60', 'Emitido PDF'],
      ['FAC-009214', 'Libro de Ventas (16%)', 'Distribuidora Norte C.A.', 'Bs. 193.465,52', 'Bs. 30.954,48', 'Forma 30 OK'],
      ['FAC-008810', 'Libro de Compras (+IGTF 3%)', 'Suministros Corporativos VE', 'Bs. 43.052,00', 'Bs. 6.888,32', 'Verificado']
    ],
    bancos: [
      ['07/12/2026', 'Banesco · Cta. Cte. #4412', 'Transferencia Cliente Beta #88412', '+Bs. 224.420,00', 'Conciliado'],
      ['05/12/2026', 'Mercantil · Cta. Cte. #1098', 'Lote Pago Nómina Quincenal', '-Bs. 147.018,00', 'Conciliado'],
      ['10/12/2026', 'Deber Formal SENIAT', 'Declaración Quincenal IVA + Retenciones', 'Vence en 3 días', 'Alerta Activa'],
      ['15/12/2026', 'Deber Formal BANAVIH', 'Aporte Mensual FAOV (3% Nómina)', 'Vence en 8 días', 'Programado']
    ]
  },
  mercantil: {
    id: 'mercantil',
    name: 'Distribuidora Mercantil Centro C.A.',
    rif: 'J-41209874-5',
    tipo: 'Contribuyente Ordinario',
    retIva: 'No Aplica',
    periodo: '2026-12',
    ventasUsd: 19640,
    comprasUsd: 11200,
    retencionesIva: 4,
    empleados: 9,
    diario: [
      ['AS-0089', '07/12/2026', '1.1.01.01 Caja Principal · Ventas Contado Día', 'Bs. 68.700,00', 'Bs. 0,00', 'Cuadrado'],
      ['AS-0089', '07/12/2026', '4.1.01.01 Ventas Mercancía Gravada 16%', 'Bs. 0,00', 'Bs. 59.224,14', 'Cuadrado'],
      ['AS-0089', '07/12/2026', '2.1.02.01 Débito Fiscal IVA (16%)', 'Bs. 0,00', 'Bs. 9.475,86', 'Cuadrado']
    ],
    seniat: [
      ['FAC-004112', 'Libro de Ventas (16%)', 'Comercial La Esperanza', 'Bs. 59.224,14', 'Bs. 9.475,86', 'Forma 30 OK'],
      ['FAC-003990', 'Libro de Compras (16%)', 'Importadora Central C.A.', 'Bs. 41.220,00', 'Bs. 6.595,20', 'Verificado'],
      ['20261200000004', 'Retención ISLR (2%)', 'Fletes Nacionales Express', 'Bs. 22.900,00', 'Bs. 458,00', 'Emitido PDF']
    ],
    bancos: [
      ['07/12/2026', 'Banco de Venezuela · #7721', 'Punto de Venta Consolidado', '+Bs. 68.700,00', 'Conciliado'],
      ['04/12/2026', 'Banesco · Cta. Cte. #2290', 'Pago Proveedor Importadora Central', '-Bs. 47.815,20', 'Conciliado'],
      ['15/12/2026', 'Deber Formal SENIAT', 'Declaración Mensual IVA (Forma 30)', 'Vence en 8 días', 'En Curso']
    ]
  }
};

const DEMO_CATALOG = {
  contable: {
    badge: 'DEMO INTERACTIVA · SYS-01',
    title: 'Suite Contable, Tributaria (SENIAT) & Nómina (LOTTT)',
    baseValue: 'Suite Contable & Fiscal Multi-Empresa',
    fullscreenUrl: 'demo-contable.html'
  },

  administrativo: {
    badge: 'DEMO SANDBOX · SYS-02',
    title: 'Sistema Administrativo, Presupuestario & Control de Inventario',
    baseValue: 'Sistema Administrativo & Inventario',
    company: 'Corporación Industrial Demo · 3 Almacenes Conectados',
    tabs: [
      {
        id: 'stock',
        label: 'Control de Stock',
        kpis: [
          { label: 'SKUs Activos', value: '1,480', trend: '3 Almacenes', accent: 'lime' },
          { label: 'Valor Inventario', value: '$194,500', trend: 'Tiempo real', accent: 'cyan' },
          { label: 'Alertas Stock Bajo', value: '7 Ítems', trend: 'Reponer', accent: 'white' },
          { label: 'Exactitud Conteo', value: '99.4%', trend: 'Auditado', accent: 'lime' }
        ],
        tableTitle: 'Existencias Multi-Almacén en Tiempo Real',
        columns: ['Código', 'Producto', 'Almacén Central', 'Sucursal Este', 'Estado'],
        rows: [
          ['INV-1042', 'Servidor Rack 2U Xeon', '14 uds', '3 uds', 'Óptimo'],
          ['INV-2088', 'Switch Gigabit 24 Puertos', '28 uds', '6 uds', 'Óptimo'],
          ['INV-3115', 'UPS Corporativo 3000VA', '4 uds', '1 ud', 'Stock Bajo'],
          ['INV-4090', 'Lector Código Barras Láser', '42 uds', '12 uds', 'Óptimo']
        ]
      },
      {
        id: 'presupuesto',
        label: 'Presupuesto & Pagos',
        kpis: [
          { label: 'Ejecución Anual', value: '68.4%', trend: 'En meta', accent: 'lime' },
          { label: 'Compromisos', value: '$32,100', trend: '14 órdenes', accent: 'cyan' },
          { label: 'Cuentas por Pagar', value: '$11,450', trend: 'Al día', accent: 'white' },
          { label: 'Cuentas por Cobrar', value: '$24,800', trend: '92% vigente', accent: 'lime' }
        ],
        tableTitle: 'Flujo de Compromiso, Causación y Pago',
        columns: ['Orden', 'Departamento', 'Partida', 'Monto', 'Fase'],
        rows: [
          ['OC-2026-091', 'Operaciones', 'Equipamiento IT', '$8,400.00', 'Causado'],
          ['OC-2026-092', 'Logística', 'Mantenimiento Flota', '$2,150.00', 'Pagado'],
          ['OC-2026-093', 'Compras', 'Reposición Stock', '$12,900.00', 'Comprometido']
        ]
      },
      {
        id: 'auditoria',
        label: 'Auditoría & Roles',
        kpis: [
          { label: 'Usuarios Activos', value: '18', trend: '5 Roles', accent: 'lime' },
          { label: 'Eventos Hoy', value: '312', trend: 'Inmutable', accent: 'cyan' },
          { label: 'Bloqueos Stock', value: '0 Descuadres', trend: 'ACID OK', accent: 'white' },
          { label: 'Respaldo Auto', value: '02:00 AM', trend: 'Encriptado', accent: 'lime' }
        ],
        tableTitle: 'Bitácora de Auditoría de Movimientos',
        columns: ['Hora', 'Usuario', 'Acción', 'Módulo', 'IP / Terminal'],
        rows: [
          ['18:42:10', 'c.mendoza (Supervisor)', 'Aprobó Orden OC-2026-092', 'Presupuesto', '190.73.xx.12'],
          ['18:35:04', 'r.diaz (Almacén)', 'Traslado #TR-441 (10 uds)', 'Inventario', '190.73.xx.45'],
          ['18:19:51', 'm.lopez (Caja)', 'Factura #F-004120 emitida', 'Facturación', '190.73.xx.08']
        ]
      }
    ]
  },

  comercial: {
    badge: 'DEMO SANDBOX · SYS-03',
    title: 'Plataforma Comercial, Catálogo Digital & Automatización de Pedidos',
    baseValue: 'Plataforma Comercial & Pedidos',
    company: 'Tienda & Distribuidora Demo · Sincronizado en la Nube',
    tabs: [
      {
        id: 'catalogo',
        label: 'Catálogo en Vivo',
        kpis: [
          { label: 'Productos Activos', value: '320', trend: 'Sincronizado', accent: 'lime' },
          { label: 'Pedidos Hoy', value: '38', trend: '+22% vs ayer', accent: 'cyan' },
          { label: 'Ticket Promedio', value: '$142.50', trend: 'B2B / B2C', accent: 'white' },
          { label: 'Conversión WA', value: '41.8%', trend: 'Directo', accent: 'lime' }
        ],
        tableTitle: 'Catálogo Dinámico & Disponibilidad Instantánea',
        columns: ['SKU', 'Producto', 'Categoría', 'Precio', 'Stock Web'],
        rows: [
          ['COM-01', 'Combo Mayorista Premium x12', 'Mayoristas', '$180.00', 'Disponible (45)'],
          ['COM-02', 'Kit Corporativo Ejecutivo', 'Empresas', '$95.00', 'Disponible (22)'],
          ['COM-03', 'Línea Comercial Estándar', 'Retail', '$34.00', 'Disponible (118)'],
          ['COM-04', 'Paquete Promocional VIP', 'Destacados', '$240.00', 'Últimos 6']
        ]
      },
      {
        id: 'despacho',
        label: 'Órdenes WhatsApp',
        kpis: [
          { label: 'Por Despachar', value: '9', trend: 'En cola', accent: 'lime' },
          { label: 'En Ruta', value: '14', trend: 'Tracking', accent: 'cyan' },
          { label: 'Entregados Hoy', value: '15', trend: 'Completado', accent: 'white' },
          { label: 'Tiempo Respuesta', value: '< 2 min', trend: 'Automatizado', accent: 'lime' }
        ],
        tableTitle: 'Cola de Pedidos Recibidos vía WhatsApp Estructurado',
        columns: ['Pedido', 'Cliente', 'Items', 'Total', 'Estado'],
        rows: [
          ['#ORD-8821', 'Comercial La Esperanza', '6 cajas', '$540.00', 'Listo p/ Despacho'],
          ['#ORD-8820', 'Valeria Suárez', '2 kits', '$190.00', 'En Ruta'],
          ['#ORD-8819', 'Inversiones Beta', '12 uds', '$408.00', 'Entregado']
        ]
      },
      {
        id: 'metricas',
        label: 'Métricas de Venta',
        kpis: [
          { label: 'Ventas del Mes', value: '$28,450', trend: '+18.5%', accent: 'lime' },
          { label: 'Clientes Nuevos', value: '64', trend: 'Registrados', accent: 'cyan' },
          { label: 'Recompra', value: '54%', trend: 'Fidelización', accent: 'white' },
          { label: 'Canal Top', value: 'Móvil 82%', trend: 'TikTok / IG', accent: 'lime' }
        ],
        tableTitle: 'Rendimiento por Categoría Comercial',
        columns: ['Categoría', 'Órdenes', 'Ingresos', 'Margen Est.', 'Tendencia'],
        rows: [
          ['Mayoristas B2B', '118', '$16,200.00', '34%', 'En alza'],
          ['Corporativo', '64', '$7,850.00', '41%', 'Estable'],
          ['Retail Directo', '142', '$4,400.00', '29%', 'En alza']
        ]
      }
    ]
  }
};

function fmtBs(amount) {
  return `Bs. ${Number(amount).toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export class AetherisDemoViewer {
  constructor(onSelectPackage) {
    this.onSelectPackage = onSelectPackage;
    this.modal = document.getElementById('demo-modal');
    this.fullscreenOverlay = document.getElementById('fullscreen-demo-overlay');
    this.fullscreenFrame = document.getElementById('fullscreen-demo-frame');
    this.closeBtn = document.getElementById('demo-close');
    this.dismissBtn = document.getElementById('demo-dismiss');
    this.selectBtn = document.getElementById('demo-select-package');

    this.badgeEl = document.getElementById('demo-badge');
    this.titleEl = document.getElementById('demo-title');
    this.companyEl = document.getElementById('demo-company');
    this.toolbarEl = document.getElementById('demo-toolbar');
    this.interactiveBoxEl = document.getElementById('demo-interactive-box');
    this.tabsEl = document.getElementById('demo-tabs');
    this.kpisEl = document.getElementById('demo-kpis');
    this.tableTitleEl = document.getElementById('demo-table-title');
    this.theadEl = document.getElementById('demo-thead');
    this.tbodyEl = document.getElementById('demo-tbody');

    this.activeSystem = null;
    this.contableState = {
      tenantId: 'andina',
      tasaBcv: 45.8,
      activeTabId: 'dashboard',
      customDiarioEntries: {
        andina: [],
        mercantil: []
      }
    };

    this.bindEvents();
  }

  bindEvents() {
    document.querySelectorAll('.js-open-demo').forEach((btn) => {
      btn.addEventListener('click', () => {
        const systemKey = btn.dataset.system;
        if (systemKey) this.open(systemKey);
      });
    });

    this.closeBtn?.addEventListener('click', () => this.close());
    this.dismissBtn?.addEventListener('click', () => this.close());
    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.fullscreenOverlay && !this.fullscreenOverlay.hasAttribute('hidden')) {
        this.closeFullscreen();
        return;
      }
      if (e.key === 'Escape' && this.modal && !this.modal.hasAttribute('hidden')) {
        this.close();
      }
    });

    window.addEventListener('message', (e) => {
      if (!e.data || typeof e.data !== 'object') return;
      if (e.data.type === 'aetheris:close-fullscreen-demo') {
        this.closeFullscreen();
      } else if (e.data.type === 'aetheris:select-package' && e.data.baseValue) {
        this.closeFullscreen();
        if (typeof this.onSelectPackage === 'function') {
          this.onSelectPackage(e.data.baseValue);
        }
      }
    });

    this.selectBtn?.addEventListener('click', () => {
      if (this.activeSystem && typeof this.onSelectPackage === 'function') {
        const baseVal = this.activeSystem.baseValue;
        this.close();
        this.onSelectPackage(baseVal);
      }
    });
  }

  open(systemKey) {
    const sys = DEMO_CATALOG[systemKey];
    if (!sys) return;

    this.activeSystem = sys;

    if (sys.fullscreenUrl && this.fullscreenOverlay && this.fullscreenFrame) {
      this.fullscreenFrame.src = sys.fullscreenUrl;
      this.fullscreenOverlay.removeAttribute('hidden');
      return;
    }

    if (!this.modal) return;
    if (this.badgeEl) this.badgeEl.textContent = sys.badge;
    if (this.titleEl) this.titleEl.textContent = sys.title;

    if (this.toolbarEl) {
      this.toolbarEl.hidden = true;
      this.toolbarEl.innerHTML = '';
    }
    if (this.interactiveBoxEl) {
      this.interactiveBoxEl.hidden = true;
      this.interactiveBoxEl.innerHTML = '';
    }
    if (this.companyEl) this.companyEl.textContent = sys.company || '';
    this.renderTabs(sys.tabs);
    this.renderTabContent(sys.tabs[0]);
    this.modal.removeAttribute('hidden');
  }

  closeFullscreen() {
    if (!this.fullscreenOverlay) return;
    this.fullscreenOverlay.setAttribute('hidden', '');
    if (this.fullscreenFrame) this.fullscreenFrame.src = 'about:blank';
  }

  close() {
    if (!this.modal) return;
    this.modal.setAttribute('hidden', '');
  }

  renderContableToolbar() {
    if (!this.toolbarEl) return;
    const t = CONTABLE_TENANTS[this.contableState.tenantId];
    this.toolbarEl.hidden = false;
    this.toolbarEl.innerHTML = `
      <div class="demo-toolbar-group">
        <label for="demo-tenant-switcher">Empresa Activa (Multi-Tenant):</label>
        <select id="demo-tenant-switcher" class="demo-tenant-select">
          <option value="andina" ${t.id === 'andina' ? 'selected' : ''}>Corporación Industrial Andina C.A. (Especial)</option>
          <option value="mercantil" ${t.id === 'mercantil' ? 'selected' : ''}>Distribuidora Mercantil Centro C.A. (Ordinario)</option>
        </select>
      </div>
      <div class="demo-toolbar-group">
        <label for="demo-bcv-input">Tasa Dólar BCV (Bs.):</label>
        <input type="number" id="demo-bcv-input" class="demo-bcv-input" step="0.10" min="1" value="${this.contableState.tasaBcv.toFixed(2)}" />
        <span class="demo-bcv-hint">Recalcula Cestaticket ($40) en vivo</span>
      </div>
    `;

    const tenantSel = this.toolbarEl.querySelector('#demo-tenant-switcher');
    const bcvInput = this.toolbarEl.querySelector('#demo-bcv-input');

    tenantSel?.addEventListener('change', () => {
      this.contableState.tenantId = tenantSel.value;
      this.renderContableApp();
    });

    bcvInput?.addEventListener('input', () => {
      const val = parseFloat(bcvInput.value);
      if (val > 0) {
        this.contableState.tasaBcv = val;
        this.renderContableApp();
      }
    });
  }

  buildContableTabs() {
    const t = CONTABLE_TENANTS[this.contableState.tenantId];
    const bcv = this.contableState.tasaBcv;
    const cestaticketBs = 40 * bcv;
    const debitoIva = t.ventasUsd * 0.16 * bcv;
    const creditoIva = t.comprasUsd * 0.16 * bcv;
    const cuotaIva = Math.max(0, debitoIva - creditoIva);
    const customRows = this.contableState.customDiarioEntries[t.id] || [];
    const diarioRows = [...customRows, ...t.diario];

    return [
      {
        id: 'dashboard',
        label: 'Dashboard Fiscal',
        kpis: [
          { label: 'Ventas del Período', value: `$${t.ventasUsd.toLocaleString('en-US')}`, trend: fmtBs(t.ventasUsd * bcv), accent: 'lime' },
          { label: 'Cuota IVA (Forma 30)', value: fmtBs(cuotaIva), trend: 'Art. 72 SENIAT', accent: 'cyan' },
          { label: 'Retenciones Emitidas', value: `${t.retencionesIva} Comp.`, trend: `Ret. IVA ${t.retIva}`, accent: 'white' },
          { label: 'Cestaticket ($40 × BCV)', value: fmtBs(cestaticketBs), trend: `${t.empleados} trabajadores`, accent: 'lime' }
        ],
        tableTitle: `Resumen Operativo · ${t.name} (${t.rif})`,
        columns: ['Módulo', 'Estado Fiscal', 'Normativa / Referencia', 'Indicador', 'Condición'],
        rows: [
          ['Plan de Cuentas (4 Niveles)', '220 Cuentas Activas', 'Clonación Multi-Tenant', '100% Parametrizado', 'Operativo'],
          ['Libros Legales IVA', 'Compras & Ventas', 'Art. 75–77 Regl. IVA', fmtBs(cuotaIva), 'Cuadrado'],
          ['Nómina & Prestaciones', `${t.empleados} Empleados`, 'Art. 142 LOTTT + BCV', fmtBs(cestaticketBs), 'Al Día'],
          ['19 Reportes Oficiales', 'PDF Foliado & Excel', 'Registro Mercantil / SENIAT', 'Listos 1 Clic', 'Disponible']
        ]
      },
      {
        id: 'diario',
        label: 'Libro Diario (Partida Doble)',
        interactiveEntry: true,
        kpis: [
          { label: 'Asientos Período', value: `${42 + Math.floor(customRows.length / 2)}`, trend: 'Partida Doble', accent: 'lime' },
          { label: 'Validación ACID', value: 'Debe = Haber', trend: '0 Descuadres', accent: 'cyan' },
          { label: 'Plan de Cuentas', value: '220 Cuentas', trend: '4 Niveles', accent: 'white' },
          { label: 'Impresión Legal', value: 'Folio Sellado', trend: 'Doble Subrayado', accent: 'lime' }
        ],
        tableTitle: 'Libro Diario Legal — Prueba registrar un asiento simulado arriba',
        columns: ['Asiento', 'Fecha', 'Cuenta & Concepto', 'Debe', 'Haber', 'Cuadre'],
        rows: diarioRows
      },
      {
        id: 'tributario',
        label: 'Tributario SENIAT',
        kpis: [
          { label: 'Débito Fiscal (16%)', value: fmtBs(debitoIva), trend: 'Libro Ventas', accent: 'lime' },
          { label: 'Crédito Fiscal (16%)', value: fmtBs(creditoIva), trend: 'Libro Compras', accent: 'cyan' },
          { label: 'Retención IVA', value: t.retIva, trend: 'SNAT/2015/0049', accent: 'white' },
          { label: 'Retención ISLR', value: 'Dec. 1.808', trend: 'Sustraendo Auto', accent: 'lime' }
        ],
        tableTitle: 'Comprobantes de Retención & Libros Auxiliares SENIAT',
        columns: ['N° Comprobante / Doc.', 'Tipo Operación', 'Sujeto / Proveedor', 'Base Imponible', 'IVA / Retenido', 'Estado'],
        rows: t.seniat
      },
      {
        id: 'nomina',
        label: 'Nómina LOTTT',
        kpis: [
          { label: 'Trabajadores Activos', value: String(t.empleados), trend: 'Ficha LOTTT', accent: 'lime' },
          { label: 'Cestaticket ($40 × BCV)', value: fmtBs(cestaticketBs), trend: `Tasa Bs. ${bcv.toFixed(2)}`, accent: 'cyan' },
          { label: 'Deducciones Ley', value: 'IVSS · FAOV', trend: '4 o 5 Lunes Auto', accent: 'white' },
          { label: 'Recibos de Pago', value: 'PDF Masivo', trend: 'Monto en Letras', accent: 'lime' }
        ],
        tableTitle: 'Cálculo de Nómina Quincenal, Prestaciones Art. 142 y Cestaticket',
        columns: ['Trabajador', 'Cargo', 'Salario Quincenal', 'Cestaticket BCV', 'Deducciones', 'Neto a Pagar'],
        rows: [
          ['Ana Sofía Paredes', 'Contadora Senior', fmtBs(260 * bcv), fmtBs(cestaticketBs), fmtBs(18.5 * bcv), fmtBs((260 + 40 - 18.5) * bcv)],
          ['Luis Eduardo Rojas', 'Analista Tributario', fmtBs(190 * bcv), fmtBs(cestaticketBs), fmtBs(13.2 * bcv), fmtBs((190 + 40 - 13.2) * bcv)],
          ['Mariana Gil', 'Coordinadora Admin.', fmtBs(220 * bcv), fmtBs(cestaticketBs), fmtBs(15.4 * bcv), fmtBs((220 + 40 - 15.4) * bcv)]
        ]
      },
      {
        id: 'bancos',
        label: 'Bancos & Deberes',
        kpis: [
          { label: 'Cuentas Bancarias', value: '3 Activas', trend: 'Conciliación', accent: 'lime' },
          { label: 'Alertas SENIAT', value: 'Activas', trend: 'Calendario Fiscal', accent: 'cyan' },
          { label: 'Auditoría Usuarios', value: '100% Trazable', trend: 'Roles & Permisos', accent: 'white' },
          { label: 'Respaldo SQL', value: '1 Clic', trend: 'Protegido', accent: 'lime' }
        ],
        tableTitle: 'Conciliación Bancaria & Calendario de Deberes Formales',
        columns: ['Fecha', 'Banco / Ente', 'Movimiento u Obligación', 'Monto / Plazo', 'Estado'],
        rows: t.bancos
      }
    ];
  }

  renderContableApp() {
    const t = CONTABLE_TENANTS[this.contableState.tenantId];
    if (this.companyEl) {
      this.companyEl.textContent = `${t.name} · RIF ${t.rif} · ${t.tipo} · Período ${t.periodo}`;
    }

    const tabs = this.buildContableTabs();
    const activeTab = tabs.find((x) => x.id === this.contableState.activeTabId) || tabs[0];

    if (this.tabsEl) {
      this.tabsEl.innerHTML = '';
      tabs.forEach((tab) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `demo-tab${tab.id === activeTab.id ? ' is-active' : ''}`;
        btn.textContent = tab.label;
        btn.addEventListener('click', () => {
          this.contableState.activeTabId = tab.id;
          this.renderContableApp();
        });
        this.tabsEl.appendChild(btn);
      });
    }

    this.renderTabContent(activeTab);

    if (this.interactiveBoxEl) {
      if (activeTab.interactiveEntry) {
        this.interactiveBoxEl.hidden = false;
        this.interactiveBoxEl.innerHTML = `
          <form class="demo-entry-form" id="demo-entry-form">
            <span class="demo-entry-label">Probar Partida Doble en vivo (con IVA 16% automático):</span>
            <div class="demo-entry-fields">
              <input type="text" id="demo-entry-desc" placeholder="Concepto (ej. Venta de servicios consultoría)" required />
              <input type="number" id="demo-entry-usd" placeholder="Monto USD (ej. 500)" min="1" step="0.01" required />
              <button type="submit" class="btn btn-lime btn-sm">+ Contabilizar Asiento</button>
            </div>
          </form>
        `;
        const entryForm = this.interactiveBoxEl.querySelector('#demo-entry-form');
        entryForm?.addEventListener('submit', (e) => {
          e.preventDefault();
          const desc = entryForm.querySelector('#demo-entry-desc')?.value.trim();
          const usd = parseFloat(entryForm.querySelector('#demo-entry-usd')?.value || '0');
          if (!desc || !(usd > 0)) return;

          const bcv = this.contableState.tasaBcv;
          const baseBs = usd * bcv;
          const ivaBs = baseBs * 0.16;
          const totalBs = baseBs + ivaBs;
          const num = `AS-0${143 + Math.floor((this.contableState.customDiarioEntries[t.id]?.length || 0) / 3)}`;
          const today = new Date().toLocaleDateString('es-VE');

          this.contableState.customDiarioEntries[t.id].unshift(
            [num, today, `1.1.02.01 Banco Nacional · ${desc}`, fmtBs(totalBs), 'Bs. 0,00', 'Cuadrado'],
            [num, today, `4.1.01.01 Ingresos Gravados · ${desc}`, 'Bs. 0,00', fmtBs(baseBs), 'Cuadrado'],
            [num, today, '2.1.02.01 Débito Fiscal IVA (16%)', 'Bs. 0,00', fmtBs(ivaBs), 'Cuadrado']
          );
          this.renderContableApp();
        });
      } else {
        this.interactiveBoxEl.hidden = true;
        this.interactiveBoxEl.innerHTML = '';
      }
    }
  }

  renderTabs(tabs) {
    if (!this.tabsEl) return;
    this.tabsEl.innerHTML = '';

    tabs.forEach((tab, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `demo-tab${idx === 0 ? ' is-active' : ''}`;
      btn.textContent = tab.label;
      btn.addEventListener('click', () => {
        this.tabsEl.querySelectorAll('.demo-tab').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this.renderTabContent(tab);
      });
      this.tabsEl.appendChild(btn);
    });
  }

  renderTabContent(tab) {
    if (!tab) return;

    if (this.kpisEl) {
      this.kpisEl.innerHTML = '';
      tab.kpis.forEach((kpi) => {
        const card = document.createElement('div');
        card.className = 'demo-kpi-card';
        card.innerHTML = `
          <span class="demo-kpi-label">${kpi.label}</span>
          <strong class="demo-kpi-value is-${kpi.accent}">${kpi.value}</strong>
          <span class="demo-kpi-trend">${kpi.trend}</span>
        `;
        this.kpisEl.appendChild(card);
      });
    }

    if (this.tableTitleEl) {
      this.tableTitleEl.textContent = tab.tableTitle;
    }

    if (this.theadEl) {
      this.theadEl.innerHTML = `<tr>${tab.columns.map((c) => `<th>${c}</th>`).join('')}</tr>`;
    }

    if (this.tbodyEl) {
      this.tbodyEl.innerHTML = tab.rows
        .map(
          (row) =>
            `<tr>${row
              .map((cell, idx) =>
                idx === row.length - 1
                  ? `<td><span class="demo-status-pill">${cell}</span></td>`
                  : `<td>${cell}</td>`
              )
              .join('')}</tr>`
        )
        .join('');
    }
  }
}
