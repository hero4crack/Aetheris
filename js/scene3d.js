/**
 * Motor 3D de Viaje Espacial con Cintas de Luz Infinitas & Partículas — Aetheris
 * Cintas entrelazadas más cerradas que se extienden hasta el infinito con difuminado
 * exponencial y vuelo de cámara diagonal entre estaciones espaciales.
 */
export class AetherisScene3D {
  constructor(canvasId = 'bg-canvas') {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d', { alpha: false });
    if (!this.ctx) return;

    // Coordenadas espaciales 3D de cada estación (arriba, abajo, izquierda, derecha y diagonales)
    this.presets = {
      inicio: {
        rotY: -0.34,
        rotX: 0.14,
        rotZ: -0.18,
        camX: -40,
        camY: 10,
        camZ: 760,
        waveSpeed: 0.34,
        twistFactor: 4.8
      },
      soluciones: {
        rotY: -0.68, // Diagonal superior izquierda hacia el infinito
        rotX: 0.42,
        rotZ: -0.28,
        camX: -240,
        camY: -180,
        camZ: 880,
        waveSpeed: 0.3,
        twistFactor: 4.4
      },
      configurador: {
        rotY: 0.66, // Diagonal inferior derecha hacia el infinito
        rotX: -0.38,
        rotZ: 0.26,
        camX: 240,
        camY: 185,
        camZ: 820,
        waveSpeed: 0.38,
        twistFactor: 5.4
      },
      ingenieria: {
        rotY: 0.56, // Diagonal superior derecha profunda
        rotX: 0.44,
        rotZ: 0.22,
        camX: 190,
        camY: -195,
        camZ: 910,
        waveSpeed: 0.42,
        twistFactor: 5.0
      },
      nosotros: {
        rotY: -0.44, // Perspectiva corporativa equilibrada
        rotX: 0.24,
        rotZ: -0.14,
        camX: -140,
        camY: -95,
        camZ: 850,
        waveSpeed: 0.32,
        twistFactor: 4.6
      },
      contacto: {
        rotY: -0.52, // Diagonal inferior izquierda serena
        rotX: -0.34,
        rotZ: -0.2,
        camX: -180,
        camY: 165,
        camZ: 870,
        waveSpeed: 0.26,
        twistFactor: 4.2
      },
      admin: {
        rotY: 0.14, // Estación elevada de comando ejecutivo
        rotX: 0.56,
        rotZ: 0.08,
        camX: 0,
        camY: -250,
        camZ: 950,
        waveSpeed: 0.44,
        twistFactor: 5.8
      },
      portal: {
        rotY: -0.22, // Estación profunda inferior izquierda para portal de avances
        rotX: -0.48,
        rotZ: -0.1,
        camX: -120,
        camY: 220,
        camZ: 930,
        waveSpeed: 0.34,
        twistFactor: 4.9
      }
    };

    this.activeStateName = 'inicio';
    this.targetState = { ...this.presets.inicio };
    this.currentState = { ...this.presets.inicio };

    // Impulso de vuelo espacial al viajar entre secciones
    this.travelImpulse = 0;
    this.zTravel = 0;

    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.isMobile = window.innerWidth <= 768;
    this.fov = 740;

    // 3 cintas más cerradas y densas que se extienden hasta el infinito
    const strandScale = this.isMobile ? 0.68 : 1;
    const segmentCount = this.isMobile ? 85 : 125;
    this.ribbons = [
      {
        strands: Math.round(54 * strandScale),
        segments: segmentCount,
        width: 130,
        span: 4800,
        phase: 0.0,
        freq: 4.2,
        palette: 'aqua'
      },
      {
        strands: Math.round(46 * strandScale),
        segments: segmentCount,
        width: 105,
        span: 4800,
        phase: 2.2,
        freq: 3.6,
        palette: 'mint'
      },
      {
        strands: Math.round(36 * strandScale),
        segments: segmentCount,
        width: 85,
        span: 4800,
        phase: 4.4,
        freq: 4.8,
        palette: 'lime'
      }
    ];

    // Partículas 3D lentas acompañando el viaje espacial
    this.particles = [];
    this.initParticles(this.isMobile ? 95 : 170);

    this.resize();
    this.bindEvents();

    this.lastTime = performance.now();
    this.elapsed = 0;
    this.animate(this.lastTime);
  }

