document.addEventListener('DOMContentLoaded', () => {
  const slides = document.querySelectorAll('.slide');
  const totalSlides = slides.length;
  let currentSlide = 0;

  // DOM Elements
  const currentNumEl = document.getElementById('currentNum');
  const totalNumEl = document.getElementById('totalNum');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const progressBar = document.getElementById('progressBar');
  
  // Hamburger Index elements
  const menuToggle = document.getElementById('menuToggle');
  const sidebarMenu = document.getElementById('sidebarMenu');
  const menuItems = document.querySelectorAll('.menu-item');

  // Initialize display count
  if (totalNumEl) {
    totalNumEl.textContent = String(totalSlides).padStart(2, '0');
  }

  // Handle slide animations reset on change
  const triggerSlideAnimations = (index) => {
    // Slide transition animation triggers
  };

  // Main navigation function
  const goToSlide = (index) => {
    if (index < 0 || index >= totalSlides) return;

    currentSlide = index;

    // Apply active/past classes
    slides.forEach((slide, idx) => {
      slide.classList.remove('active', 'past');
      if (idx === currentSlide) {
        slide.classList.add('active');
      } else if (idx < currentSlide) {
        slide.classList.add('past');
      }
    });

    // Update Active Class in Sidebar Index Menu
    menuItems.forEach((item, idx) => {
      if (idx === currentSlide) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update Counter UI
    if (currentNumEl) {
      currentNumEl.textContent = String(currentSlide + 1).padStart(2, '0');
    }

    // Update button disabled state
    if (prevBtn) prevBtn.disabled = currentSlide === 0;
    if (nextBtn) nextBtn.disabled = currentSlide === totalSlides - 1;

    // Update Progress Bar
    if (progressBar) {
      const percentage = (currentSlide / (totalSlides - 1)) * 100;
      progressBar.style.width = `${percentage}%`;
    }

    // Re-trigger slide specific visual animations
    triggerSlideAnimations(currentSlide);
  };

  // Sidebar Menu Interaction
  if (menuToggle && sidebarMenu) {
    menuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebarMenu.classList.toggle('open');
    });

    // Close sidebar on clicking outside
    document.addEventListener('click', (e) => {
      if (sidebarMenu.classList.contains('open') && 
          !sidebarMenu.contains(e.target) && 
          e.target !== menuToggle && 
          !menuToggle.contains(e.target)) {
        sidebarMenu.classList.remove('open');
      }
    });
  }

  // Jump to slide on index item click
  menuItems.forEach((item) => {
    item.addEventListener('click', () => {
      const targetIndex = parseInt(item.getAttribute('data-slide'), 10);
      goToSlide(targetIndex);
      if (sidebarMenu) {
        sidebarMenu.classList.remove('open');
      }
    });
  });

  // Nav Button Events
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToSlide(currentSlide - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      goToSlide(currentSlide + 1);
    });
  }

  // Keyboard Event Handlers (compatible with standard remote clickers / presenters)
  document.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
      case 'PageDown':
      case 'Space':
      case ' ':
      case 'Enter':
        if (currentSlide < totalSlides - 1) {
          e.preventDefault(); // Prevent default browser scrolling
          goToSlide(currentSlide + 1);
        }
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
      case 'PageUp':
      case 'Backspace':
        if (currentSlide > 0) {
          e.preventDefault(); // Prevent default browser scrolling
          goToSlide(currentSlide - 1);
        }
        break;
    }
  });

  // Touch Swipe Gesture Support
  let touchStartX = 0;
  let touchEndX = 0;

  document.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  const handleSwipe = () => {
    const swipeThreshold = 50; // Minimum swipe distance in px
    const deltaX = touchEndX - touchStartX;

    if (deltaX < -swipeThreshold) {
      // Swiped left -> Go next
      if (currentSlide < totalSlides - 1) {
        goToSlide(currentSlide + 1);
      }
    } else if (deltaX > swipeThreshold) {
      // Swiped right -> Go previous
      if (currentSlide > 0) {
        goToSlide(currentSlide - 1);
      }
    }
  };

  // --- FULLSCREEN INTERACTION SYSTEM ---
  const fullscreenToggle = document.getElementById('fullscreenToggle');
  if (fullscreenToggle) {
    fullscreenToggle.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().then(() => {
          updateFullscreenButton(true);
        }).catch(err => {
          console.error(`Error requesting full-screen: ${err.message}`);
        });
      } else {
        document.exitFullscreen().then(() => {
          updateFullscreenButton(false);
        });
      }
    });

    // Listen to changes to update icon dynamically (handles ESC exits)
    document.addEventListener('fullscreenchange', () => {
      const isFullscreen = !!document.fullscreenElement;
      updateFullscreenButton(isFullscreen);
    });

    const updateFullscreenButton = (isFullscreen) => {
      const iconPath = fullscreenToggle.querySelector('path');
      if (isFullscreen) {
        // Exit Fullscreen Icon
        iconPath.setAttribute('d', 'M4 14h6v6M20 10h-6V4M14 20v-6h6M10 4v6H4');
        fullscreenToggle.setAttribute('aria-label', 'Salir de pantalla completa');
      } else {
        // Enter Fullscreen Icon
        iconPath.setAttribute('d', 'M15 3h6v6M9 21H3v-6M21 15v6h-6M3 9V3h6');
        fullscreenToggle.setAttribute('aria-label', 'Pantalla completa');
      }
    };
  }

  // --- THEME SWAPPER SYSTEM (DARK MODE) ---
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    const moonIcon = themeToggle.querySelector('.moon-icon');
    const sunIcon = themeToggle.querySelector('.sun-icon');
    
    // Check localStorage or system preference
    let activeTheme = localStorage.getItem('theme');
    if (!activeTheme) {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      activeTheme = prefersDark ? 'dark' : 'light';
    }
    
    const setTheme = (theme) => {
      activeTheme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
      
      if (theme === 'dark') {
        if (moonIcon) moonIcon.style.display = 'none';
        if (sunIcon) sunIcon.style.display = 'block';
      } else {
        if (moonIcon) moonIcon.style.display = 'block';
        if (sunIcon) sunIcon.style.display = 'none';
      }
    };
    
    // Initialize
    setTheme(activeTheme);
    
    themeToggle.addEventListener('click', () => {
      const nextTheme = activeTheme === 'light' ? 'dark' : 'light';
      setTheme(nextTheme);
    });
  }

  // Initial render setup
  goToSlide(currentSlide);
});
