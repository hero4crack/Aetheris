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
        const pct = Math.max(0, Math.min(100, Number(proj.progress || 0)));
        const updates = Array.isArray(proj.updates) ? [...proj.updates].reverse() : [];
        const stageNames = [
          '01 · ARQUITECTURA',
          '02 · DESARROLLO CORE',
          '03 · QA & SEGURIDAD',
          '04 · PRODUCCIÓN'
        ];
        const activeStageIdx = Math.max(
          0,
          stageNames.findIndex((s) => (proj.stage || '').toUpperCase().includes(s.slice(0, 2)))
        );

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

            <div class="portal-stage-steps" aria-label="Fases del proyecto">
              ${stageNames
                .map((s, idx) => {
                  const stateClass = idx < activeStageIdx ? 'is-done' : idx === activeStageIdx ? 'is-current' : '';
                  return `<span class="portal-stage-step ${stateClass}">${s}</span>`;
                })
                .join('')}
            </div>

            <div class="portal-progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
              <div class="portal-progress-fill" style="width: ${pct}%"></div>
            </div>

            ${
              proj.previewUrl
                ? `<div class="portal-preview-action">
                     <a href="${proj.previewUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-demo btn-sm">Abrir Staging / Preview en Vivo</a>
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
