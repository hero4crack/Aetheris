import { FIREBASE_CONFIG, isFirebaseConfigured } from './firebase-config.js';
import { isAdminUser } from './admin.js';

const FIREBASE_VERSION = '10.14.1';

/**
 * Traduce códigos de error de Firebase Auth a mensajes claros en español.
 */
function translateAuthError(error) {
  const code = error?.code || '';
  const map = {
    'auth/invalid-email': 'El formato del correo electrónico no es válido.',
    'auth/user-disabled': 'Esta cuenta ha sido deshabilitada.',
    'auth/user-not-found': 'No existe una cuenta registrada con este correo.',
    'auth/wrong-password': 'La contraseña ingresada es incorrecta.',
    'auth/invalid-credential': 'Correo o contraseña incorrectos.',
    'auth/email-already-in-use': 'Este correo ya está registrado. Intenta iniciar sesión.',
    'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos antes de reintentar.',
    'auth/popup-closed-by-user': 'Cerraste la ventana de Google antes de completar el acceso.',
    'auth/cancelled-popup-request': 'Solicitud de acceso cancelada.',
    'auth/popup-blocked': 'Tu navegador bloqueó la ventana emergente. Redirigiendo a Google...',
    'auth/network-request-failed': 'Error de conexión. Verifica tu internet e intenta nuevamente.',
    'auth/operation-not-allowed': 'Este método de acceso aún no está habilitado en Firebase.'
  };
  return map[code] || error?.message || 'No se pudo completar la autenticación.';
}

/**
 * Gestor profesional de Autenticación (Google + Correo) y registro de pedidos en Cloud Firestore.
 */
export class AetherisAuthManager {
  constructor() {
    this.app = null;
    this.auth = null;
    this.db = null;
    this.firebaseAuthMod = null;
    this.firestoreMod = null;
    this.currentUser = null;
    this.pendingAction = null;
    this.authMode = 'login'; // 'login' | 'register'

    this.cacheDom();
    this.bindUiEvents();
    this.initFirebase();
  }

  cacheDom() {
    this.modal = document.getElementById('auth-modal');
    this.modalClose = document.getElementById('auth-modal-close');
    this.contextNotice = document.getElementById('auth-context-notice');
    this.statusBanner = document.getElementById('auth-status-banner');
    this.googleBtn = document.getElementById('auth-google-btn');
    this.form = document.getElementById('auth-email-form');
    this.nameGroup = document.getElementById('auth-name-group');
    this.nameInput = document.getElementById('auth-name');
    this.emailInput = document.getElementById('auth-email');
    this.passwordInput = document.getElementById('auth-password');
    this.submitBtn = document.getElementById('auth-submit-btn');
    this.forgotBtn = document.getElementById('auth-forgot-btn');
    this.tabButtons = Array.from(document.querySelectorAll('.auth-tab'));

    // Navbar & Mobile Drawer
    this.openAuthBtn = document.getElementById('open-auth-btn');
    this.mobileAuthBtn = document.getElementById('mobile-auth-btn');
    this.userMenuWrapper = document.getElementById('user-menu-wrapper');
    this.userChip = document.getElementById('user-chip');
    this.userDropdown = document.getElementById('user-dropdown');
    this.userDropdownRole = document.getElementById('user-dropdown-role');
    this.userDropdownEmail = document.getElementById('user-dropdown-email');
    this.userAvatar = document.getElementById('user-avatar');
    this.userNameEl = document.getElementById('user-display-name');
    this.logoutBtn = document.getElementById('logout-btn');
    this.mobileUserBox = document.getElementById('mobile-user-box');
    this.mobileUserName = document.getElementById('mobile-user-name');
    this.mobileLogoutBtn = document.getElementById('mobile-logout-btn');
    this.openAdminBtn = document.getElementById('open-admin-btn');
    this.mobileAdminBtn = document.getElementById('mobile-admin-btn');

    // Modal de confirmación de cierre de sesión
    this.logoutModal = document.getElementById('logout-modal');
    this.logoutModalClose = document.getElementById('logout-modal-close');
    this.logoutCancelBtn = document.getElementById('logout-cancel-btn');
    this.logoutConfirmBtn = document.getElementById('logout-confirm-btn');
    this.logoutUserEmail = document.getElementById('logout-user-email');
  }

