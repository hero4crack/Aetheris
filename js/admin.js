/**
 * Panel de Administración — Aetheris Systems
 * Solo visible para cuentas autorizadas y protegido por reglas de servidor en Cloud Firestore.
 */
export const ADMIN_EMAILS = [
  'hectorlamaquina14@gmail.com',
  'alemary17022005@gmail.com'
];

export function isAdminUser(user) {
  if (!user?.email) return false;
  return ADMIN_EMAILS.includes(user.email.toLowerCase());
}

export class AetherisAdminPanel {
  constructor(authManager, onTravelToAdmin = null) {
    this.authManager = authManager;
    this.onTravelToAdmin = onTravelToAdmin;

    this.section = document.getElementById('admin');
    this.lockedView = document.getElementById('admin-locked-view');
    this.unlockedView = document.getElementById('admin-unlocked-view');

    this.openBtn = document.getElementById('open-admin-btn');
    this.mobileOpenBtn = document.getElementById('mobile-admin-btn');
    this.refreshBtn = document.getElementById('admin-refresh-btn');

    // KPIs
    this.statOrders = document.getElementById('admin-stat-orders');
    this.statPending = document.getElementById('admin-stat-pending');
    this.statProjects = document.getElementById('admin-stat-projects');
    this.statAvg = document.getElementById('admin-stat-avg');

    this.tabs = Array.from(document.querySelectorAll('.admin-tab'));
    this.ordersPane = document.getElementById('admin-pane-orders');
    this.projectsPane = document.getElementById('admin-pane-projects');

    this.ordersListEl = document.getElementById('admin-orders-list');
    this.projectsListEl = document.getElementById('admin-projects-list');
    this.statusBanner = document.getElementById('admin-status-banner');

    // Formulario de crear/editar proyecto
    this.projectForm = document.getElementById('admin-project-form');
    this.projIdInput = document.getElementById('admin-proj-id');
    this.projEmailInput = document.getElementById('admin-proj-email');
    this.projUidInput = document.getElementById('admin-proj-uid');
    this.projNameInput = document.getElementById('admin-proj-name');
    this.projStageInput = document.getElementById('admin-proj-stage');
    this.projProgressInput = document.getElementById('admin-proj-progress');
    this.projRepoInput = document.getElementById('admin-proj-repo');
    this.projPreviewInput = document.getElementById('admin-proj-preview');
    this.projDeliveryUrlInput = document.getElementById('admin-proj-delivery-url');
    this.projProdUrlInput = document.getElementById('admin-proj-prod-url');
    this.projDeliveryNotesInput = document.getElementById('admin-proj-delivery-notes');
    this.projDeliveryReadyInput = document.getElementById('admin-proj-delivery-ready');
    this.genZipBtn = document.getElementById('admin-gen-zip-btn');
    this.projResetBtn = document.getElementById('admin-proj-reset');
    this.ghTokenInput = document.getElementById('admin-gh-token');

    // Modal de confirmación de eliminación
    this.deleteModal = document.getElementById('confirm-delete-modal');
    this.deleteModalClose = document.getElementById('delete-modal-close');
    this.deleteCancelBtn = document.getElementById('delete-cancel-btn');
    this.deleteConfirmBtn = document.getElementById('delete-confirm-btn');
    this.deleteTitleEl = document.getElementById('delete-modal-title');
    this.deleteDescEl = document.getElementById('delete-modal-desc');
    this.pendingDelete = null;

    this.ordersCache = [];
    this.projectsCache = [];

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
      if (ctx && isAdminUser(ctx.user)) this.refreshAll(ctx);
    });

    this.tabs.forEach((tab) => {
      tab.addEventListener('click', () => this.switchTab(tab.dataset.adminTab));
    });

    this.projectForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveProject();
    });

    this.projResetBtn?.addEventListener('click', () => this.resetProjectForm());

    this.genZipBtn?.addEventListener('click', () => {
      const rawRepo = (this.projRepoInput?.value || '').trim();
      const match = rawRepo.match(/(?:https?:\/\/github\.com\/)?([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/i);
      if (!match) {
        this.showBanner('Escribe primero el Repositorio GitHub (ej. hero4crack/Aetheris) para generar su ZIP.', 'error');
        return;
      }
      if (this.projDeliveryUrlInput) {
        this.projDeliveryUrlInput.value = `https://github.com/${match[1]}/archive/refs/heads/main.zip`;
      }
      this.showBanner('Enlace ZIP directo generado desde GitHub (rama main).', 'success');
    });

    this.deleteModalClose?.addEventListener('click', () => this.closeDeleteModal());
    this.deleteCancelBtn?.addEventListener('click', () => this.closeDeleteModal());
    this.deleteModal?.addEventListener('click', (e) => {
      if (e.target === this.deleteModal) this.closeDeleteModal();
    });
    this.deleteConfirmBtn?.addEventListener('click', () => this.executeDelete());
  }

  switchTab(tabName) {
    const isProjects = tabName === 'projects';
    this.tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.adminTab === tabName));
    if (this.ordersPane) this.ordersPane.hidden = isProjects;
    if (this.projectsPane) this.projectsPane.hidden = !isProjects;
  }

  showBanner(msg, type = 'success') {
    if (!this.statusBanner) return;
    this.statusBanner.textContent = msg;
    this.statusBanner.classList.remove('is-error', 'is-success');
    this.statusBanner.classList.add(type === 'error' ? 'is-error' : 'is-success');
    this.statusBanner.hidden = false;
  }

  clearBanner() {
    if (!this.statusBanner) return;
    this.statusBanner.hidden = true;
    this.statusBanner.textContent = '';
  }

  async open() {
    const ctx = this.authManager?.getDbContext();
    const allowed = Boolean(ctx && isAdminUser(ctx.user));

    if (this.lockedView) this.lockedView.hidden = allowed;
    if (this.unlockedView) this.unlockedView.hidden = !allowed;

    if (!allowed) {
      if (this.section) this.section.hidden = false;
      if (typeof this.onTravelToAdmin === 'function') this.onTravelToAdmin();
      return;
    }

    if (this.section) this.section.hidden = false;
    this.clearBanner();
    this.switchTab('orders');
    if (typeof this.onTravelToAdmin === 'function') this.onTravelToAdmin();
    await this.refreshAll(ctx);
  }

  async refreshAll(ctx) {
    if (!ctx) return;
    const { db, firestoreMod } = ctx;
    const { collection, getDocs } = firestoreMod;

    try {
      const [ordersSnap, projectsSnap] = await Promise.all([
        getDocs(collection(db, 'orders')),
        getDocs(collection(db, 'projects'))
      ]);

      this.ordersCache = [];
      ordersSnap.forEach((d) => this.ordersCache.push({ id: d.id, ...d.data() }));
      this.ordersCache.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      this.projectsCache = [];
      projectsSnap.forEach((d) => this.projectsCache.push({ id: d.id, ...d.data() }));

      this.updateKpis();
      this.renderOrders(ctx);
      this.renderProjects(ctx);
    } catch (err) {
      console.error('Error cargando datos de admin:', err);
      this.showBanner(
        'Falta publicar la regla de Administrador en Firestore para leer todas las órdenes y proyectos.',
        'error'
      );
    }
  }

  updateKpis() {
    const totalOrders = this.ordersCache.length;
    const pendingOrders = this.ordersCache.filter((o) => (o.status || 'pendiente') === 'pendiente').length;
    const totalProjects = this.projectsCache.length;
    const avgProgress =
      totalProjects > 0
        ? Math.round(
            this.projectsCache.reduce((acc, p) => acc + Number(p.progress || 0), 0) / totalProjects
          )
        : 0;

    if (this.statOrders) this.statOrders.textContent = String(totalOrders);
    if (this.statPending) this.statPending.textContent = String(pendingOrders);
    if (this.statProjects) this.statProjects.textContent = String(totalProjects);
    if (this.statAvg) this.statAvg.textContent = `${avgProgress}%`;
  }

  renderOrders(ctx) {
    if (!this.ordersListEl) return;
    if (this.ordersCache.length === 0) {
      this.ordersListEl.innerHTML = '<p class="portal-muted">No hay cotizaciones registradas todavía.</p>';
      return;
    }

    this.ordersListEl.innerHTML = this.ordersCache
      .map((o) => {
        const dateStr = o.createdAt?.seconds
          ? new Date(o.createdAt.seconds * 1000).toLocaleDateString('es-VE')
          : 'Reciente';
        const modulesList = Array.isArray(o.modules) && o.modules.length > 0 ? o.modules.join(', ') : 'Estándar';

        return `
          <div class="admin-item-card" data-order-id="${o.id}">
            <div class="admin-item-head">
              <div>
                <strong>${o.userName || 'Cliente'}</strong>
                <span class="admin-item-sub">${o.userEmail || ''} · ${dateStr}</span>
              </div>
              <select class="admin-status-select js-order-status" data-id="${o.id}" aria-label="Estado de cotización">
                <option value="pendiente" ${o.status === 'pendiente' ? 'selected' : ''}>pendiente</option>
                <option value="en revisión" ${o.status === 'en revisión' ? 'selected' : ''}>en revisión</option>
                <option value="aprobado" ${o.status === 'aprobado' ? 'selected' : ''}>aprobado</option>
                <option value="rechazado" ${o.status === 'rechazado' ? 'selected' : ''}>rechazado</option>
              </select>
            </div>
            <div class="admin-item-meta">
              <div><b>Sistema:</b> ${o.modality || ''}</div>
              <div><b>Módulos:</b> ${modulesList}</div>
              <div><b>Plazo:</b> ${o.timeline || ''}</div>
              ${o.description ? `<div><b>Notas:</b> ${o.description}</div>` : ''}
            </div>
            <div class="admin-item-actions">
              <button type="button" class="btn btn-demo btn-sm js-activate-project" data-id="${o.id}">
                Convertir en Proyecto Activo
              </button>
              <button type="button" class="btn btn-danger-glass btn-sm js-delete-order" data-id="${o.id}">
                Eliminar
              </button>
            </div>
          </div>
        `;
      })
      .join('');

    this.ordersListEl.querySelectorAll('.js-order-status').forEach((sel) => {
      sel.addEventListener('change', async () => {
        const orderId = sel.dataset.id;
        const newStatus = sel.value;
        try {
          const { doc, updateDoc } = ctx.firestoreMod;
          await updateDoc(doc(ctx.db, 'orders', orderId), { status: newStatus });
          this.showBanner(`Estado actualizado a "${newStatus}".`, 'success');
        } catch (err) {
          console.error(err);
          this.showBanner('No se pudo actualizar el estado. Verifica las reglas de Firestore.', 'error');
        }
      });
    });

    this.ordersListEl.querySelectorAll('.js-activate-project').forEach((btn) => {
      btn.addEventListener('click', () => {
        const order = this.ordersCache.find((x) => x.id === btn.dataset.id);
        if (!order) return;
        this.resetProjectForm();
        if (this.projEmailInput) this.projEmailInput.value = order.userEmail || '';
        if (this.projUidInput) this.projUidInput.value = order.userId || '';
        if (this.projNameInput) this.projNameInput.value = order.modality || '';
        if (this.projStageInput) this.projStageInput.value = '01 · ARQUITECTURA';
        if (this.projProgressInput) this.projProgressInput.value = '15';
        this.switchTab('projects');
      });
    });

    this.ordersListEl.querySelectorAll('.js-delete-order').forEach((btn) => {
      btn.addEventListener('click', () => {
        const order = this.ordersCache.find((x) => x.id === btn.dataset.id);
        if (!order) return;
        this.openDeleteModal('orders', order.id, order.modality || 'esta solicitud');
      });
    });
  }

  renderProjects(ctx) {
    if (!this.projectsListEl) return;
    if (this.projectsCache.length === 0) {
      this.projectsListEl.innerHTML = '<p class="portal-muted">Aún no hay proyectos activos. Crea uno arriba o desde una solicitud.</p>';
      return;
    }

    this.projectsListEl.innerHTML = this.projectsCache
      .map((p) => {
        const phases = p.phases || { arch: 0, core: 0, qa: 0, prod: 0 };
        const arch = Math.max(0, Math.min(100, Number(phases.arch ?? 0)));
        const core = Math.max(0, Math.min(100, Number(phases.core ?? 0)));
        const qa = Math.max(0, Math.min(100, Number(phases.qa ?? 0)));
        const prod = Math.max(0, Math.min(100, Number(phases.prod ?? 0)));
        const pct = p.phases
          ? Math.round((arch + core + qa + prod) / 4)
          : Math.max(0, Math.min(100, Number(p.progress ?? 0)));
        const stage = p.stage || '01 · ARQUITECTURA';

        return `
        <div class="admin-item-card" data-proj-id="${p.id}">
          <div class="admin-item-head">
            <div>
              <strong>${p.name || 'Proyecto'}</strong>
              <span class="admin-item-sub">${p.clientEmail || ''} · <b class="js-card-stage">${stage}</b> · Total: <b class="js-card-pct">${pct}%</b></span>
            </div>
            <div class="admin-header-actions">
              <button type="button" class="btn btn-demo btn-sm js-sync-github" data-id="${p.id}">Sincronizar GitHub</button>
              <button type="button" class="btn btn-outline btn-sm js-edit-project" data-id="${p.id}">Editar</button>
              <button type="button" class="btn btn-danger-glass btn-sm js-delete-project" data-id="${p.id}">Eliminar</button>
            </div>
          </div>

          <div class="admin-process-box">
            <div class="admin-phases-grid">
              <label class="admin-phase-item">
                <div class="admin-phase-top"><span>01 · Arquitectura</span><b class="js-phase-val">${arch}%</b></div>
                <input type="range" class="admin-progress-slider js-phase-slider" data-phase="arch" min="0" max="100" step="5" value="${arch}" />
              </label>
              <label class="admin-phase-item">
                <div class="admin-phase-top"><span>02 · Desarrollo Core</span><b class="js-phase-val">${core}%</b></div>
                <input type="range" class="admin-progress-slider js-phase-slider" data-phase="core" min="0" max="100" step="5" value="${core}" />
              </label>
              <label class="admin-phase-item">
                <div class="admin-phase-top"><span>03 · QA &amp; Seguridad</span><b class="js-phase-val">${qa}%</b></div>
                <input type="range" class="admin-progress-slider js-phase-slider" data-phase="qa" min="0" max="100" step="5" value="${qa}" />
              </label>
              <label class="admin-phase-item">
                <div class="admin-phase-top"><span>04 · Producción</span><b class="js-phase-val">${prod}%</b></div>
                <input type="range" class="admin-progress-slider js-phase-slider" data-phase="prod" min="0" max="100" step="5" value="${prod}" />
              </label>
            </div>

            <div class="admin-slider-row">
              <div class="portal-progress-track" style="flex: 1; margin-bottom: 0;">
                <div class="portal-progress-fill js-admin-total-fill" style="width: ${pct}%"></div>
              </div>
              <span class="admin-slider-val js-slider-val">${pct}%</span>
              <button type="button" class="btn btn-lime btn-sm js-save-progress" data-id="${p.id}">Guardar Progreso</button>
            </div>
          </div>

          <div class="admin-milestone-row">
            <input type="text" class="admin-ms-title" placeholder="Nuevo avance (ej. Módulo de Facturación listo)" />
            <input type="text" class="admin-ms-commit" placeholder="Commit / Nota corta" />
            <button type="button" class="btn btn-outline btn-sm js-add-milestone" data-id="${p.id}">+ Publicar Avance</button>
          </div>
        </div>
      `;
      })
      .join('');

    this.projectsListEl.querySelectorAll('.js-edit-project').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = this.projectsCache.find((x) => x.id === btn.dataset.id);
        if (!proj) return;
        if (this.projIdInput) this.projIdInput.value = proj.id;
        if (this.projEmailInput) this.projEmailInput.value = proj.clientEmail || '';
        if (this.projUidInput) this.projUidInput.value = proj.userId || '';
        if (this.projNameInput) this.projNameInput.value = proj.name || '';
        if (this.projStageInput) this.projStageInput.value = proj.stage || '01 · ARQUITECTURA';
        if (this.projProgressInput) this.projProgressInput.value = String(proj.progress ?? 0);
        if (this.projRepoInput) this.projRepoInput.value = proj.repoLabel || '';
        if (this.projPreviewInput) this.projPreviewInput.value = proj.previewUrl || '';
        if (this.projDeliveryUrlInput) this.projDeliveryUrlInput.value = proj.deliveryUrl || '';
        if (this.projProdUrlInput) this.projProdUrlInput.value = proj.productionUrl || '';
        if (this.projDeliveryNotesInput) this.projDeliveryNotesInput.value = proj.deliveryNotes || '';
        if (this.projDeliveryReadyInput) this.projDeliveryReadyInput.checked = Boolean(proj.deliveryReady);
        this.projNameInput?.focus();
      });
    });

    this.projectsListEl.querySelectorAll('.js-delete-project').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = this.projectsCache.find((x) => x.id === btn.dataset.id);
        if (!proj) return;
        this.openDeleteModal('projects', proj.id, proj.name || 'este proyecto');
      });
    });

    this.projectsListEl.querySelectorAll('.js-sync-github').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const proj = this.projectsCache.find((x) => x.id === btn.dataset.id);
        if (!proj) return;
        await this.syncGithubCommits(ctx, proj, btn);
      });
    });

    const computeCardPhases = (card) => {
      const vals = {};
      card.querySelectorAll('.js-phase-slider').forEach((sl) => {
        vals[sl.dataset.phase] = Number(sl.value || 0);
      });
      const total = Math.round(((vals.arch || 0) + (vals.core || 0) + (vals.qa || 0) + (vals.prod || 0)) / 4);
      let stage = '01 · ARQUITECTURA';
      if ((vals.prod || 0) > 0) stage = '04 · PRODUCCIÓN';
      else if ((vals.qa || 0) > 0) stage = '03 · QA & SEGURIDAD';
      else if ((vals.core || 0) > 0) stage = '02 · DESARROLLO CORE';
      return { phases: vals, total, stage };
    };

    this.projectsListEl.querySelectorAll('.js-phase-slider').forEach((slider) => {
      slider.addEventListener('input', () => {
        const card = slider.closest('.admin-item-card');
        const phaseItem = slider.closest('.admin-phase-item');
        const valEl = phaseItem?.querySelector('.js-phase-val');
        if (valEl) valEl.textContent = `${slider.value}%`;

        const { total, stage } = computeCardPhases(card);
        const totalEl = card.querySelector('.js-slider-val');
        const pctEl = card.querySelector('.js-card-pct');
        const stageEl = card.querySelector('.js-card-stage');
        const fillEl = card.querySelector('.js-admin-total-fill');
        if (totalEl) totalEl.textContent = `${total}%`;
        if (pctEl) pctEl.textContent = `${total}%`;
        if (stageEl) stageEl.textContent = stage;
        if (fillEl) fillEl.style.width = `${total}%`;
      });
    });

    this.projectsListEl.querySelectorAll('.js-save-progress').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const projId = btn.dataset.id;
        const card = btn.closest('.admin-item-card');
        const { phases, total, stage } = computeCardPhases(card);

        btn.disabled = true;
        try {
          const { doc, updateDoc, serverTimestamp } = ctx.firestoreMod;
          await updateDoc(doc(ctx.db, 'projects', projId), {
            phases,
            progress: total,
            stage,
            updatedAt: serverTimestamp()
          });
          const proj = this.projectsCache.find((x) => x.id === projId);
          if (proj) {
            proj.phases = phases;
            proj.progress = total;
            proj.stage = stage;
          }
          this.updateKpis();
          this.showBanner(`Progreso guardado: ${total}% (${stage}).`, 'success');
        } catch (err) {
          console.error(err);
          this.showBanner('No se pudo guardar el progreso en Firestore.', 'error');
        } finally {
          btn.disabled = false;
        }
      });
    });

    this.projectsListEl.querySelectorAll('.js-add-milestone').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const card = btn.closest('.admin-item-card');
        const title = card?.querySelector('.admin-ms-title')?.value.trim();
        const detail = card?.querySelector('.admin-ms-commit')?.value.trim();
        const proj = this.projectsCache.find((x) => x.id === btn.dataset.id);
        if (!proj || !title) {
          this.showBanner('Escribe el título del avance antes de publicarlo.', 'error');
          return;
        }

        const updates = Array.isArray(proj.updates) ? [...proj.updates] : [];
        updates.push({
          title,
          detail: detail || '',
          date: new Date().toLocaleDateString('es-VE'),
          commit: ''
        });

        try {
          const { doc, updateDoc } = ctx.firestoreMod;
          await updateDoc(doc(ctx.db, 'projects', proj.id), { updates });
          this.showBanner(`Avance publicado en "${proj.name}".`, 'success');
          await this.refreshAll(ctx);
        } catch (err) {
          console.error(err);
          this.showBanner('No se pudo publicar el avance.', 'error');
        }
      });
    });
  }

  async syncGithubCommits(ctx, proj, btnEl) {
    const rawRepo = (proj.repoLabel || '').trim();
    const match = rawRepo.match(/(?:https?:\/\/github\.com\/)?([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/i);
    if (!match) {
      this.showBanner(
        'Configura primero el campo "Repositorio GitHub" (ej. hero4crack/Aetheris) editando el proyecto.',
        'error'
      );
      return;
    }

    const repoSlug = match[1];
    const token = this.ghTokenInput?.value.trim() || '';
    const headers = { Accept: 'application/vnd.github+json' };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    if (btnEl) {
      btnEl.disabled = true;
      btnEl.textContent = 'Sincronizando...';
    }

    try {
      const res = await fetch(`https://api.github.com/repos/${repoSlug}/commits?per_page=100`, { headers });
      if (!res.ok) {
        if (res.status === 404 || res.status === 401 || res.status === 403) {
          throw new Error(
            token
              ? 'Token sin permisos o repositorio no encontrado.'
              : 'Repositorio privado o no encontrado. Si es privado, pega tu Token de lectura arriba.'
          );
        }
        throw new Error(`Error de GitHub (${res.status}).`);
      }

      const commits = await res.json();
      if (!Array.isArray(commits) || commits.length === 0) {
        throw new Error('Este repositorio aún no tiene commits.');
      }

      // Guardamos en orden cronológico (el portal invierte para mostrar el más reciente arriba)
      const updates = commits
        .slice()
        .reverse()
        .map((c) => {
          const fullMsg = (c.commit?.message || 'Actualización').trim();
          const lines = fullMsg.split('\n').map((l) => l.trim()).filter(Boolean);
          const title = lines[0] || 'Commit';
          const author = c.commit?.author?.name || 'Ingeniería Aetheris';
          const rawDate = c.commit?.author?.date;
          const date = rawDate ? new Date(rawDate).toLocaleDateString('es-VE') : '';
          return {
            title,
            detail: lines.slice(1).join(' ') || `Autor: ${author}`,
            date,
            commit: (c.sha || '').slice(0, 7)
          };
        });

      const { doc, updateDoc, serverTimestamp } = ctx.firestoreMod;
      await updateDoc(doc(ctx.db, 'projects', proj.id), {
        updates,
        updatedAt: serverTimestamp()
      });

      this.showBanner(
        `Sincronizados ${updates.length} commits reales desde GitHub (${repoSlug}) para "${proj.name}".`,
        'success'
      );
      await this.refreshAll(ctx);
    } catch (err) {
      console.error('Error sincronizando GitHub:', err);
      this.showBanner(err.message || 'No se pudieron obtener los commits de GitHub.', 'error');
    } finally {
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = 'Sincronizar GitHub';
      }
    }
  }

  resetProjectForm() {
    this.projectForm?.reset();
    if (this.projIdInput) this.projIdInput.value = '';
    if (this.projUidInput) this.projUidInput.value = '';
    if (this.projDeliveryReadyInput) this.projDeliveryReadyInput.checked = false;
  }

  openDeleteModal(collectionName, docId, label) {
    if (!this.deleteModal) return;
    this.pendingDelete = { collectionName, docId, label };
    const isProject = collectionName === 'projects';
    if (this.deleteTitleEl) {
      this.deleteTitleEl.textContent = isProject ? '¿Eliminar proyecto?' : '¿Eliminar solicitud?';
    }
    if (this.deleteDescEl) {
      this.deleteDescEl.innerHTML = `Vas a eliminar permanentemente <strong>${label}</strong> de la base de datos.`;
    }
    this.deleteModal.removeAttribute('hidden');
  }

  closeDeleteModal() {
    this.pendingDelete = null;
    this.deleteModal?.setAttribute('hidden', '');
  }

  async executeDelete() {
    const ctx = this.authManager?.getDbContext();
    if (!ctx || !isAdminUser(ctx.user) || !this.pendingDelete) return;

    const { collectionName, docId, label } = this.pendingDelete;
    if (this.deleteConfirmBtn) this.deleteConfirmBtn.disabled = true;

    try {
      const { doc, deleteDoc } = ctx.firestoreMod;
      await deleteDoc(doc(ctx.db, collectionName, docId));
      this.closeDeleteModal();
      this.showBanner(`"${label}" fue eliminado correctamente.`, 'success');
      await this.refreshAll(ctx);
    } catch (err) {
      console.error('Error eliminando registro:', err);
      this.closeDeleteModal();
      this.showBanner('No se pudo eliminar. Verifica tus reglas de Firestore.', 'error');
    } finally {
      if (this.deleteConfirmBtn) this.deleteConfirmBtn.disabled = false;
    }
  }

  async saveProject() {
    const ctx = this.authManager?.getDbContext();
    if (!ctx || !isAdminUser(ctx.user)) return;

    const projId = this.projIdInput?.value.trim() || '';
    const clientEmail = this.projEmailInput?.value.trim() || '';
    const userId = this.projUidInput?.value.trim() || '';
    const name = this.projNameInput?.value.trim() || '';
    const stage = this.projStageInput?.value.trim() || '01 · ARQUITECTURA';
    const progress = Math.max(0, Math.min(100, Number(this.projProgressInput?.value || 0)));
    const repoLabel = this.projRepoInput?.value.trim() || '';
    const previewUrl = this.projPreviewInput?.value.trim() || '';
    const deliveryUrl = this.projDeliveryUrlInput?.value.trim() || '';
    const productionUrl = this.projProdUrlInput?.value.trim() || '';
    const deliveryNotes = this.projDeliveryNotesInput?.value.trim() || '';
    const deliveryReady = Boolean(this.projDeliveryReadyInput?.checked);

    if (!clientEmail || !name) {
      this.showBanner('El correo del cliente y el nombre del proyecto son obligatorios.', 'error');
      return;
    }

    try {
      const { collection, doc, addDoc, updateDoc, serverTimestamp } = ctx.firestoreMod;
      const payload = {
        clientEmail,
        userId,
        name,
        stage,
        progress,
        repoLabel,
        previewUrl,
        deliveryUrl,
        productionUrl,
        deliveryNotes,
        deliveryReady,
        updatedAt: serverTimestamp()
      };

      if (projId) {
        await updateDoc(doc(ctx.db, 'projects', projId), payload);
        if (deliveryReady && !deliveryUrl && !productionUrl) {
          this.showBanner(
            `Proyecto "${name}" actualizado. Tip: pega el Enlace de Descarga Final o URL de Producción para mostrar el botón de descarga directa.`,
            'success'
          );
        } else {
          this.showBanner(`Proyecto "${name}" actualizado.`, 'success');
        }
      } else {
        await addDoc(collection(ctx.db, 'projects'), {
          ...payload,
          updates: [
            {
              title: 'Inicio de proyecto y configuración de repositorio',
              detail: 'Entorno base creado y vinculado al portal del cliente.',
              date: new Date().toLocaleDateString('es-VE'),
              commit: 'init'
            }
          ],
          createdAt: serverTimestamp()
        });
        this.showBanner(`Proyecto "${name}" creado para ${clientEmail}.`, 'success');
      }

      this.resetProjectForm();
      await this.refreshAll(ctx);
    } catch (err) {
      console.error('Error guardando proyecto:', err);
      this.showBanner('No se pudo guardar el proyecto. Verifica tus reglas de Firestore.', 'error');
    }
  }
}
