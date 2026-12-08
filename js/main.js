import { AetherisScene3D } from './scene3d.js';
import { ProjectConfigurator, buildDirectWhatsAppUrl } from './configurator.js';
import { AetherisAuthManager } from './auth.js';
import { AetherisDemoViewer } from './demo.js';
import { AetherisClientPortal } from './portal.js';
import { AetherisAdminPanel } from './admin.js';

/**
 * Especificaciones técnicas detalladas para los modales de Soluciones Base.
 */
const SYSTEM_SPECS = {
  contable: {
    tag: 'SISTEMA PROBADO · SYS-01 · SENIAT & LOTTT',
    title: 'Suite Contable & Fiscal Multi-Empresa (SENIAT · LOTTT)',
    baseValue: 'Suite Contable & Fiscal Multi-Empresa',
    desc: 'Sistema web integral de Contabilidad General, Tributación (SENIAT) y Nómina (LOTTT) bajo arquitectura Multi-Tenant con sincronización automática de la tasa oficial Dólar BCV y 19 reportes legales imprimibles.',
    modules: [
      'Multi-Empresa con Tenant Switcher y clonación automática de Plan de Cuentas (220 cuentas)',
      'Partida doble estricta: Libro Diario, Mayor Analítico, Comprobación 8 col., Resultados y Balance General',
      'Módulo Tributario SENIAT: Libros Compras/Ventas (16%, 8%, 31%, IGTF 3%), Forma 30 y Retenciones IVA/ISLR',
      'Módulo Laboral LOTTT: Nómina (IVSS, RPE, FAOV, INCES), Prestaciones Art. 142 y Cestaticket ($40 × BCV)',
      'Conciliación Bancaria, Calendario de Deberes Formales, Auditoría y Respaldos SQL'
    ],
    specs: [
      'Arquitectura: Multi-Tenant con aislamiento estricto por empresa_id',
      'Integridad: Transacciones ACID con cuadre obligatorio Debe === Haber',
      'Seguridad: Roles granulares (Admin, Contador, Asistente), CSRF y cifrado de credenciales',
      'Despliegue: Servidor local (On-Premise) o Nube privada con 19 reportes PDF/Excel'
    ]
  },
  administrativo: {
    tag: 'ALTO CONTROL · SYS-02',
    title: 'Sistema Administrativo, Presupuestario & Control de Inventario',
    baseValue: 'Sistema Administrativo & Inventario',
    desc: 'Infraestructura operativa y financiera en tiempo real para comercios, distribuidoras e instituciones con control estricto de presupuesto y stock.',
    modules: [
      'Flujo completo de compromisos, causación y órdenes de pago',
      'Control de inventario multi-almacén y transferencias',
      'Facturación, notas de crédito y cuentas por cobrar/pagar',
      'Roles y permisos granulares por departamento',
      'Bitácora inmutable de auditoría de movimientos'
    ],
    specs: [
      'Arquitectura: Modular orientada a trazabilidad financiera',
      'Integridad: Bloqueos transaccionales para evitar descuadres de stock',
      'Reportes: Exportación ejecutiva en PDF y Excel estructurado',
      'Despliegue: Alta disponibilidad en nube o red corporativa'
    ]
  },
  comercial: {
    tag: 'VENTAS & OPERACIÓN · SYS-03',
    title: 'Plataforma Comercial, Catálogo Digital & Automatización de Pedidos',
    baseValue: 'Plataforma Comercial & Pedidos',
    desc: 'Ecosistema web conectado a base de datos en la nube para automatizar la captura de órdenes B2B/B2C y centralizar el despacho.',
    modules: [
      'Catálogo dinámico autoadministrable con variantes y precios',
      'Carrito inteligente y cálculo automático de totales e impuestos',
      'Envío estructurado de pedidos directo a WhatsApp',
      'Panel administrativo de despacho, clientes y métricas de venta'
    ],
    specs: [
      'Arquitectura: Frontend ultrarrápido optimizado para tráfico móvil',
      'Sincronización: Actualización instantánea de disponibilidad y precios',
      'Automatización: Generación de órdenes listas para cierre comercial',
      'Despliegue: CDN global + base de datos en la nube'
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // 0. Replicar Footer corporativo en todas las secciones públicas para tener Header y Footer siempre presentes
  const baseFooter = document.querySelector('#contacto .site-footer');
  if (baseFooter) {
    ['inicio', 'soluciones', 'configurador', 'ingenieria', 'nosotros'].forEach((secId) => {
      const sec = document.getElementById(secId);
      if (sec && !sec.querySelector('.site-footer')) {
        sec.appendChild(baseFooter.cloneNode(true));
      }
    });
  }

  // 1. Inicializar Motor 3D de Viaje Espacial y Autenticación
  const scene3D = new AetherisScene3D('bg-canvas');
  const authManager = new AetherisAuthManager();

  // 2. Inicializar Configurador de Proyectos (exige sesión al finalizar pedido)
  const configurator = new ProjectConfigurator('project-configurator', authManager);

  // 2b. Inicializar Visor de Demos Interactivas (Sandbox Seguro)
  const demoViewer = new AetherisDemoViewer((baseValue) => {
    configurator.selectBaseSolution(baseValue);
    travelToStation('configurador');
  });

  // 2c. Inicializar Portal de Avances del Cliente y Panel Admin
  let portalViewer = null;
  let adminPanel = null;

  // 3. Configurar enlaces directos a WhatsApp Ejecutivo
  const directWaUrl = buildDirectWhatsAppUrl();
  document.querySelectorAll('.js-whatsapp-direct').forEach((link) => {
    link.setAttribute('href', directWaUrl);
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });

  // 4. Sistema de Navegación Espacial 3D (estaciones más lejanas para mayor sensación de viaje "fummm")
  const STATION_COORDS = {
    inicio: { x: 0, y: 0, z: 0, rotX: 0, rotY: 0 },
    soluciones: { x: -1750, y: -1020, z: -2300, rotX: 16, rotY: -28 },   // Lejos diagonal sup. izq.
    configurador: { x: 1850, y: 1120, z: -4100, rotX: -18, rotY: 28 },   // Lejos diagonal inf. der.
    ingenieria: { x: 1650, y: -1150, z: -5800, rotX: 20, rotY: 24 },    // Lejos diagonal sup. der.
    nosotros: { x: -1450, y: -650, z: -6800, rotX: 14, rotY: -20 },     // Estación Acerca de Nosotros
    contacto: { x: -1620, y: 980, z: -7800, rotX: -16, rotY: -24 },      // Lejos diagonal inf. izq.
    admin: { x: 0, y: -1650, z: -8900, rotX: 22, rotY: 0 },               // Estación elevada Admin
    portal: { x: -1350, y: 1550, z: -8900, rotX: -20, rotY: -18 }         // Estación profunda Avances
  };

  const stationIds = Object.keys(STATION_COORDS);
  const sections = stationIds.map((id) => document.getElementById(id)).filter(Boolean);
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const hudDots = Array.from(document.querySelectorAll('.hud-dot'));
  const hudLabel = document.getElementById('hud-label');
  const navbar = document.getElementById('navbar');

  let currentStation = 'inicio';

  /**
   * Posiciona todas las estaciones en el espacio 3D relativo a la cámara actual.
   * Las demás secciones quedan visibles a lo lejos arriba, abajo y en diagonales.
   */
  const renderSpatialLayout = (activeId) => {
    const cam = STATION_COORDS[activeId];
    if (!cam) return;

    const isMobile = window.innerWidth <= 768;
    const xMult = isMobile ? 0.22 : 0.55;
    const yMult = isMobile ? 0.36 : 0.55;
    const zMult = isMobile ? 0.42 : 0.52;

    sections.forEach((sec) => {
      const id = sec.id;
      const pos = STATION_COORDS[id];
      const relX = pos.x - cam.x;
      const relY = pos.y - cam.y;
      const relZ = pos.z - cam.z;
      const relRotX = (pos.rotX - cam.rotX) * (isMobile ? 0.65 : 1);
      const relRotY = (pos.rotY - cam.rotY) * (isMobile ? 0.65 : 1);

      if (id === activeId) {
        sec.classList.add('is-active');
        sec.scrollTop = 0;
        sec.style.transform = 'translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)';
        sec.style.opacity = '1';
        sec.style.filter = isMobile ? 'none' : 'blur(0px)';
        sec.style.zIndex = '5';
      } else {
        sec.classList.remove('is-active');
        sec.style.zIndex = relZ < 0 ? '2' : '1';

        if (relZ > 150) {
          // Estación que ya quedó detrás de la cámara
          const behindX = relX * (isMobile ? 0.32 : 0.85);
          const behindY = relY * (isMobile ? 0.45 : 0.85);
          const behindZ = isMobile ? 620 : 950;
          sec.style.transform = `translate3d(${behindX}px, ${behindY}px, ${behindZ}px) rotateX(${relRotX}deg) rotateY(${relRotY}deg) scale(1.22)`;
          sec.style.opacity = '0';
          sec.style.filter = isMobile ? 'none' : 'blur(12px)';
        } else {
          // Estación visible flotando más lejos en el espacio 3D
          const distFactor = Math.min(1, Math.abs(relZ) / 6200);
          const scale = Math.max(0.22, (isMobile ? 0.48 : 0.56) - distFactor * 0.26);
          const opacity = Math.max(0.05, (isMobile ? 0.2 : 0.28) - distFactor * 0.16);
          const blurPx = (isMobile ? 1.5 + distFactor * 1.8 : 2.4 + distFactor * 4.2).toFixed(1);

          sec.style.transform = `translate3d(${relX * xMult}px, ${relY * yMult}px, ${relZ * zMult}px) rotateX(${relRotX}deg) rotateY(${relRotY}deg) scale(${scale.toFixed(2)})`;
          sec.style.opacity = opacity.toFixed(2);
          sec.style.filter = `blur(${blurPx}px)`;
        }
      }
    });
  };

  const travelToStation = (targetId) => {
    if (!STATION_COORDS[targetId] || targetId === currentStation) return;

    currentStation = targetId;
    scene3D?.setState(targetId);
    renderSpatialLayout(targetId);

    const activeSec = document.getElementById(targetId);
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === targetId);
    });
    hudDots.forEach((dot) => {
      dot.classList.toggle('is-active', dot.dataset.target === targetId);
    });
    if (hudLabel && activeSec?.dataset.stationLabel) {
      hudLabel.textContent = activeSec.dataset.stationLabel;
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', targetId !== 'inicio');
    }
  };

  // Inicializar posiciones 3D al cargar la página y conectar Portal y Admin espaciales
  renderSpatialLayout('inicio');
  portalViewer = new AetherisClientPortal(authManager, () => travelToStation('portal'));
  adminPanel = new AetherisAdminPanel(authManager, () => travelToStation('admin'));

  document.addEventListener('aetheris:admin-exit', () => {
    if (currentStation === 'admin') {
      travelToStation('inicio');
    }
  });

  document.addEventListener('aetheris:portal-exit', () => {
    if (currentStation === 'portal') {
      travelToStation('inicio');
    }
  });

  // Solo viajar al hacer clic en botones o enlaces del menú (sin rueda del ratón)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetId = href.slice(1);
      if (STATION_COORDS[targetId]) {
        e.preventDefault();
        travelToStation(targetId);
      }
    });
  });

  hudDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetId = dot.dataset.target;
      if (targetId) travelToStation(targetId);
    });
  });

  window.addEventListener(
    'resize',
    () => {
      renderSpatialLayout(currentStation);
    },
    { passive: true }
  );

  // Gestos táctiles horizontales (swipe) para viajar entre estaciones en teléfono
  const spatialStage = document.getElementById('spatial-stage');
  if (spatialStage) {
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swipeActive = false;

    spatialStage.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        const tag = e.target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        swipeStartX = e.touches[0].clientX;
        swipeStartY = e.touches[0].clientY;
        swipeActive = true;
      },
      { passive: true }
    );

    spatialStage.addEventListener(
      'touchend',
      (e) => {
        if (!swipeActive || !e.changedTouches || e.changedTouches.length === 0) return;
        swipeActive = false;
        const specModal = document.getElementById('spec-modal');
        if (specModal && !specModal.hasAttribute('hidden')) return;

        const dx = e.changedTouches[0].clientX - swipeStartX;
        const dy = e.changedTouches[0].clientY - swipeStartY;

        if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.55) {
          const publicStations = stationIds.filter((id) => {
            const el = document.getElementById(id);
            return el && !el.hasAttribute('hidden');
          });
          const idx = publicStations.indexOf(currentStation);
          if (dx < 0 && idx >= 0 && idx < publicStations.length - 1) {
            travelToStation(publicStations[idx + 1]);
          } else if (dx > 0 && idx > 0) {
            travelToStation(publicStations[idx - 1]);
          }
        }
      },
      { passive: true }
    );
  }

  // Menú móvil
  const navToggle = document.getElementById('nav-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener('click', () => {
      const isHidden = mobileDrawer.hasAttribute('hidden');
      if (isHidden) {
        mobileDrawer.removeAttribute('hidden');
        navToggle.setAttribute('aria-expanded', 'true');
      } else {
        mobileDrawer.setAttribute('hidden', '');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.setAttribute('hidden', '');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 5. Botones "Usar esta Base" desde tarjetas de Soluciones Base
  document.querySelectorAll('.js-use-base').forEach((btn) => {
    btn.addEventListener('click', () => {
      const baseValue = btn.dataset.baseValue;
      if (baseValue) {
        configurator.selectBaseSolution(baseValue);
        travelToStation('configurador');
      }
    });
  });

  // 6. Modal de Especificaciones Técnicas
  const modal = document.getElementById('spec-modal');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalModules = document.getElementById('modal-modules');
  const modalSpecs = document.getElementById('modal-specs');
  const modalClose = document.getElementById('modal-close');
  const modalDismiss = document.getElementById('modal-dismiss');
  const modalSelectBase = document.getElementById('modal-select-base');

  let activeBaseValue = null;

  const openModal = (systemKey) => {
    const data = SYSTEM_SPECS[systemKey];
    if (!data || !modal) return;

    activeBaseValue = data.baseValue;
    modalTag.textContent = data.tag;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;

    modalModules.innerHTML = '';
    data.modules.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      modalModules.appendChild(li);
    });

    modalSpecs.innerHTML = '';
    data.specs.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      modalSpecs.appendChild(li);
    });

    modal.removeAttribute('hidden');
  };

  const closeModal = () => {
    if (!modal) return;
    modal.setAttribute('hidden', '');
  };

  document.querySelectorAll('.js-open-modal').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.system));
  });

  modalClose?.addEventListener('click', closeModal);
  modalDismiss?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hasAttribute('hidden')) {
      closeModal();
    }
  });

  modalSelectBase?.addEventListener('click', () => {
    if (activeBaseValue) {
      configurator.selectBaseSolution(activeBaseValue);
      closeModal();
      travelToStation('configurador');
    }
  });

  // 7. Modal de Video Explicativo de Paquetes
  const videoModal = document.getElementById('video-modal');
  const videoPlayer = document.getElementById('demo-video-player');
  const videoTitle = document.getElementById('video-modal-title');
  const videoClose = document.getElementById('video-modal-close');
  const videoOpenDemoBtn = document.getElementById('video-open-demo');
  const videoSelectBaseBtn = document.getElementById('video-select-base');

  let activeVideoSystem = null;
  let activeVideoBase = null;

  const closeVideoModal = () => {
    if (!videoModal) return;
    if (videoPlayer) {
      videoPlayer.pause();
      videoPlayer.currentTime = 0;
    }
    videoModal.setAttribute('hidden', '');
  };

  document.querySelectorAll('.js-open-video').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!videoModal || !videoPlayer) return;
      const src = btn.dataset.videoSrc;
      if (!src) return;

      activeVideoSystem = btn.dataset.system || null;
      activeVideoBase = btn.dataset.baseValue || null;
      if (videoTitle && btn.dataset.videoTitle) {
        videoTitle.textContent = btn.dataset.videoTitle;
      }
      if (videoPlayer.getAttribute('src') !== src) {
        videoPlayer.setAttribute('src', src);
      }
      videoModal.removeAttribute('hidden');
      videoPlayer.play().catch(() => {});
    });
  });

  videoClose?.addEventListener('click', closeVideoModal);
  videoModal?.addEventListener('click', (e) => {
    if (e.target === videoModal) closeVideoModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoModal && !videoModal.hasAttribute('hidden')) {
      closeVideoModal();
    }
  });

  videoOpenDemoBtn?.addEventListener('click', () => {
    const sysKey = activeVideoSystem;
    closeVideoModal();
    if (sysKey) demoViewer.open(sysKey);
  });

  videoSelectBaseBtn?.addEventListener('click', () => {
    const baseVal = activeVideoBase;
    closeVideoModal();
    if (baseVal) {
      configurator.selectBaseSolution(baseVal);
      travelToStation('configurador');
    }
  });
});