  initParticles(count) {
    this.particles = [];
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: (Math.random() - 0.5) * 3200,
        y: (Math.random() - 0.5) * 1400,
        z: (Math.random() - 0.5) * 2600,
        vx: (Math.random() - 0.5) * 8,
        vy: -3 - Math.random() * 8,
        vz: 18 + Math.random() * 24,
        size: 0.9 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        isLime: Math.random() > 0.72
      });
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.cx = this.width * 0.5;
    this.cy = this.height * 0.5;

    this.isMobile = this.width <= 768;
    this.isPortrait = this.height > this.width;
    const aspect = this.width / Math.max(this.height, 1);

    // En pantallas verticales (teléfonos), alejamos y ajustamos el FOV para que
    // las cintas 3D abracen la pantalla de esquina a esquina sin recortarse.
    if (this.isPortrait) {
      this.fov = Math.max(420, Math.min(680, this.width * 1.15));
      this.mobileZBoost = Math.round((1 - Math.min(1, aspect)) * 420);
      this.mobileRotZOffset = 0.42;
    } else {
      this.fov = 740;
      this.mobileZBoost = 0;
      this.mobileRotZOffset = 0;
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resize(), { passive: true });

    window.addEventListener(
      'mousemove',
      (e) => {
        this.mouse.targetX = (e.clientX / Math.max(this.width, 1) - 0.5) * 2;
        this.mouse.targetY = (e.clientY / Math.max(this.height, 1) - 0.5) * 2;
      },
      { passive: true }
    );

    const handleTouch = (e) => {
      if (!e.touches || e.touches.length === 0) return;
      const t = e.touches[0];
      this.mouse.targetX = (t.clientX / Math.max(this.width, 1) - 0.5) * 1.6;
      this.mouse.targetY = (t.clientY / Math.max(this.height, 1) - 0.5) * 1.6;
    };
    window.addEventListener('touchstart', handleTouch, { passive: true });
    window.addEventListener('touchmove', handleTouch, { passive: true });

    window.addEventListener(
      'deviceorientation',
      (e) => {
        if (e.gamma == null || e.beta == null) return;
        const normX = Math.max(-1, Math.min(1, e.gamma / 35));
        const normY = Math.max(-1, Math.min(1, (e.beta - 40) / 35));
        this.mouse.targetX = normX * 0.9;
        this.mouse.targetY = normY * 0.9;
      },
      { passive: true }
    );
  }

  /**
   * Inicia un vuelo 3D hacia la estación seleccionada.
   */
  setState(stateName) {
    const preset = this.presets[stateName];
    if (!preset) return;
    if (this.activeStateName !== stateName) {
      this.activeStateName = stateName;
      this.targetState = { ...preset };
      this.travelImpulse = 1.0;
    }
  }

  lerpState(dt) {
    const factor = 1 - Math.exp(-dt * 2.1);
    for (const key of Object.keys(this.currentState)) {
      this.currentState[key] +=
        (this.targetState[key] - this.currentState[key]) * factor;
    }
  }

  project(x, y, z, cam) {
    const dx = x - cam.x;
    const dy = y - cam.y;
    const dz = z;

    const cosY = Math.cos(cam.rotY);
    const sinY = Math.sin(cam.rotY);
    const x1 = dx * cosY - dz * sinY;
    const z1 = dx * sinY + dz * cosY;

    const cosX = Math.cos(cam.rotX);
    const sinX = Math.sin(cam.rotX);
    const y2 = dy * cosX - z1 * sinX;
    const z2 = dy * sinX + z1 * cosX;

    const cosZ = Math.cos(cam.rotZ);
    const sinZ = Math.sin(cam.rotZ);
    const x3 = x1 * cosZ - y2 * sinZ;
    const y3 = x1 * sinZ + y2 * cosZ;

    const zFinal = z2 + cam.z;
    if (zFinal < 50) return null;

    const scale = cam.fov / zFinal;
    return {
      x: this.cx + x3 * scale,
      y: this.cy + y3 * scale,
      scale,
      z: zFinal
    };
  }

  drawBackground() {
    const grad = this.ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.48,
      20,
      this.width * 0.5,
      this.height * 0.5,
      Math.max(this.width, this.height) * 0.92
    );
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#F4F8FC');
    grad.addColorStop(1, '#E6EFFA');
    this.ctx.fillStyle = grad;
    this.ctx.fillRect(0, 0, this.width, this.height);
  }

  /**
   * Calcula un punto 3D de la cinta cerrada extendiéndose en diagonal hacia el infinito.
   */
  getRibbonPoint(rib, u, v, twistFactor) {
    // u va de -1 a +1; proyectamos tanto en X como en Z para profundidad infinita
    const cx = u * rib.span;
    const cy =
      Math.sin(u * rib.freq + this.elapsed + rib.phase) * 185 +
      Math.cos(u * 1.8 - this.elapsed * 0.65 + rib.phase) * 75;
    const cz =
      u * 1450 +
      Math.cos(u * rib.freq * 0.9 + this.elapsed * 0.75 + rib.phase) * 240;

    const twist = u * twistFactor + this.elapsed * 0.55 + rib.phase;
    const w = rib.width * (0.76 + 0.32 * Math.sin(u * 2.4 + rib.phase));

    return {
      x: cx + Math.sin(twist * 0.5) * v * (w * 0.22),
      y: cy + Math.cos(twist) * v * w,
      z: cz + Math.sin(twist) * v * w
    };
  }

  getColorRGB(palette, edgeFactor) {
    if (palette === 'lime') {
      return edgeFactor > 0.8 ? '132, 204, 22' : '16, 185, 129';
    }
    if (palette === 'mint') {
      return edgeFactor > 0.8 ? '26, 77, 255' : '14, 165, 164';
    }
    return edgeFactor > 0.84 ? '5, 13, 46' : '26, 77, 255';
  }

  animate(now) {
    requestAnimationFrame((t) => this.animate(t));

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    this.lerpState(dt);
    const st = this.currentState;
    this.travelImpulse *= Math.exp(-dt * 2.2);
    this.elapsed += dt * (st.waveSpeed + this.travelImpulse * 1.45);
    this.zTravel += dt * (35 + this.travelImpulse * 920);

    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.045;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.045;

    const driftX = this.isMobile ? Math.sin(this.elapsed * 0.7) * 0.25 : 0;
    const driftY = this.isMobile ? Math.cos(this.elapsed * 0.55) * 0.2 : 0;
    const px = this.mouse.x + driftX;
    const py = this.mouse.y + driftY;

    // Cámara espacial con impulso "fummm" pronunciado durante el viaje entre estaciones
    const cam = {
      x: st.camX * (this.isPortrait ? 0.55 : 1) + px * 55,
      y: st.camY * (this.isPortrait ? 0.75 : 1) + py * 35,
      z: st.camZ + (this.mobileZBoost || 0) - this.travelImpulse * (this.isMobile ? 210 : 280),
      fov: this.fov + this.travelImpulse * (this.isMobile ? 180 : 260),
      rotY: st.rotY + px * 0.08,
      rotX: st.rotX + py * 0.05,
      rotZ: st.rotZ + (this.mobileRotZOffset || 0) + this.travelImpulse * 0.1
    };

    this.drawBackground();

    this.ctx.save();
    this.ctx.globalCompositeOperation = 'source-over';

    for (let r = 0; r < this.ribbons.length; r++) {
      const rib = this.ribbons[r];

      // Aura volumétrica suave en la espina dorsal
      this.ctx.beginPath();
      let glowStarted = false;
      for (let i = 0; i <= rib.segments; i += 2) {
        const u = (i / rib.segments) * 2 - 1;
        const pt = this.getRibbonPoint(rib, u, 0, st.twistFactor);
        const p = this.project(pt.x, pt.y, pt.z, cam);
        if (!p) {
          glowStarted = false;
          continue;
        }
        if (!glowStarted) {
          this.ctx.moveTo(p.x, p.y);
          glowStarted = true;
        } else {
          this.ctx.lineTo(p.x, p.y);
        }
      }
      this.ctx.strokeStyle = 'rgba(26, 77, 255, 0.045)';
      this.ctx.lineWidth = 30;
      this.ctx.lineCap = 'round';
      this.ctx.stroke();

      // Hebras ultrafinas con difuminado exponencial al infinito
      for (let s = 0; s < rib.strands; s++) {
        const v = (s / (rib.strands - 1)) * 2 - 1;
        const edgeFactor = Math.abs(v);
        const rgb = this.getColorRGB(rib.palette, edgeFactor);
        const baseAlpha = 0.09 + Math.pow(edgeFactor, 2.6) * 0.34;

        const pts = [];
        for (let i = 0; i <= rib.segments; i++) {
          const u = (i / rib.segments) * 2 - 1;
          const pt = this.getRibbonPoint(rib, u, v, st.twistFactor);
          const p = this.project(pt.x, pt.y, pt.z, cam);
          if (!p) {
            pts.push(null);
            continue;
          }
          const endFade = Math.pow(Math.max(0, 1 - Math.abs(u)), 0.85);
          const depthFade = Math.exp(-Math.max(0, p.z - 420) * 0.00095);
          pts.push({
            x: p.x,
            y: p.y,
            alpha: baseAlpha * endFade * depthFade
          });
        }

        this.ctx.lineWidth = edgeFactor > 0.88 ? 0.95 : 0.52;
        const chunk = 5;
        for (let i = 0; i < pts.length - 1; i += chunk) {
          const pStart = pts[i];
          const midIdx = Math.min(i + Math.floor(chunk * 0.5), pts.length - 1);
          const pMid = pts[midIdx];
          if (!pStart || !pMid || pMid.alpha < 0.004) continue;

          this.ctx.strokeStyle = `rgba(${rgb}, ${pMid.alpha.toFixed(3)})`;
          this.ctx.beginPath();
          this.ctx.moveTo(pStart.x, pStart.y);

          const endIdx = Math.min(i + chunk, pts.length - 1);
          for (let k = i + 1; k <= endIdx; k++) {
            if (pts[k]) {
              this.ctx.lineTo(pts[k].x, pts[k].y);
            }
          }
          this.ctx.stroke();
        }
      }
    }

    // Partículas 3D viajando suavemente hacia la cámara
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];

      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z -= (pt.vz + this.travelImpulse * 860) * dt;

      if (pt.x > 1600) pt.x = -1600;
      if (pt.x < -1600) pt.x = 1600;
      if (pt.y > 700) pt.y = -700;
      if (pt.y < -700) pt.y = 700;
      if (pt.z < -650) pt.z = 1400;

      const proj = this.project(pt.x, pt.y, pt.z, cam);
      if (!proj) continue;

      const twinkle = 0.45 + 0.55 * Math.sin(this.elapsed * 2.0 + pt.phase);
      const depthFade = Math.exp(-Math.max(0, proj.z - 400) * 0.0012);
      const alpha = depthFade * twinkle * 0.78;
      if (alpha < 0.02) continue;

      this.ctx.fillStyle = pt.isLime
        ? `rgba(101, 163, 13, ${(alpha * 0.85).toFixed(3)})`
        : `rgba(26, 77, 255, ${(alpha * 0.68).toFixed(3)})`;

      this.ctx.beginPath();
      this.ctx.arc(proj.x, proj.y, Math.max(0.7, proj.scale * pt.size * 1.3), 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }
}
