// Site behavior. Loaded with defer so all page markup is available.
const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typeof document !== 'undefined') {
  document.documentElement.classList.add('js');
  initializePageScrollbar();
  initializeMobileNavigation();
  initializeNavigationScrollState();
  initializeHeroBrand();
  initializeScrollReveals();
  initializeLevelCounter();
  initializeHeroMotion();
  initializeHeaderGlow();
  initializeBrandHover();
  initializeGallery();
  initializeFaqAccordion();
  initializePatchNotes();
}

function initializePageScrollbar() {
  const page = document.scrollingElement;
  if (!page) return;

  const bar = document.createElement('div');
  bar.className = 'page-scrollbar';
  bar.tabIndex = 0;
  document.body.id ||= 'site-page';
  bar.setAttribute('role', 'scrollbar');
  bar.setAttribute('aria-label', 'Page scroll position');
  bar.setAttribute('aria-controls', document.body.id);
  bar.setAttribute('aria-orientation', 'vertical');
  bar.setAttribute('aria-valuemin', '0');
  bar.setAttribute('aria-valuemax', '100');
  bar.innerHTML = '<div class="page-scrollbar__track"><div class="page-scrollbar__thumb"></div></div>';
  const track = bar.firstElementChild;
  const thumb = track.firstElementChild;
  document.body.append(bar);
  page.classList.add('has-page-scrollbar');

  let maxScroll = 0;
  let thumbHeight = 0;
  let thumbTravel = 0;
  let dragOffset = 0;

  function updateThumb() {
    const progress = maxScroll ? Math.min(1, Math.max(0, page.scrollTop / maxScroll)) : 0;
    thumb.style.transform = `translateY(${progress * thumbTravel}px)`;
    bar.setAttribute('aria-valuenow', String(Math.round(progress * 100)));
  }

  function measure() {
    maxScroll = page.scrollHeight - page.clientHeight;
    bar.hidden = maxScroll <= 0;
    const trackHeight = track.clientHeight;
    thumbHeight = Math.min(trackHeight, Math.max(36, trackHeight * page.clientHeight / page.scrollHeight));
    thumbTravel = trackHeight - thumbHeight;
    thumb.style.height = thumbHeight + 'px';
    updateThumb();
  }

  function scrollToPointer(event) {
    if (!thumbTravel) return;
    const offset = event.clientY - track.getBoundingClientRect().top - dragOffset;
    const progress = Math.min(1, Math.max(0, offset / thumbTravel));
    window.scrollTo({ top: progress * maxScroll, behavior: 'instant' });
  }

  bar.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || !thumbTravel) return;
    event.preventDefault();
    bar.setPointerCapture(event.pointerId);
    dragOffset = event.target === thumb ? event.clientY - thumb.getBoundingClientRect().top : thumbHeight / 2;
    bar.classList.add('is-dragging');
    scrollToPointer(event);
  });
  bar.addEventListener('pointermove', (event) => {
    if (bar.hasPointerCapture(event.pointerId)) scrollToPointer(event);
  });
  bar.addEventListener('lostpointercapture', () => bar.classList.remove('is-dragging'));
  bar.addEventListener('keydown', (event) => {
    const viewport = page.clientHeight;
    const position = page.scrollTop;
    const positions = {
      ArrowUp: position - 40,
      ArrowDown: position + 40,
      PageUp: position - viewport,
      PageDown: position + viewport,
      Home: 0,
      End: maxScroll
    };
    if (!Object.hasOwn(positions, event.key)) return;
    event.preventDefault();
    window.scrollTo({ top: positions[event.key], behavior: 'instant' });
  });

  window.addEventListener('scroll', updateThumb, { passive: true });
  window.addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  measure();
}

