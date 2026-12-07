/**
 * CONSTANTE DE CONTACTO CORPORATIVO WHATSAPP
 * Reemplaza este número con el WhatsApp oficial de Aetheris (código de país + número, sin '+' ni espacios).
 */
export const WHATSAPP_NUMBER = '584124122996';

/**
 * Genera un enlace de WhatsApp directo con un mensaje predeterminado.
 */
export function buildDirectWhatsAppUrl(
  message = 'Hola equipo de Aetheris Systems, me gustaría solicitar una evaluación técnica para un sistema empresarial.'
) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Controlador del Constructor Interactivo de Proyectos (4 pasos).
 */
export class ProjectConfigurator {
  constructor(formId = 'project-configurator', authManager = null) {
    this.form = document.getElementById(formId);
    if (!this.form) return;

    this.authManager = authManager;

    this.currentStep = 1;
    this.steps = Array.from(this.form.querySelectorAll('.config-step'));
    this.stepPills = Array.from(this.form.querySelectorAll('.step-pill'));

    // Elementos de vista previa en vivo
    this.liveModality = document.getElementById('live-modality');
    this.liveModules = document.getElementById('live-modules');
    this.liveTimeline = document.getElementById('live-timeline');
    this.liveMultiplier = document.getElementById('live-multiplier');
    this.livePayment = document.getElementById('live-payment');

    // Elementos de validación y descripción
    this.descInput = document.getElementById('project-description');
    this.descBadge = document.getElementById('desc-required-badge');
    this.errorBox = document.getElementById('config-error');
    this.successBox = document.getElementById('config-success');
    this.submitBtn = document.getElementById('submit-whatsapp-btn');
    this.summaryDl = document.getElementById('final-summary-dl');
    this.acceptTerms = document.getElementById('accept-terms');

    this.bindEvents();
    this.updateLiveSummary();
  }

