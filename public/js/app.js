/**
 * FinTrack - Core Application Controller
 * Handles Theme Switching, Mobile Sidebar, Header Dropdown, and Auth State Wiring
 */

document.addEventListener('DOMContentLoaded', () => {
  FinTrackApp.init();
});

const FinTrackApp = {
  currentUser: null,
  userProfile: null,

  init() {
    this.initTheme();
    this.initSidebar();
    this.initAuthObserver();
    this.highlightActiveNavLink();
  },

  /**
   * Theme Engine: Light/Dark Mode
   */
  initTheme() {
    const savedTheme = localStorage.getItem('fintrack_theme') || 
                       (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    this.applyTheme(savedTheme);

    const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
    themeToggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(newTheme);
      });
    });
  },

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fintrack_theme', theme);
    
    // Update theme toggle icons
    const icons = document.querySelectorAll('.theme-toggle-btn i');
    icons.forEach(icon => {
      icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    });

    // Notify chart updates if Analytics page is active
    if (typeof FinTrackAnalytics !== 'undefined' && FinTrackAnalytics.updateChartThemes) {
      FinTrackAnalytics.updateChartThemes(theme);
    }
  },

  /**
   * Mobile Sidebar Drawer & Overlay
   */
  initSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const toggleBtn = document.querySelector('.sidebar-toggle-btn');
    
    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
      });

      // Close sidebar when clicking outside on mobile
      document.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024 && 
            !sidebar.contains(e.target) && 
            !toggleBtn.contains(e.target) && 
            sidebar.classList.contains('open')) {
          sidebar.classList.remove('open');
        }
      });
    }
  },

  /**
   * Auth state observer setup
   */
  initAuthObserver() {
    if (typeof FinTrackAuth !== 'undefined') {
      FinTrackAuth.requireAuth();
      FinTrackAuth.onAuthStateChanged(async (user) => {
        this.currentUser = user;
        if (user) {
          this.userProfile = await FinTrackDB.getUserProfile(user.uid);
          this.updateUserUI(user, this.userProfile);
        }
      });
    }
  },

  updateUserUI(user, profile) {
    const userNameElements = document.querySelectorAll('.user-display-name');
    const userEmailElements = document.querySelectorAll('.user-display-email');
    const userAvatarElements = document.querySelectorAll('.user-avatar-img');

    const name = (profile && profile.displayName) || user.displayName || user.email.split('@')[0];
    const email = user.email || (profile && profile.email) || '';
    const photoURL = (profile && profile.photoURL) || user.photoURL || '';

    userNameElements.forEach(el => el.textContent = name);
    userEmailElements.forEach(el => el.textContent = email);

    userAvatarElements.forEach(el => {
      if (photoURL) {
        el.src = photoURL;
        el.style.display = 'block';
      }
    });
  },

  /**
   * Highlight current page link in sidebar nav
   */
  highlightActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-item a');
    
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && currentPath.endsWith(href.replace('../pages/', '').replace('./', ''))) {
        link.parentElement.classList.add('active');
      } else {
        link.parentElement.classList.remove('active');
      }
    });
  }
};