function initializeHeaderGlow() {
  if (prefersReducedMotion) return;
  document.querySelectorAll('.hero__actions .btn, .nav__cta').forEach((button) => {
    const stars = button.querySelector('.download-sparks');
    button.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const { left, top, width } = button.getBoundingClientRect();
      const x = event.clientX - left;
      button.style.setProperty('--glow-x', (x - button.clientLeft) + 'px');
      button.style.setProperty('--glow-y', (event.clientY - top - button.clientTop) + 'px');
      stars?.style.setProperty('--spark-shift', ((x / width - 0.5) * 14) + 'px');
    });
    const reset = () => {
      button.style.removeProperty('--glow-x');
      button.style.removeProperty('--glow-y');
      stars?.style.removeProperty('--spark-shift');
    };
    button.addEventListener('pointerleave', reset);
    button.addEventListener('pointercancel', reset);
  });
}

function initializeBrandHover() {
  if (prefersReducedMotion) return;

  document.querySelectorAll('.nav .nav__brand, .hero__brand').forEach((brand) => {
    brand.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const { left, top, width, height } = brand.getBoundingClientRect();
      const x = (event.clientX - left) / width * 2 - 1;
      const y = (event.clientY - top) / height * 2 - 1;
      brand.style.setProperty('--brand-x', x * 4 + 'px');
      brand.style.setProperty('--brand-y', y * 3 + 'px');
      brand.style.setProperty('--brand-tilt-x', y * -11 + 'deg');
      brand.style.setProperty('--brand-tilt-y', x * 15 + 'deg');
    });

    const reset = () => {
      brand.style.removeProperty('--brand-x');
      brand.style.removeProperty('--brand-y');
      brand.style.removeProperty('--brand-tilt-x');
      brand.style.removeProperty('--brand-tilt-y');
    };
    brand.addEventListener('pointerleave', reset);
    brand.addEventListener('pointercancel', reset);
  });
}

function initializeMobileNavigation() {
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && links.classList.contains('is-open')) {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });

  links.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