  bindEvents() {
    // Navegación por píldoras superiores
    this.stepPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const target = Number(pill.dataset.stepTarget);
        if (target > 1 && !this.getSelectedModality()) {
          this.showError('Por favor selecciona una modalidad de desarrollo en el Paso 1 antes de avanzar.');
          this.goToStep(1);
          return;
        }
        this.clearError();
        this.goToStep(target);
      });
    });

    // Botones Siguiente / Anterior
    this.form.querySelectorAll('.js-next-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextStep = Number(btn.dataset.next);
        if (this.validateStep(this.currentStep)) {
          this.clearError();
          this.goToStep(nextStep);
        }
      });
    });

    this.form.querySelectorAll('.js-prev-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.clearError();
        this.goToStep(Number(btn.dataset.prev));
      });
    });

    // Actualización reactiva ante cualquier cambio
    this.form.addEventListener('change', () => {
      this.clearError();
      this.updateLiveSummary();
    });

    if (this.descInput) {
      this.descInput.addEventListener('input', () => {
        this.clearError();
        this.updateLiveSummary();
      });
    }

    // Envío formal hacia WhatsApp
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  /**
   * Pre-selecciona una Solución Base desde las tarjetas o el modal y avanza al Paso 2.
   */
  selectBaseSolution(baseValue) {
    const radio = this.form.querySelector(`input[name="modality"][value="${CSS.escape(baseValue)}"]`);
    if (radio) {
      radio.checked = true;
      this.clearError();
      this.updateLiveSummary();
      this.goToStep(2);
    }
  }

  goToStep(stepNumber) {
    this.currentStep = stepNumber;

    this.steps.forEach((step) => {
      step.classList.toggle('is-active', Number(step.dataset.step) === stepNumber);
    });

    this.stepPills.forEach((pill) => {
      const target = Number(pill.dataset.stepTarget);
      pill.classList.toggle('is-active', target === stepNumber);
      pill.classList.toggle('is-completed', target < stepNumber);
    });

    if (stepNumber === 4) {
      this.renderFinalSummary();
    }

    if (window.innerWidth <= 768) {
      const parentSec = this.form.closest('.section');
      if (parentSec) parentSec.scrollTop = 0;
    }
  }

  getSelectedModality() {
    return this.form.querySelector('input[name="modality"]:checked');
  }

  getSelectedModules() {
    return Array.from(this.form.querySelectorAll('input[name="modules"]:checked')).map(
      (cb) => cb.value
    );
  }

  getSelectedTimeline() {
    return this.form.querySelector('input[name="timeline"]:checked');
  }

  getSelectedPayment() {
    return this.form.querySelector('input[name="paymentPlan"]:checked');
  }

  validateStep(stepNumber) {
    if (stepNumber === 1) {
      if (!this.getSelectedModality()) {
        this.showError('Selecciona una Solución Base o Desarrollo 100% a la Medida para continuar.');
        return false;
      }
    }

    if (stepNumber === 2) {
      const mod = this.getSelectedModality();
      const isCustom = mod && mod.value === 'Desarrollo 100% a la Medida';
      if (isCustom && (!this.descInput || this.descInput.value.trim().length < 10)) {
        this.showError(
          'Para Desarrollo 100% a la Medida, describe brevemente los procesos que deseas automatizar.'
        );
        this.descInput?.focus();
        return false;
      }
    }

    return true;
  }

  updateLiveSummary() {
    const modality = this.getSelectedModality();
    const modules = this.getSelectedModules();
    const timeline = this.getSelectedTimeline();
    const payment = this.getSelectedPayment();

    const isCustom = modality && modality.value === 'Desarrollo 100% a la Medida';
    if (this.descBadge) {
      this.descBadge.hidden = !isCustom;
    }

    if (this.liveModality) {
      this.liveModality.textContent = modality ? modality.value : 'Sin seleccionar';
    }

    if (this.liveModules) {
      this.liveModules.textContent =
        modules.length > 0 ? `${modules.length} seleccionado(s)` : 'Ninguno seleccionado';
    }

    if (timeline) {
      if (this.liveTimeline) this.liveTimeline.textContent = timeline.value;
      if (this.liveMultiplier) {
        this.liveMultiplier.textContent = timeline.dataset.surcharge || 'Tarifa Base (1.0x)';
      }
    }

    if (payment && this.livePayment) {
      this.livePayment.textContent = payment.value.includes('2 Pagos')
        ? '2 Pagos (50% / 50%)'
        : '3 Pagos por Hitos (40% / 30% / 30%)';
    }

    if (this.currentStep === 4) {
      this.renderFinalSummary();
    }
  }

  renderFinalSummary() {
    if (!this.summaryDl) return;

    const modality = this.getSelectedModality()?.value || 'Sin seleccionar';
    const modules = this.getSelectedModules();
    const timelineEl = this.getSelectedTimeline();
    const timelineText = timelineEl
      ? `${timelineEl.value} — ${timelineEl.dataset.surcharge}`
      : 'Plazo Estándar';
    const paymentEl = this.getSelectedPayment();
    const paymentText = paymentEl
      ? paymentEl.value.includes('2 Pagos')
        ? '2 Pagos (50% / 50%)'
        : '3 Pagos por Hitos (40% / 30% / 30%)'
      : 'No seleccionado';
    const description = this.descInput?.value.trim() || 'Sin notas adicionales especificadas.';

    const rows = [
      { label: 'Modalidad', value: modality },
      {
        label: 'Módulos Extra',
        value: modules.length > 0 ? modules.join(' · ') : 'Configuración base estándar'
      },
      { label: 'Plazo y Tarifa', value: timelineText },
      { label: 'Esquema de Pago', value: paymentText },
      { label: 'Requerimientos', value: description }
    ];

    this.summaryDl.innerHTML = '';
    rows.forEach((row) => {
      const wrapper = document.createElement('div');
      wrapper.className = 'summary-dl-row';

      const dt = document.createElement('dt');
      dt.textContent = row.label;

      const dd = document.createElement('dd');
      dd.textContent = row.value;

      wrapper.appendChild(dt);
      wrapper.appendChild(dd);
      this.summaryDl.appendChild(wrapper);
    });
  }

  showError(msg) {
    if (this.successBox) this.successBox.hidden = true;
    if (!this.errorBox) return;
    this.errorBox.textContent = msg;
    this.errorBox.hidden = false;
  }

  showSuccess(msg) {
    if (this.errorBox) this.errorBox.hidden = true;
    if (!this.successBox) return;
    this.successBox.textContent = msg;
    this.successBox.hidden = false;
  }

  clearError() {
    if (this.errorBox) {
      this.errorBox.textContent = '';
      this.errorBox.hidden = true;
    }
    if (this.successBox) {
      this.successBox.textContent = '';
      this.successBox.hidden = true;
    }
  }

  handleSubmit() {
    const modality = this.getSelectedModality();
    if (!modality) {
      this.goToStep(1);
      this.showError('Debes seleccionar una modalidad de desarrollo antes de solicitar la cotización.');
      return;
    }

    const isCustom = modality.value === 'Desarrollo 100% a la Medida';
    const description = this.descInput?.value.trim() || '';
    if (isCustom && description.length < 10) {
      this.goToStep(2);
      this.showError('Por favor describe los procesos a automatizar para tu desarrollo a la medida.');
      return;
    }

    const timeline = this.getSelectedTimeline();
    const payment = this.getSelectedPayment();

    if (!payment) {
      this.showError('Selecciona una modalidad de pago (2 o 3 cuotas).');
      return;
    }

    if (this.acceptTerms && !this.acceptTerms.checked) {
      this.showError(
        'Debes confirmar la aceptación del esquema de pagos (2 o 3 cuotas) y condiciones de plazo.'
      );
      return;
    }

    const modules = this.getSelectedModules();
    const modulesText =
      modules.length > 0 ? modules.map((m) => `  • ${m}`).join('\n') : '  • Configuración estándar del sistema';

    const finalizeOrder = async (user) => {
      const clientName = user?.displayName || user?.email?.split('@')[0] || 'Cliente';
      const clientEmail = user?.email || '';
      const originalBtnText = this.submitBtn?.textContent || 'Solicitar Cotización Formal por WhatsApp';

      if (this.submitBtn) {
        this.submitBtn.disabled = true;
        this.submitBtn.textContent = 'Registrando solicitud...';
      }

      try {
        if (this.authManager) {
          await this.authManager.saveOrderToFirestore({
            modality: modality.value,
            modules,
            timeline: timeline.value,
            surcharge: timeline.dataset.surcharge || '',
            paymentPlan: payment.value,
            description: description || ''
          });
        }

        const message = [
          '*SOLICITUD DE COTIZACIÓN FORMAL — AETHERIS SYSTEMS*',
          '',
          `*Cliente:* ${clientName}${clientEmail ? ` (${clientEmail})` : ''}`,
          `*Modalidad:* ${modality.value}`,
          '*Módulos adicionales:*',
          modulesText,
          `*Plazo de entrega:* ${timeline.value} (${timeline.dataset.surcharge})`,
          `*Esquema de pago aceptado:* ${payment.value}`,
          `*Requerimientos / Notas:* ${description || 'Sin observaciones adicionales.'}`,
          '',
          'Solicito evaluación técnica y propuesta formal de arquitectura.'
        ].join('\n');

        this.showSuccess(
          'Solicitud registrada en tu historial. Abriendo WhatsApp con tu resumen técnico...'
        );

        const url = buildDirectWhatsAppUrl(message);
        const popup = window.open(url, '_blank', 'noopener,noreferrer');
        if (!popup) {
          window.location.href = url;
        }
      } finally {
        if (this.submitBtn) {
          this.submitBtn.disabled = false;
          this.submitBtn.textContent = originalBtnText;
        }
      }
    };

    if (this.authManager) {
      this.authManager.requireAuthForOrder(finalizeOrder);
    } else {
      finalizeOrder(null);
    }
  }
}
