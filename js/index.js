document.addEventListener("DOMContentLoaded", () => {
  const track = document.querySelector('.info__slider-track');
  const slides = document.querySelectorAll('.information');
  const dots = document.querySelectorAll('.info__dot');
  
  let currentSlide = 0;
  let timer;
  
  let isDragging = false;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;
  let animationId = 0;

  track.addEventListener('dragstart', (e) => e.preventDefault());

  function getSlideWidth() {
    return track.parentElement.offsetWidth;
  }

  function updateSlider(index, animate = true) {
    currentSlide = index;
    currentTranslate = -currentSlide * getSlideWidth();
    prevTranslate = currentTranslate;
    
    track.style.transition = animate ? 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)' : 'none';
    track.style.transform = `translateX(${currentTranslate}px)`;
    
    dots.forEach(dot => dot.classList.remove('info__dot_active'));
    if (dots[currentSlide]) dots[currentSlide].classList.add('info__dot_active');
  }

  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      updateSlider((currentSlide + 1) % slides.length);
    }, 4000);
  }

  function getPositionX(event) {
    return event.type.includes('mouse') ? event.clientX : event.touches[0].clientX;
  }

  function onStart(event) {
    isDragging = true;
    startX = getPositionX(event);
    clearInterval(timer);
    track.style.transition = 'none';
    track.style.cursor = 'grabbing';
    prevTranslate = currentTranslate;
    animationId = requestAnimationFrame(animation);
  }

  function onMove(event) {
    if (!isDragging) return;
    const currentX = getPositionX(event);
    currentTranslate = prevTranslate + (currentX - startX);
  }

  function onEnd() {
    if (!isDragging) return;
    isDragging = false;
    cancelAnimationFrame(animationId);
    track.style.cursor = 'grab';

    const movedBy = currentTranslate - prevTranslate;
    if (movedBy < -50 && currentSlide < slides.length - 1) currentSlide++;
    else if (movedBy > 50 && currentSlide > 0) currentSlide--;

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
    dot.addEventListener('click', (e) => {
      updateSlider(parseInt(e.target.dataset.index));
      startTimer();
    });
  });

  window.addEventListener('resize', () => updateSlider(currentSlide, false));

  track.style.cursor = 'grab';
  updateSlider(0);
  startTimer();

  const scrollBtn = document.querySelector('.scroll-to-top');
  if (scrollBtn) {
    window.addEventListener('scroll', () => {
      scrollBtn.classList.toggle('visible', window.scrollY > 300);
    });

    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});