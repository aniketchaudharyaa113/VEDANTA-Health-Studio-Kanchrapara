(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dialog = document.getElementById('admission-dialog');
  const planSelect = document.getElementById('dialog-plan-select');
  const admissionForm = document.getElementById('admission-form');
  const admissionSuccess = document.getElementById('admission-success');
  const successSummary = document.getElementById('success-summary');
  const whatsappLink = document.getElementById('whatsapp-link');

  // 1. Pre-fill plan when clicking a specific pricing card CTA
  document.querySelectorAll('[data-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPlan = btn.getAttribute('data-plan');
      if (!planSelect || !targetPlan) return;
      for (const option of planSelect.options) {
        if (option.value.startsWith(targetPlan.split(' ')[0])) {
          option.selected = true;
          break;
        }
      }
    });
  });

  // Reset modal form state when closed
  if (dialog) {
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      if (admissionForm && admissionSuccess) {
        admissionForm.hidden = false;
        admissionSuccess.hidden = true;
      }
    });
  }

  // 2. Progressive-enhancement fallback for Invoker Commands (command / commandfor)
  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('button[command][commandfor]');
      if (!trigger) return;
      const target = document.getElementById(trigger.getAttribute('commandfor'));
      if (!target || typeof target.showModal !== 'function') return;

      const cmd = trigger.getAttribute('command');
      if (cmd === 'show-modal') {
        target.showModal();
      } else if (cmd === 'close') {
        target.close();
      }
    });
  }

  // 3. Fallback for <dialog closedby="any"> light-dismiss
  if (dialog && !('closedBy' in HTMLDialogElement.prototype)) {
    const isOutsideDialog = (e, el) => {
      const r = el.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutsideDialog(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutsideDialog(e, dialog)) {
        dialog.close();
      }
    });
  }

  // 4. Shrinking header fallback for browsers without CSS scroll-driven animations
  const header = document.getElementById('site-header');
  if (header && !CSS.supports('(animation-timeline: scroll()) and (animation-range: 0% 100%)')) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 5. Scroll reveal fallback via IntersectionObserver when view() timeline is unsupported
  if (
    !prefersReducedMotion &&
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)')
  ) {
    const revealEls = document.querySelectorAll('.reveal');
    revealEls.forEach((el) => el.classList.add('reveal-fallback'));

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 6. Pointer-tracked crystal sheen on cards
  if (!prefersReducedMotion) {
    document.querySelectorAll('[data-crystal]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', `${x.toFixed(1)}%`);
        card.style.setProperty('--my', `${y.toFixed(1)}%`);
      });
    });
  }

  // 7. Interactive program category filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const programCards = document.querySelectorAll('.program-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      programCards.forEach((card) => {
        const match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.hidden = !match;
      });
    });
  });

  // 8. Mobile navigation drawer toggle
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        menuBtn.setAttribute('aria-expanded', 'false');
        mobileNav.hidden = true;
      });
    });
  }

  // 9. Interactive Transformation Plan Finder (Q&A Quiz)
  const quizState = { goal: 'weight-loss', days: '4-5', style: 'floor' };
  const resultTitle = document.getElementById('result-title');
  const resultDesc = document.getElementById('result-desc');
  const resultTags = document.getElementById('result-tags');
  const finderCtaBtn = document.getElementById('finder-cta-btn');

  const updateFinderResult = () => {
    if (!resultTitle || !resultDesc || !resultTags || !finderCtaBtn) return;

    let planName = '6 Months Transformation Plan (₹4,999/-)';
    let dataPlan = '6 Months – ₹4,999/-';
    let desc = '';
    const tags = [];

    if (quizState.goal === 'transform' || quizState.days === '6') {
      planName = '12 Months Complete Transformation (₹7,499/-)';
      dataPlan = '12 Months – ₹7,499/-';
      desc =
        'You’re ready for a full lifestyle shift! Lock in ~₹625/month for a full year of strength, conditioning, and steady progress without interruptions.';
    } else if (quizState.days === '3' && quizState.goal !== 'weight-loss') {
      planName = '3 Months Starter Kickoff (₹2,999/-)';
      dataPlan = '3 Months – ₹2,999/-';
      desc =
        'Three focused sessions a week is the sweet spot to build consistency, boost energy, and fall in love with training.';
    } else {
      desc =
        'A 4–5 day weekly mix of strength training, metabolic conditioning, and guided diet splits gives your body enough time to shed stubborn fat while building lean tone.';
    }

    if (quizState.goal === 'weight-loss') tags.push('Weight Loss & Diet', 'Cardio & Turf');
    if (quizState.goal === 'strength') tags.push('Strength & Gym Floor', 'Progressive Overload');
    if (quizState.goal === 'wellness') tags.push('Yoga & Mobility', 'Zumba & Bollywood');
    if (quizState.goal === 'transform') tags.push('Full Studio Access', 'Diet Consultation');

    if (quizState.style === 'pt') tags.push('1-on-1 Personal Training');
    else if (quizState.style === 'group') tags.push('Zumba & CrossFit Energy');
    else tags.push('General Trainer Support');

    resultTitle.textContent = planName;
    resultDesc.textContent = desc;
    resultTags.innerHTML = tags.map((t) => `<span class="crystal-pill">${t}</span>`).join('');
    finderCtaBtn.textContent = `Lock In ${dataPlan}`;
    finderCtaBtn.setAttribute('data-plan', dataPlan);
  };

  document.querySelectorAll('.quiz-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const group = chip.getAttribute('data-quiz');
      const val = chip.getAttribute('data-value');
      if (!group || !val) return;
      quizState[group] = val;

      document.querySelectorAll(`.quiz-chip[data-quiz="${group}"]`).forEach((btn) => {
        btn.classList.toggle('is-selected', btn === chip);
      });
      updateFinderResult();
    });
  });

  // 10. Instant BMI & Goal Check
  const bmiForm = document.getElementById('bmi-form');
  const bmiHeight = document.getElementById('bmi-height');
  const bmiWeight = document.getElementById('bmi-weight');
  const bmiValue = document.getElementById('bmi-value');
  const bmiCategory = document.getElementById('bmi-category');
  const bmiAdvice = document.getElementById('bmi-advice');

  if (bmiForm && bmiHeight && bmiWeight && bmiValue && bmiCategory && bmiAdvice) {
    bmiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const hMeters = Number(bmiHeight.value) / 100;
      const wKg = Number(bmiWeight.value);
      if (!hMeters || !wKg) return;

      const bmi = wKg / (hMeters * hMeters);
      bmiValue.textContent = bmi.toFixed(1);

      if (bmi < 18.5) {
        bmiCategory.textContent = 'Underweight';
        bmiAdvice.textContent =
          'Focus on progressive Strength Training + high-protein Diet Consultation to build lean muscle safely.';
      } else if (bmi < 25) {
        bmiCategory.textContent = 'Healthy Range';
        bmiAdvice.textContent =
          'Great baseline! Pair 4 days of Strength Training with CrossFit or Yoga to build lean muscle and stamina.';
      } else if (bmi < 30) {
        bmiCategory.textContent = 'Overweight';
        bmiAdvice.textContent =
          'Our Weight Loss + Zumba + Strength combo (with Diet Consultation) is ideal for steady, sustainable fat loss.';
      } else {
        bmiCategory.textContent = 'High Priority';
        bmiAdvice.textContent =
          'Start with low-impact Gym Ball, Yoga, and guided Personal Training—we’ll help you transform step by step!';
      }
    });
  }

  // 11. Admission Inquiry Form -> Instant WhatsApp / Call summary
  if (admissionForm && admissionSuccess && successSummary && whatsappLink) {
    admissionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(admissionForm);
      const name = String(data.get('name') || '').trim();
      const phone = String(data.get('phone') || '').trim();
      const plan = String(data.get('plan') || '');
      const goal = String(data.get('goal') || '');

      const message =
        `Hi Vedanta Health Studio Kanchrapara! I would like to inquire about admission.\n` +
        `Name: ${name}\nPhone: ${phone}\nPlan: ${plan}\nGoal: ${goal}`;

      whatsappLink.href = `https://wa.me/918100478230?text=${encodeURIComponent(message)}`;
      successSummary.textContent = `Thank you, ${name}! Your ${plan} inquiry is ready. Tap below to send it directly to Vedanta Health Studio on WhatsApp or call 81004 78230.`;

      admissionForm.hidden = true;
      admissionSuccess.hidden = false;
    });
  }

  // 12. Staggered hero line reveal fallback when sibling-index() is unsupported
  if (!CSS.supports('animation-delay: calc(sibling-index() * 0.1s)')) {
    const heroStagger = document.getElementById('hero-stagger');
    if (heroStagger) {
      [...heroStagger.children].forEach((line, idx) => {
        line.style.setProperty('--sibling-index', idx + 1);
      });
    }
  }

  // 13. Custom glow cursor with hover scale
  const cursor = document.getElementById('custom-cursor');
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  if (cursor && !isTouchDevice && !prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        cursor.style.setProperty('--cx', `${e.clientX}px`);
        cursor.style.setProperty('--cy', `${e.clientY}px`);
        cursor.classList.add('is-active');
        const hoverTarget = e.target.closest('a, button, summary, input, select, [data-tilt]');
        cursor.classList.toggle('is-hovering', Boolean(hoverTarget));
      },
      { passive: true }
    );
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));
  }

  // 14. 3D tilt perspective on pricing cards
  if (!prefersReducedMotion && !isTouchDevice) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--rx', `${(-py * 9).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(px * 9).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  // 15. Animated counters on scroll into view
  const counterEls = document.querySelectorAll('[data-count]');
  if (counterEls.length && !prefersReducedMotion) {
    const animateCounter = (el) => {
      const target = Number(el.getAttribute('data-count'));
      const suffix = el.getAttribute('data-suffix') || '';
      if (!Number.isFinite(target)) return;
      const duration = 1100;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => counterObserver.observe(el));
  }

  // 16. Auto-scroll studio reel pause/play control (WCAG 2.2.2)
  const reelViewport = document.getElementById('studio-reel');
  const reelToggle = document.getElementById('reel-toggle');
  if (reelViewport && reelToggle) {
    reelToggle.addEventListener('click', () => {
      const paused = reelViewport.classList.toggle('is-paused');
      reelToggle.textContent = paused ? 'Play Reel' : 'Pause Reel';
    });
  }

  // 16.4. Hero athlete image switcher button
  const heroPhotoImg = document.getElementById('hero-photo-img');
  const heroPhotoNext = document.getElementById('hero-photo-next');
  const heroPhotoLabel = document.getElementById('hero-photo-label');
  if (heroPhotoImg && heroPhotoNext && heroPhotoLabel) {
    const heroPhotos = [
      {
        src: 'assets/hero-lifter.jpg',
        alt: 'Focused female athlete performing a barbell deadlift in a bright, sunlit crystal-clean fitness studio',
        label: '1 / 2 · Next Athlete',
      },
      {
        src: 'assets/hero-male-pulldown.jpg',
        alt: 'Focused male athlete performing lat pulldowns in a bright, sunlit crystal-clean fitness studio',
        label: '2 / 2 · Next Athlete',
      },
    ];
    let heroIdx = 0;

    heroPhotoNext.addEventListener('click', () => {
      heroIdx = (heroIdx + 1) % heroPhotos.length;
      const item = heroPhotos[heroIdx];
      heroPhotoImg.src = item.src;
      heroPhotoImg.alt = item.alt;
      heroPhotoLabel.textContent = item.label;
    });
  }

  // 16.5. Studio video Next-tap / tab switcher
  const studioVideo = document.getElementById('studio-video');
  const nextVideoBtn = document.getElementById('next-video-btn');
  const videoTabs = document.querySelectorAll('.video-tab');
  if (studioVideo && nextVideoBtn && videoTabs.length) {
    const videos = [
      { src: 'assets/studio-tour.mp4', poster: 'assets/studio-reception.jpg' },
      { src: 'assets/studio-workout-2.mp4', poster: 'assets/studio-floor-1.jpg' },
      { src: 'assets/studio-ladies-3.mp4', poster: 'assets/vedanta-facilities.jpg' },
      { src: 'assets/studio-lifestyle-4.mp4', poster: 'assets/studio-equipment.jpg' },
      { src: 'assets/studio-journey-5.mp4', poster: 'assets/studio-community.jpg' },
      { src: 'assets/studio-wellness-6.mp4', poster: 'assets/vedanta-wellness-home.jpg' },
    ];
    let currentVideoIdx = 0;

    const switchVideo = (idx) => {
      currentVideoIdx = (idx + videos.length) % videos.length;
      const item = videos[currentVideoIdx];
      studioVideo.src = item.src;
      studioVideo.poster = item.poster;
      studioVideo.load();
      studioVideo.play().catch(() => {});

      videoTabs.forEach((tab, i) => {
        const active = i === currentVideoIdx;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    };

    nextVideoBtn.addEventListener('click', () => {
      switchVideo(currentVideoIdx + 1);
    });

    videoTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.getAttribute('data-video-index'));
        if (Number.isFinite(idx)) switchVideo(idx);
      });
    });
  }

  // 17. Interactive Leaflet map (static, zero backend)
  const mapEl = document.getElementById('studio-map');
  if (mapEl && typeof window.L !== 'undefined') {
    const lat = 22.9502268;
    const lng = 88.4358974;
    const map = window.L.map(mapEl, { scrollWheelZoom: false }).setView([lat, lng], 16);

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const pinIcon = window.L.divIcon({
      className: 'vedanta-map-pin',
      html: '<span class="vedanta-pin-dot"></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -12],
    });

    window.L.marker([lat, lng], { icon: pinIcon })
      .addTo(map)
      .bindPopup(
        '<strong>Vedanta Health Studio Kanchrapara</strong><br>Jora Mandir, 244/A, KGR Path, Halisahar<br><a href="https://www.google.com/maps/place/VEDANTA+HEALTH+STUDIO+KANCHRAPARA/@22.9502268,88.4333171,17z/data=!4m14!1m7!3m6!1s0x39f895639e4773a1:0xb271c4120aa230c8!2sVEDANTA+HEALTH+STUDIO+KANCHRAPARA!8m2!3d22.9502268!4d88.4358974!16s%2Fg%2F11t9nr1qmk!3m5!1s0x39f895639e4773a1:0xb271c4120aa230c8!8m2!3d22.9502268!4d88.4358974!16s%2Fg%2F11t9nr1qmk?entry=ttu" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>'
      )
      .openPopup();
  }
})();