  bindUiEvents() {
    this.openAuthBtn?.addEventListener('click', () => this.openModal());
    this.mobileAuthBtn?.addEventListener('click', () => {
      const mobileDrawer = document.getElementById('mobile-drawer');
      const navToggle = document.getElementById('nav-toggle');
      mobileDrawer?.setAttribute('hidden', '');
      navToggle?.setAttribute('aria-expanded', 'false');
      this.openModal();
    });

    this.modalClose?.addEventListener('click', () => this.closeModal());
    this.modal?.addEventListener('click', (e) => {
      if (e.target === this.modal) this.closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && !this.modal.hasAttribute('hidden')) {
        this.closeModal();
      }
      if (e.key === 'Escape' && this.logoutModal && !this.logoutModal.hasAttribute('hidden')) {
        this.closeLogoutModal();
      }
    });

    this.tabButtons.forEach((tab) => {
      tab.addEventListener('click', () => {
        this.setMode(tab.dataset.authTab === 'register' ? 'register' : 'login');
      });
    });

    this.googleBtn?.addEventListener('click', () => this.signInWithGoogle());

    this.form?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleEmailSubmit();
    });

    this.forgotBtn?.addEventListener('click', () => this.handlePasswordReset());

    this.logoutBtn?.addEventListener('click', () => {
      this.closeUserDropdown();
      this.openLogoutModal();
    });

    this.userChip?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleUserDropdown();
    });

    this.userDropdown?.addEventListener('click', (e) => {
      if (e.target.closest('.user-dropdown-item')) {
        this.closeUserDropdown();
      }
    });

    document.addEventListener('click', (e) => {
      if (
        this.userDropdown &&
        !this.userDropdown.hasAttribute('hidden') &&
        !this.userMenuWrapper?.contains(e.target)
      ) {
        this.closeUserDropdown();
      }
    });
    this.mobileLogoutBtn?.addEventListener('click', () => {
      const mobileDrawer = document.getElementById('mobile-drawer');
      const navToggle = document.getElementById('nav-toggle');
      mobileDrawer?.setAttribute('hidden', '');
      navToggle?.setAttribute('aria-expanded', 'false');
      this.openLogoutModal();
    });

    this.logoutModalClose?.addEventListener('click', () => this.closeLogoutModal());
    this.logoutCancelBtn?.addEventListener('click', () => this.closeLogoutModal());
    this.logoutModal?.addEventListener('click', (e) => {
      if (e.target === this.logoutModal) this.closeLogoutModal();
    });
    this.logoutConfirmBtn?.addEventListener('click', () => this.signOutUser());
  }

  async initFirebase() {
    if (!isFirebaseConfigured()) {
      this.updateUserUi(null);
      return;
    }

    try {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-auth.js`),
        import(`https://www.gstatic.com/firebasejs/${FIREBASE_VERSION}/firebase-firestore.js`)
      ]);

      this.firebaseAuthMod = authMod;
      this.firestoreMod = fsMod;
      this.app = appMod.initializeApp(FIREBASE_CONFIG);
      this.auth = authMod.getAuth(this.app);
      this.db = fsMod.getFirestore(this.app);

      authMod.getRedirectResult(this.auth).catch((err) => {
        if (err) this.showStatus(translateAuthError(err), 'error');
      });

      authMod.onAuthStateChanged(this.auth, (user) => {
        this.currentUser = user;
        this.updateUserUi(user);

        if (user && this.modal && !this.modal.hasAttribute('hidden') && !this.isRegistering) {
          this.closeModal();
        }

        if (user && typeof this.pendingAction === 'function' && !this.isRegistering) {
          const action = this.pendingAction;
          this.pendingAction = null;
          action(user);
        }
      });
    } catch (err) {
      console.error('Error al inicializar Firebase:', err);
    }
  }

  getCurrentUser() {
    return this.currentUser;
  }

  getDbContext() {
    if (!this.db || !this.firestoreMod || !this.currentUser) return null;
    return {
      db: this.db,
      firestoreMod: this.firestoreMod,
      user: this.currentUser
    };
  }

  requireAuthForOrder(onAuthenticated) {
    if (this.currentUser) {
      onAuthenticated(this.currentUser);
      return;
    }
    this.pendingAction = onAuthenticated;
    this.openModal(
      'Para finalizar y registrar tu pedido formal, inicia sesión con Google o tu correo electrónico.'
    );
  }

  setMode(mode) {
    this.authMode = mode;
    const isRegister = mode === 'register';

    this.tabButtons.forEach((tab) => {
      tab.classList.toggle('is-active', tab.dataset.authTab === mode);
    });

    if (this.nameGroup) {
      this.nameGroup.hidden = !isRegister;
    }
    if (this.nameInput) {
      this.nameInput.required = isRegister;
    }
    if (this.submitBtn) {
      this.submitBtn.textContent = isRegister ? 'Crear Cuenta' : 'Iniciar Sesión';
    }
    if (this.forgotBtn) {
      this.forgotBtn.hidden = isRegister;
    }
    this.clearStatus();
  }

  openModal(noticeText = '') {
    if (!this.modal) return;
    this.clearStatus();
    if (this.contextNotice) {
      if (noticeText) {
        this.contextNotice.textContent = noticeText;
        this.contextNotice.hidden = false;
      } else {
        this.contextNotice.hidden = true;
      }
    }

    if (!isFirebaseConfigured()) {
      this.showStatus(
        'Falta configurar las claves de Firebase en js/firebase-config.js para activar Google y Correo.',
        'error'
      );
    }

    this.modal.removeAttribute('hidden');
  }

  closeModal() {
    if (!this.modal) return;
    this.pendingAction = null;
    this.modal.setAttribute('hidden', '');
    this.clearStatus();
  }

  showStatus(message, type = 'error') {
    if (!this.statusBanner) return;
    this.statusBanner.textContent = message;
    this.statusBanner.classList.remove('is-error', 'is-success');
    this.statusBanner.classList.add(type === 'success' ? 'is-success' : 'is-error');
    this.statusBanner.hidden = false;
  }

  clearStatus() {
    if (!this.statusBanner) return;
    this.statusBanner.hidden = true;
    this.statusBanner.textContent = '';
  }

  setLoading(isLoading) {
    if (this.googleBtn) this.googleBtn.disabled = isLoading;
    if (this.submitBtn) this.submitBtn.disabled = isLoading;
  }

  async signInWithGoogle() {
    if (!this.auth || !this.firebaseAuthMod) {
      this.showStatus('Configura primero tus credenciales de Firebase en js/firebase-config.js.', 'error');
      return;
    }

    this.clearStatus();
    this.setLoading(true);
    try {
      const provider = new this.firebaseAuthMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await this.firebaseAuthMod.signInWithPopup(this.auth, provider);
    } catch (err) {
      if (err?.code === 'auth/popup-blocked') {
        try {
          const provider = new this.firebaseAuthMod.GoogleAuthProvider();
          await this.firebaseAuthMod.signInWithRedirect(this.auth, provider);
          return;
        } catch (redirectErr) {
          this.showStatus(translateAuthError(redirectErr), 'error');
        }
      } else {
        this.showStatus(translateAuthError(err), 'error');
      }
    } finally {
      this.setLoading(false);
    }
  }

  async handleEmailSubmit() {
    if (!this.auth || !this.firebaseAuthMod) {
      this.showStatus('Configura primero tus credenciales de Firebase en js/firebase-config.js.', 'error');
      return;
    }

    const email = this.emailInput?.value.trim() || '';
    const password = this.passwordInput?.value || '';
    const fullName = this.nameInput?.value.trim() || '';

    if (!email || !password) {
      this.showStatus('Ingresa tu correo electrónico y contraseña.', 'error');
      return;
    }

    if (this.authMode === 'register' && fullName.length < 2) {
      this.showStatus('Ingresa tu nombre completo o razón social.', 'error');
      return;
    }

    this.clearStatus();
    this.setLoading(true);

    try {
      if (this.authMode === 'register') {
        this.isRegistering = true;
        const cred = await this.firebaseAuthMod.createUserWithEmailAndPassword(
          this.auth,
          email,
          password
        );
        await this.firebaseAuthMod.updateProfile(cred.user, { displayName: fullName });
        try {
          await this.firebaseAuthMod.sendEmailVerification(cred.user);
        } catch {
          // No bloqueamos el acceso si el envío de verificación falla
        }
        this.isRegistering = false;
        this.currentUser = this.auth.currentUser;
        this.updateUserUi(this.currentUser);
        const pending = this.pendingAction;
        this.closeModal();
        if (typeof pending === 'function') {
          pending(this.currentUser);
        }
      } else {
        await this.firebaseAuthMod.signInWithEmailAndPassword(this.auth, email, password);
      }
    } catch (err) {
      this.isRegistering = false;
      this.showStatus(translateAuthError(err), 'error');
    } finally {
      this.setLoading(false);
    }
  }

  async handlePasswordReset() {
    if (!this.auth || !this.firebaseAuthMod) {
      this.showStatus('Configura primero tus credenciales de Firebase en js/firebase-config.js.', 'error');
      return;
    }

    const email = this.emailInput?.value.trim() || '';
    if (!email) {
      this.showStatus('Escribe tu correo electrónico arriba para enviarte el enlace de recuperación.', 'error');
      return;
    }

    this.clearStatus();
    this.setLoading(true);
    try {
      await this.firebaseAuthMod.sendPasswordResetEmail(this.auth, email);
      this.showStatus(
        'Te enviamos un enlace de recuperación a tu correo electrónico. Revisa tu bandeja o spam.',
        'success'
      );
    } catch (err) {
      this.showStatus(translateAuthError(err), 'error');
    } finally {
      this.setLoading(false);
    }
  }

  openLogoutModal() {
    if (!this.logoutModal) return;
    if (this.logoutUserEmail) {
      this.logoutUserEmail.textContent =
        this.currentUser?.email || this.currentUser?.displayName || 'tu cuenta';
    }
    this.logoutModal.removeAttribute('hidden');
  }

  closeLogoutModal() {
    if (!this.logoutModal) return;
    this.logoutModal.setAttribute('hidden', '');
  }

  async signOutUser() {
    if (!this.auth || !this.firebaseAuthMod) return;
    if (this.logoutConfirmBtn) this.logoutConfirmBtn.disabled = true;
    try {
      this.pendingAction = null;
      await this.firebaseAuthMod.signOut(this.auth);
      this.closeLogoutModal();
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    } finally {
      if (this.logoutConfirmBtn) this.logoutConfirmBtn.disabled = false;
    }
  }

  toggleUserDropdown() {
    if (!this.userDropdown || !this.userChip) return;
    const isHidden = this.userDropdown.hasAttribute('hidden');
    if (isHidden) {
      this.userDropdown.removeAttribute('hidden');
      this.userChip.setAttribute('aria-expanded', 'true');
    } else {
      this.closeUserDropdown();
    }
  }

  closeUserDropdown() {
    if (!this.userDropdown || !this.userChip) return;
    this.userDropdown.setAttribute('hidden', '');
    this.userChip.setAttribute('aria-expanded', 'false');
  }

  updateUserUi(user) {
    const isLoggedIn = Boolean(user);
    const displayName = user?.displayName || user?.email?.split('@')[0] || 'Cliente';
    const shortName = displayName.split(' ')[0];

    if (this.openAuthBtn) this.openAuthBtn.hidden = isLoggedIn;
    if (this.mobileAuthBtn) this.mobileAuthBtn.hidden = isLoggedIn;

    if (this.userMenuWrapper) this.userMenuWrapper.hidden = !isLoggedIn;
    if (this.mobileUserBox) this.mobileUserBox.hidden = !isLoggedIn;
    if (!isLoggedIn) this.closeUserDropdown();

    const isAdmin = isLoggedIn && isAdminUser(user);
    if (this.openAdminBtn) this.openAdminBtn.hidden = !isAdmin;
    if (this.mobileAdminBtn) this.mobileAdminBtn.hidden = !isAdmin;
    const adminSection = document.getElementById('admin');
    if (adminSection) {
      adminSection.hidden = !isAdmin;
      if (!isAdmin) {
        document.dispatchEvent(new CustomEvent('aetheris:admin-exit'));
      }
    }

    const portalSection = document.getElementById('portal');
    if (portalSection) {
      portalSection.hidden = !isLoggedIn;
      if (!isLoggedIn) {
        document.dispatchEvent(new CustomEvent('aetheris:portal-exit'));
      }
    }

    if (isLoggedIn) {
      if (this.userNameEl) this.userNameEl.textContent = shortName;
      if (this.mobileUserName) this.mobileUserName.textContent = displayName;
      if (this.userDropdownRole) {
        this.userDropdownRole.textContent = isAdmin ? 'Administrador' : 'Cuenta Cliente';
      }
      if (this.userDropdownEmail) {
        this.userDropdownEmail.textContent = user.email || '';
      }
      if (this.userAvatar) {
        if (user.photoURL) {
          this.userAvatar.innerHTML = `<img src="${user.photoURL}" alt="${shortName}" referrerpolicy="no-referrer" />`;
        } else {
          this.userAvatar.textContent = shortName.charAt(0).toUpperCase();
        }
      }
    }
  }

  /**
   * Guarda el pedido/cotización en Cloud Firestore vinculado al usuario autenticado.
   */
  async saveOrderToFirestore(orderData) {
    if (!this.db || !this.firestoreMod || !this.currentUser) return null;

    try {
      const colRef = this.firestoreMod.collection(this.db, 'orders');
      const docRef = await this.firestoreMod.addDoc(colRef, {
        ...orderData,
        userId: this.currentUser.uid,
        userEmail: this.currentUser.email || '',
        userName: this.currentUser.displayName || '',
        status: 'pendiente',
        createdAt: this.firestoreMod.serverTimestamp()
      });
      return docRef.id;
    } catch (err) {
      console.warn('No se pudo guardar en Firestore (continuando con WhatsApp):', err);
      return null;
    }
  }
}
