import { buildDirectWhatsAppUrl } from './configurator.js';

/**
 * Portal de Avances del Cliente — Aetheris Systems
 * Muestra el progreso en tiempo real del proyecto contratado (sincronizable desde GitHub Actions -> Firestore)
 * y el historial de cotizaciones enviadas por el cliente autenticado.
 */
export class AetherisClientPortal {
  constructor(authManager, onTravelToPortal = null) {
    this.authManager = authManager;
    this.onTravelToPortal = onTravelToPortal;

    this.section = document.getElementById('portal');
    this.lockedView = document.getElementById('portal-locked-view');
    this.openBtn = document.getElementById('open-portal-btn');
    this.mobileOpenBtn = document.getElementById('mobile-portal-btn');
    this.refreshBtn = document.getElementById('portal-refresh-btn');

    this.clientBadge = document.getElementById('portal-client-email');
    this.bodyEl = document.getElementById('portal-body');

    this.bindEvents();
  }

  bindEvents() {
    this.openBtn?.addEventListener('click', () => this.open());
    this.mobileOpenBtn?.addEventListener('click', () => {
      const mobileDrawer = document.getElementById('mobile-drawer');
      const navToggle = document.getElementById('nav-toggle');
      mobileDrawer?.setAttribute('hidden', '');
      navToggle?.setAttribute('aria-expanded', 'false');
      this.open();
    });

    this.refreshBtn?.addEventListener('click', () => {
      const ctx = this.authManager?.getDbContext();
      if (ctx) this.loadClientData(ctx);
    });
  }

  async open() {
    if (!this.section) return;

    const ctx = this.authManager?.getDbContext();
    if (!ctx) {
      if (this.lockedView) this.lockedView.hidden = false;
      if (this.bodyEl) this.bodyEl.innerHTML = '';
      this.authManager?.openModal('Inicia sesión para consultar el avance de tus proyectos.');
      return;
    }

    if (this.lockedView) this.lockedView.hidden = true;
    this.section.hidden = false;

    if (this.clientBadge) {
      this.clientBadge.textContent = ctx.user.email || ctx.user.displayName || 'Cliente';
    }

    if (this.bodyEl) {
      this.bodyEl.innerHTML = '<div class="portal-loading">Cargando avances y solicitudes desde la nube...</div>';
    }

    if (typeof this.onTravelToPortal === 'function') {
      this.onTravelToPortal();
    }

    await this.loadClientData(ctx);
  }

  async loadClientData({ db, firestoreMod, user }) {
    if (!this.bodyEl) return;

    try {
      const { collection, query, where, getDocs } = firestoreMod;

      // 1. Proyectos activos vinculados por email o userId
      const projectsMap = new Map();
      if (user.email) {
        const qByEmail = query(collection(db, 'projects'), where('clientEmail', '==', user.email));
        const snapEmail = await getDocs(qByEmail);
        snapEmail.forEach((doc) => projectsMap.set(doc.id, { id: doc.id, ...doc.data() }));
      }
      const qByUid = query(collection(db, 'projects'), where('userId', '==', user.uid));
      const snapUid = await getDocs(qByUid);
      snapUid.forEach((doc) => projectsMap.set(doc.id, { id: doc.id, ...doc.data() }));

      // 2. Solicitudes / cotizaciones enviadas
      const orders = [];
      const qOrders = query(collection(db, 'orders'), where('userId', '==', user.uid));
      const snapOrders = await getDocs(qOrders);
      snapOrders.forEach((doc) => orders.push({ id: doc.id, ...doc.data() }));
      orders.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      this.renderPortal(Array.from(projectsMap.values()), orders);
    } catch (err) {
      console.error('Error cargando portal de cliente:', err);
      this.bodyEl.innerHTML = `
        <div class="portal-empty-card">
          <h4>Configuración de permisos pendiente</h4>
          <p>Aún no se pudieron leer tus avances en Firestore. Verifica que las reglas de lectura para <code>projects</code> y <code>orders</code> estén publicadas en Firebase Console.</p>
        </div>
      `;
    }
  }

