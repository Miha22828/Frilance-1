document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector('.info__slider-track');
  const slides = document.querySelectorAll('.information');
  const dots = document.querySelectorAll('.info__dot');
  const burgerBtn = document.querySelector('.header__burger');
  const navLinks = document.querySelector('.header__navLinks');
  const overlay = document.querySelector('.sidebar-overlay');
  const scrollBtn = document.querySelector('.scroll-to-top');
  const body = document.body;

  let currentSlide = 0;
  let timer;
  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  let animationId = 0;

  if (!track || slides.length === 0) return;

  function getSlideWidth() {
    return track.parentElement.offsetWidth;
  }

  function updateSlider(index, animate = true) {
    currentSlide = index;
    currentTranslate = -currentSlide * getSlideWidth();
    prevTranslate = currentTranslate;
    
    track.style.transition = animate ? 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
    track.style.transform = `translateX(${currentTranslate}px)`;
    
    dots.forEach((dot, i) => {
      dot.classList.toggle('info__dot_active', i === currentSlide);
    });
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      const nextSlide = (currentSlide + 1) % slides.length;
      updateSlider(nextSlide);
    }, 4000);
  }

  function getPositionX(e) {
    return e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
  }

  function onStart(e) {
    isDragging = true;
    startX = getPositionX(e);
    clearInterval(timer);
    track.style.transition = 'none';
    track.style.cursor = 'grabbing';
    prevTranslate = currentTranslate;
    animationId = requestAnimationFrame(animation);
    track.style.userSelect = 'none';
  }

  function onMove(e) {
    if (!isDragging) return;
    const delta = getPositionX(e) - startX;
    currentTranslate = prevTranslate + delta;
  }

  function onEnd() {
    if (!isDragging) return;
    isDragging = false;
    cancelAnimationFrame(animationId);
    track.style.cursor = 'grab';
    track.style.userSelect = '';

    const slideWidth = getSlideWidth();
    const movedBy = currentTranslate - prevTranslate;
    
    const maxTranslate = 0;
    const minTranslate = -(slides.length - 1) * slideWidth;
    currentTranslate = Math.max(minTranslate, Math.min(maxTranslate, currentTranslate));

    if (movedBy < -50 && currentSlide < slides.length - 1) {
      currentSlide++;
    } else if (movedBy > 50 && currentSlide > 0) {
      currentSlide--;
    }

    updateSlider(currentSlide);
    startTimer();
  }

  function animation() {
    if (isDragging) {
      track.style.transform = `translateX(${currentTranslate}px)`;
      animationId = requestAnimationFrame(animation);
    }
  }

  track.addEventListener('mousedown', onStart);
  track.addEventListener('touchstart', onStart, { passive: true });
  window.addEventListener('mousemove', onMove);
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('mouseup', onEnd);
  window.addEventListener('touchend', onEnd);

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const index = parseInt(dot.dataset.index);
      updateSlider(index);
      startTimer();
    });
  });

  window.addEventListener('resize', () => {
    updateSlider(currentSlide, false);
  });

  track.style.cursor = 'grab';
  updateSlider(0);
  startTimer();

  if (burgerBtn && navLinks) {
    function openMenu() {
      navLinks.classList.add('active');
      overlay.classList.add('active');
      burgerBtn.classList.add('active');
      body.classList.add('body-lock');
    }
    
    function closeMenu() {
      navLinks.classList.remove('active');
      overlay.classList.remove('active');
      burgerBtn.classList.remove('active');
      body.classList.remove('body-lock');
    }
    
    burgerBtn.addEventListener('click', () => {
      if (navLinks.classList.contains('active')) {
        closeMenu();
      } else {
        openMenu();
      }
    });
    
    overlay.addEventListener('click', closeMenu);
    
    navLinks.querySelectorAll('.header__link').forEach(link => {
      link.addEventListener('click', closeMenu);
    });
  }

  if (scrollBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        scrollBtn.classList.add('visible');
      } else {
        scrollBtn.classList.remove('visible');
      }
    }, { passive: true });
    
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});