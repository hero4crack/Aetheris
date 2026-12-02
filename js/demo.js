/**
 * Visor de Demos Interactivas en Sandbox Seguro (Solo Lectura / Datos Simulados) — Aetheris Systems
 * Permite explorar la interfaz real de cada paquete sin exponer código fuente ni bases de datos privadas.
 */
const DEMO_CATALOG = {
  contable: {
    badge: 'DEMO SANDBOX · SYS-01',
    title: 'Suite Contable & Fiscal Multi-Empresa',
    baseValue: 'Suite Contable & Fiscal Multi-Empresa',
    company: 'Grupo Empresarial Demo S.A. · RIF J-30491822-0',
    tabs: [
      {
        id: 'resumen',
        label: 'Resumen Fiscal',
        kpis: [
          { label: 'Facturación Mes', value: '$48,920.00', trend: '+14.2%', accent: 'lime' },
          { label: 'IVA Débito / Crédito', value: '$7,827.20', trend: 'Declarable', accent: 'cyan' },
          { label: 'Retenciones ISLR', value: '$1,450.00', trend: '18 comprob.', accent: 'white' },
          { label: 'Empresas Activas', value: '12', trend: 'Multi-Tenant', accent: 'lime' }
        ],
        tableTitle: 'Últimos Comprobantes & Asientos Contables',
        columns: ['Fecha', 'Comprobante', 'Concepto / Empresa', 'Monto', 'Estado'],
        rows: [
          ['02/12/2026', 'RET-00419', 'Retención IVA 75% · Distribuidora Norte', '$1,240.00', 'Emitido PDF'],
          ['02/12/2026', 'LIB-08812', 'Asiento Venta Diaria · Sucursal Centro', '$4,890.50', 'Cuadrado'],
          ['01/12/2026', 'NOM-00104', 'Nómina Quincenal · 24 Empleados', '$6,420.00', 'Aprobado'],
          ['30/11/2026', 'BAN-00931', 'Conciliación Banco Nacional #4412', '$18,300.00', 'Conciliado']
        ]
      },
      {
        id: 'libros',
        label: 'Libros IVA / ISLR',
        kpis: [
          { label: 'Libro de Ventas', value: '142 Reg.', trend: 'Listo Seniat', accent: 'lime' },
          { label: 'Libro de Compras', value: '89 Reg.', trend: 'Verificado', accent: 'cyan' },
          { label: 'Base Imponible 16%', value: '$41,200.00', trend: 'Exacto', accent: 'white' },
          { label: 'Exportación TXT/PDF', value: '1 Clic', trend: 'Automático', accent: 'lime' }
        ],
        tableTitle: 'Vista Previa · Libro Legal de Compras',
        columns: ['Factura', 'Proveedor', 'Base Imponible', 'IVA 16%', 'Retenido'],
        rows: [
          ['FAC-009214', 'Inversiones Omega C.A.', '$3,200.00', '$512.00', '$384.00'],
          ['FAC-008810', 'Servicios Logísticos Delta', '$1,850.00', '$296.00', '$222.00'],
          ['FAC-007122', 'Suministros Corporativos VE', '$940.00', '$150.40', '$112.80']
        ]
      },
      {
        id: 'nomina',
        label: 'Nómina & Recibos',
        kpis: [
          { label: 'Colaboradores', value: '24', trend: 'Activos', accent: 'lime' },
          { label: 'Total Quincena', value: '$6,420.00', trend: 'Calculado', accent: 'cyan' },
          { label: 'Recibos PDF', value: '24 / 24', trend: 'Enviados', accent: 'white' },
          { label: 'Deducciones Ley', value: '100%', trend: 'IVSS / FAOV', accent: 'lime' }
        ],
        tableTitle: 'Nómina Quincenal · Personal Administrativo',
        columns: ['Empleado', 'Cargo', 'Asignaciones', 'Deducciones', 'Neto a Pagar'],
        rows: [
          ['Ana Sofía Paredes', 'Contadora Senior', '$520.00', '$38.40', '$481.60'],
          ['Luis Eduardo Rojas', 'Analista Fiscal', '$380.00', '$27.10', '$352.90'],
          ['Mariana Gil', 'Coordinadora RRHH', '$450.00', '$32.50', '$417.50']
        ]
      }
    ]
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

export class AetherisDemoViewer {
  constructor(onSelectPackage) {
    this.onSelectPackage = onSelectPackage;
    this.modal = document.getElementById('demo-modal');
    this.closeBtn = document.getElementById('demo-close');
    this.dismissBtn = document.getElementById('demo-dismiss');
    this.selectBtn = document.getElementById('demo-select-package');

    this.badgeEl = document.getElementById('demo-badge');
    this.titleEl = document.getElementById('demo-title');
    this.companyEl = document.getElementById('demo-company');
    this.tabsEl = document.getElementById('demo-tabs');
    this.kpisEl = document.getElementById('demo-kpis');
    this.tableTitleEl = document.getElementById('demo-table-title');
    this.theadEl = document.getElementById('demo-thead');
    this.tbodyEl = document.getElementById('demo-tbody');

    this.activeSystem = null;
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
      if (e.key === 'Escape' && this.modal && !this.modal.hasAttribute('hidden')) {
        this.close();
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
    if (!sys || !this.modal) return;

    this.activeSystem = sys;
    if (this.badgeEl) this.badgeEl.textContent = sys.badge;
    if (this.titleEl) this.titleEl.textContent = sys.title;
    if (this.companyEl) this.companyEl.textContent = sys.company;

    this.renderTabs(sys.tabs);
    this.renderTabContent(sys.tabs[0]);
    this.modal.removeAttribute('hidden');
  }

  close() {
    if (!this.modal) return;
    this.modal.setAttribute('hidden', '');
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