  renderPortal(projects, orders) {
    if (!this.bodyEl) return;

    const parts = [];

    if (projects.length > 0) {
      projects.forEach((proj) => {
        const phases = proj.phases || null;
        const rawRepo = (proj.repoLabel || '').trim();
        const repoMatch = rawRepo.match(/(?:https?:\/\/github\.com\/)?([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/i);
        const autoGithubZip = repoMatch ? `https://github.com/${repoMatch[1]}/archive/refs/heads/main.zip` : '';
        const finalDownloadUrl = proj.deliveryUrl || autoGithubZip;
        const pct = phases
          ? Math.round(
              ((Number(phases.arch || 0) +
                Number(phases.core || 0) +
                Number(phases.qa || 0) +
                Number(phases.prod || 0)) /
                4)
            )
          : Math.max(0, Math.min(100, Number(proj.progress || 0)));
        const updates = Array.isArray(proj.updates) ? [...proj.updates].reverse() : [];

        parts.push(`
          <div class="portal-project-card">
            <div class="portal-project-head">
              <div>
                <span class="tag tag-lime">${proj.stage || 'EN DESARROLLO'}</span>
                <h4 class="portal-project-title">${proj.name || 'Proyecto Empresarial Aetheris'}</h4>
                ${proj.repoLabel ? `<span class="portal-repo-label">Repositorio: ${proj.repoLabel}</span>` : ''}
              </div>
              <div class="portal-pct-badge">${pct}%</div>
            </div>

            <div class="portal-progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="portal-progress-fill" style="width: ${pct}%"></div>
            </div>

            ${
              phases
                ? `<div class="portal-phases-summary">
                     <span>Arquitectura <b>${phases.arch ?? 0}%</b></span>
                     <span>Desarrollo Core <b>${phases.core ?? 0}%</b></span>
                     <span>QA &amp; Seguridad <b>${phases.qa ?? 0}%</b></span>
                     <span>Producción <b>${phases.prod ?? 0}%</b></span>
                   </div>`
                : ''
            }

            ${
              proj.previewUrl
                ? `<div class="portal-preview-action">
                     <a href="${proj.previewUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-demo btn-sm">Abrir Staging / Preview en Vivo</a>
                   </div>`
                : ''
            }

            ${
              proj.deliveryReady
                ? `<div class="portal-delivery-card">
                     <span class="tag tag-lime">ENTREGA FINAL HABILITADA</span>
                     <h5>Tu sistema está listo para entrega</h5>
                     ${
                       proj.deliveryNotes
                         ? `<p>${proj.deliveryNotes}</p>`
                         : '<p>Tu proyecto ha completado su fase de entrega. Usa los accesos abajo para obtener tu sistema.</p>'
                     }
                     <div class="portal-delivery-actions">
                       ${
                         finalDownloadUrl
                           ? `<a href="${finalDownloadUrl}" target="_blank" rel="noopener noreferrer" download class="btn btn-lime btn-sm">Descargar Paquete / Código Fuente (.ZIP)</a>`
                           : ''
                       }
                       ${
                         proj.productionUrl
                           ? `<a href="${proj.productionUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Abrir Sistema en Producción</a>`
                           : ''
                       }
                       ${
                         !finalDownloadUrl && !proj.productionUrl
                           ? `<a href="${buildDirectWhatsAppUrl(
                               `Hola equipo de Aetheris Systems, mi proyecto "${proj.name || 'Sistema'}" figura listo para entrega. Solicito el enlace de descarga / entrega final.`
                             )}" target="_blank" rel="noopener noreferrer" class="btn btn-lime btn-sm">Recibir / Descargar por WhatsApp</a>`
                           : ''
                       }
                     </div>
                   </div>`
                : ''
            }

            <div class="portal-timeline-block">
              <span class="modules-heading">Bitácora de Avances (Sincronizada con GitHub):</span>
              ${
                updates.length > 0
                  ? `<ul class="portal-timeline">
                      ${updates
                        .map(
                          (u) => `
                        <li class="portal-timeline-item">
                          <span class="timeline-dot" aria-hidden="true"></span>
                          <div class="timeline-content">
                            <div class="timeline-top">
                              <strong>${u.title || 'Actualización de módulo'}</strong>
                              <span class="timeline-date">${u.date || ''}</span>
                            </div>
                            ${u.detail ? `<p>${u.detail}</p>` : ''}
                            ${u.commit ? `<span class="timeline-commit">commit ${u.commit}</span>` : ''}
                          </div>
                        </li>`
                        )
                        .join('')}
                    </ul>`
                  : '<p class="portal-muted">Tu proyecto está inicializado. Los próximos commits de ingeniería aparecerán aquí automáticamente.</p>'
              }
            </div>
          </div>
        `);
      });
    } else {
      parts.push(`
        <div class="portal-empty-card">
          <span class="tag tag-cobalt">SEGUIMIENTO EN TIEMPO REAL</span>
          <h4>Aún no tienes un proyecto en ejecución</h4>
          <p>Cuando apruebes tu cotización con Aetheris Systems, activaremos aquí tu panel de seguimiento conectado al repositorio para que veas cada avance, módulo completado y enlace de pruebas en vivo.</p>
        </div>
      `);
    }

    if (orders.length > 0) {
      parts.push(`
        <div class="portal-orders-section">
          <span class="modules-heading">Tus Solicitudes de Cotización (${orders.length}):</span>
          <div class="portal-orders-list">
            ${orders
              .map((o) => {
                const dateStr = o.createdAt?.seconds
                  ? new Date(o.createdAt.seconds * 1000).toLocaleDateString('es-VE')
                  : 'Reciente';
                return `
                  <div class="portal-order-item">
                    <div>
                      <strong>${o.modality || 'Sistema a la Medida'}</strong>
                      <span>${o.timeline || ''} · ${dateStr}</span>
                    </div>
                    <span class="demo-status-pill">${o.status || 'pendiente'}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
      `);
    }

    this.bodyEl.innerHTML = parts.join('');
  }
}