function initializeNavigationScrollState() {
  const navigation = document.getElementById('siteNav');
  if (!navigation) return;

  const updateScrollState = () => {
    navigation.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  document.addEventListener('scroll', updateScrollState, { passive: true });
  updateScrollState();
}

function initializeHeroBrand() {
  const heroBrand = document.querySelector('.hero__brand');
  if (!heroBrand) return;

  const nav = document.getElementById('siteNav');
  const brandLink = nav.querySelector('.nav__brand');
  const navLinks = nav.querySelector('.nav__links');
  const download = nav.querySelector('.nav__cta');
  const menuToggle = nav.querySelector('.nav__toggle');
  const origins = [...heroBrand.querySelector('.hero__brand-face').children];
  const destinations = [...brandLink.querySelector('.nav__brand-face').children];
  const flight = document.createElement('div');
  flight.className = 'brand-flight';
  flight.setAttribute('aria-hidden', 'true');
  flight.hidden = true;
  const pieces = destinations.map((element) => element.cloneNode(true));
  flight.append(...pieces);
  document.body.append(flight);

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const liftStart = 24;
  let frame = 0;
  let centeredShift = 0;

  function measureNav() {
    // Center whichever controls are visible before Download fades in.
    const compact = getComputedStyle(navLinks).position === 'absolute';
    const controls = compact ? menuToggle : navLinks;
    centeredShift = (nav.clientWidth - controls.offsetWidth) / 2 - controls.offsetLeft;
  }

  function updateBrand() {
    frame = 0;
    const scrollY = window.scrollY;
    const origin = heroBrand.getBoundingClientRect();
    const navBottom = nav.getBoundingClientRect().bottom;
    const liftEnd = Math.max(100, origin.top + scrollY - navBottom);
    const docked = scrollY >= liftEnd + (motion.matches ? origin.height : 0);
    const moving = !motion.matches && scrollY > liftStart && !docked;
    const progress = docked ? 1 : moving ? (scrollY - liftStart) / (liftEnd - liftStart) : 0;
    const eased = progress * progress * (3 - 2 * progress);

    nav.style.setProperty('--nav-controls-shift', centeredShift * (1 - eased) + 'px');
    nav.style.setProperty('--nav-hero-offset', motion.matches ? '0px' : 24 * (1 - eased) + 'px');
    nav.style.setProperty('--nav-surface-opacity', String(eased));
    nav.style.setProperty('--nav-download-opacity', String(Math.max(0, (eased - 0.35) / 0.65)));
    nav.classList.toggle('is-brand-docked', docked);
    brandLink.inert = !docked;
    download.inert = !docked;
    heroBrand.classList.toggle('is-in-nav', moving || docked);
    flight.hidden = !moving;
    if (!moving) return;

    const bounds = origins.map((element, index) => [
      element.getBoundingClientRect(),
      destinations[index].getBoundingClientRect()
    ]);

    bounds.forEach(([from, to], index) => {
      const x = from.left + (to.left - from.left) * eased;
      const y = from.top + (to.top - from.top) * eased;
      const width = from.width + (to.width - from.width) * eased;
      const height = from.height + (to.height - from.height) * eased;
      const piece = pieces[index];
      piece.style.width = to.width + 'px';
      piece.style.height = to.height + 'px';
      piece.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${width / to.width}, ${height / to.height})`;
    });
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateBrand);
  }

  function updateNavLayout() {
    measureNav();
    scheduleUpdate();
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', updateNavLayout);
  motion.addEventListener('change', scheduleUpdate);
  document.fonts.ready.then(updateNavLayout);
  measureNav();
  updateBrand();
}

function initializeScrollReveals() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (prefersReducedMotion) {
    elements.forEach((element) => element.classList.add('in-view'));
    return;
  }

  if (!('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('has-reveals');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((element) => observer.observe(element));
}

function initializeLevelCounter() {
  const levelNumber = document.getElementById('levelNum');
  if (!levelNumber) return;

  const targetLevel = 47;
  if (prefersReducedMotion) {
    levelNumber.textContent = String(targetLevel);
    return;
  }

  const durationMs = 1200;
  const startTime = performance.now();

  function updateLevel(now) {
    const progress = Math.min((now - startTime) / durationMs, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3); // Ease-out cubic.
    levelNumber.textContent = String(Math.round(easedProgress * targetLevel) || 1);
    if (progress < 1) requestAnimationFrame(updateLevel);
  }

  requestAnimationFrame(updateLevel);
}

function initializeFaqAccordion() {
  window.addEventListener('resize', () => {
    document.querySelectorAll('.faq-item__q[aria-expanded="true"]').forEach((button) => {
      setFaqExpanded(button, true);
    });
  });

  document.querySelectorAll('.faq-item__q').forEach((button) => {
    button.addEventListener('click', () => {
      const isOpen = button.getAttribute('aria-expanded') === 'true';

      // Keep at most one answer open at a time.
      document.querySelectorAll('.faq-item__q[aria-expanded="true"]').forEach((openButton) => {
        if (openButton !== button) setFaqExpanded(openButton, false);
      });

      setFaqExpanded(button, !isOpen);
    });
  });
}

function setFaqExpanded(button, expanded) {
  const answer = button.closest('.faq-item').querySelector('.faq-item__a');
  button.setAttribute('aria-expanded', String(expanded));
  answer.style.maxHeight = expanded ? `${answer.scrollHeight}px` : null;
}

// Stop decorative motion outside the viewport.
function initializeHeroMotion() {
  const hero = document.getElementById('home');
  if (!hero || prefersReducedMotion || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(([entry]) => {
    hero.classList.toggle('is-out-of-view', !entry.isIntersecting);
  });
  observer.observe(hero);
}

function initializeGallery() {
  const layout = document.querySelector('.gallery__layout');
  if (!layout) return;

  const stage = layout.querySelector('.gallery__stage');
  const slides = [...stage.querySelectorAll('.gallery__grid a')];
  const strip = document.createElement('div');
  strip.className = 'gallery__thumbs';
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', 'Choose a screenshot');
  const thumbnails = slides.map((slide, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Show ' + slide.textContent.trim());
    const image = slide.querySelector('img').cloneNode();
    image.alt = '';
    button.append(image);
    button.addEventListener('click', () => show(index));
    strip.append(button);
    return button;
  });
  layout.append(strip);
  const controls = stage.querySelector('.gallery__controls');
  const [back, toggle, forward] = controls.querySelectorAll('button');
  const progress = stage.querySelector('.gallery__progress');
  const countdown = progress.firstElementChild.animate(
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: 6000, fill: 'both' }
  );
  countdown.pause();
  const dialog = document.querySelector('.gallery dialog');
  const photo = dialog.querySelector('img');
  const caption = dialog.querySelector('span');
  let current = 0;
  let paused = prefersReducedMotion;

  function updatePlayback() {
    if (paused || document.hidden || dialog.open || slides.includes(document.activeElement)) {
      countdown.pause();
    } else {
      countdown.play();
    }
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      thumbnails[i].setAttribute('aria-current', String(i === current));
    });
    if (dialog.open) {
      const slide = slides[current];
      photo.src = slide.href;
      photo.alt = slide.querySelector('img').alt;
      caption.textContent = slide.textContent.trim();
    }
    countdown.currentTime = 0;
    updatePlayback();
  }

  function updateToggle() {
    toggle.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
    toggle.querySelector('path').setAttribute('d', paused ? 'M6 4l13 8-13 8z' : 'M8 5v14M16 5v14');
    updatePlayback();
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
  });
  countdown.addEventListener('finish', () => {
    if (countdown.playState === 'finished') show(current + 1);
  });
  document.addEventListener('visibilitychange', updatePlayback);
  slides.forEach((slide) => {
    slide.addEventListener('focus', updatePlayback);
    slide.addEventListener('blur', updatePlayback);
    slide.addEventListener('click', (event) => {
      if (!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
      show(current);
    });
  });
  dialog.addEventListener('close', () => {
    slides[current].focus({ preventScroll: true });
    updatePlayback();
  });
  const [previous, next] = dialog.querySelectorAll('button[type="button"]');
  for (const button of [back, previous]) button.addEventListener('click', () => show(current - 1));
  for (const button of [forward, next]) button.addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });

  show(0);
  layout.classList.add('is-ready');
  controls.hidden = false;
  progress.hidden = false;
  updateToggle();
}

// Accept change lists, never the surrounding release announcement or raw HTML.
function parseChanges(markdown) {
  const category = /^(?:other|changelog|(?:major |minor |small |notable |breaking )?(?:changes|updates|additions|removals|improvements|fixes)|bug ?fixes|added|removed|changed|fixed|updated|balance|performance|(?:\d+\+? )?(?:(?:new|added|removed|changed|updated|fixed) )?(?:mods?|shaders?|resource packs?|data packs?|dependencies|configs?|configuration|quests?|gameplay|features?|performance|balance|world generation|bugs?)(?: (?:added|removed|updated|changed|changes|updates|fixes|improvements))?)$/i;
  const announcement = /https?:\/\/|www\.|discord\b|\bfollow\b|sneak pe[ae]ks?|\b(?:patreon|donate|subscribe|sponsor|changelog link)\b|join (?:our|the) community|for (?:the )?best experience|back up your world|please visit|click here|<[^>]*>/i;
  const groups = [];
  let group;
  let fenced = false;
  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) {
      fenced = !fenced;
      group = null;
      continue;
    }
    if (fenced || !line) continue;
    const heading = line.match(/^#{1,6}\s*(.+)$/) || line.match(/^\*\*(.+?)\*\*:?$/);
    if (heading) {
      const title = heading[1].replace(/\*\*/g, '').replace(/[:#\s]+$/, '').trim();
      group = category.test(title) ? { title, items: [] } : null;
      if (group) groups.push(group);
      continue;
    }
    const bullet = line.match(/^(?:[-*+]|\d+\.)\s+(.+)$/);
    if (!bullet) {
      group = null;
      continue;
    }
    if (!group) continue;
    const text = bullet[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|__|`/g, '').trim();
    if (text && !announcement.test(text)) group.items.push(text);
  }
  return groups.filter(entry => entry.items.length);
}

function latestPatch(versions) {
  const release = versions.filter(v => v?.project_id === 'NbWImbZv' &&
    v.version_type === 'release' && v.status === 'listed' && Number.isFinite(Date.parse(v.date_published)))
    .sort((a, b) => Date.parse(b.date_published) - Date.parse(a.date_published))[0];
  if (!release || typeof release.changelog !== 'string' || !release.version_number ||
      !release.game_versions?.length || !release.loaders?.length) return null;
  const groups = parseChanges(release.changelog);
  if (!groups.length) return null;
  const loaders = release.loaders.map(name => name[0].toUpperCase() + name.slice(1));
  return {
    version: 'v' + release.version_number.replace(/^v/i, ''),
    publishedDate: new Date(release.date_published).toISOString().slice(0, 10),
    compatibility: 'Minecraft ' + release.game_versions.join(', ') + ' · ' + loaders.join(', '),
    groups
  };
}

async function initializePatchNotes() {
  const panel = document.getElementById('patch-notes');
  if (!panel) return;
  const cacheKey = 'rpg-plus:patch:v1';
  const entries = panel.querySelector('.release-ledger__entries');
  const template = entries.querySelector('.release-ledger__group');
  const version = panel.querySelector('.patch-notes__version');
  const releaseDate = panel.querySelector('.release-ledger__date');
  const compatibility = panel.querySelector('.release-ledger__compatibility');
  const fallbackVersion = version.textContent;
  const fallbackDate = releaseDate.dateTime;
  const formatDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

  function render(patch) {
    const rows = patch.groups.map(({ title, items }) => {
      const row = template.cloneNode(true);
      const heading = row.querySelector('h4');
      const icon = heading.querySelector('svg');
      icon.querySelector('use').setAttribute('href', /remov/i.test(title) ? '#icon-minus' : '#icon-external');
      heading.replaceChildren(icon, ' ' + title);
      row.querySelector('ul').replaceChildren(...items.map(text => {
        const li = document.createElement('li');
        li.textContent = text;
        return li;
      }));
      return row;
    });
    entries.replaceChildren(entries.querySelector('h3'), ...rows);
    version.textContent = patch.version;
    compatibility.textContent = patch.compatibility;
    const date = patch.publishedDate || (patch.version === fallbackVersion ? fallbackDate : '');
    releaseDate.hidden = !date;
    releaseDate.dateTime = date;
    releaseDate.textContent = date ? formatDate.format(new Date(date)) : '';
  }

  try {
    const cached = JSON.parse(localStorage.getItem(cacheKey));
    if (cached?.patch?.groups?.length) {
      render(cached.patch);
      const age = Date.now() - cached.savedAt;
      if (cached.patch.publishedDate && age >= 0 && age < 15 * 60 * 1000) return;
    }
  } catch { /* Storage may be blocked or corrupt. Continue with the API. */ }

  try {
    const response = await fetch('https://api.modrinth.com/v2/project/rpg-plus/version', {
      credentials: 'omit', signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) return;
    const patch = latestPatch(await response.json());
    if (!patch) return;
    render(patch);
    localStorage.setItem(cacheKey, JSON.stringify({ savedAt: Date.now(), patch }));
  } catch { /* Keep the last rendered notes on network or storage failure. */ }
}

if (typeof module !== 'undefined') module.exports = { parseChanges, latestPatch };
