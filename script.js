// ---- Boot splash ----
  const bootSplash = document.getElementById('boot-splash');
  const reduceMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function startTypewriter(){
    if(startTypewriter.done) return;
    startTypewriter.done = true;
    const span = document.getElementById('role-typed');
    if(!span) return;
    const roleHTML = `I'm a <strong>WEB Developer & Programmer</strong> — I design intelligent infrastructure that scales quietly and fails gracefully. Currently looking for a team building at the edge of what's possible.`;
    const rolePlain = roleHTML.replace(/<[^>]+>/g, '');
    if(reduceMotionGlobal){
      span.innerHTML = roleHTML;
      return;
    }
    let i = 0;
    const interval = setInterval(() => {
      span.textContent = rolePlain.slice(0, i + 1);
      i++;
      if(i >= rolePlain.length){
        clearInterval(interval);
        span.innerHTML = roleHTML;
        const caret = document.querySelector('.hero .caret');
        if(caret) setTimeout(() => caret.style.display = 'none', 2000);
      }
    }, 18);
  }

  window.addEventListener('load', () => {
    setTimeout(() => {
      bootSplash.classList.add('hidden');
      startTypewriter();
    }, 700);
  });
  // Safety fallback in case 'load' fires very late
  setTimeout(() => {
    bootSplash.classList.add('hidden');
    startTypewriter();
  }, 2500);

  // ---- Mobile nav toggle ----
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  function setNavOpen(open){
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
  }
  navToggle.addEventListener('click', () => setNavOpen(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNavOpen(false)));
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') setNavOpen(false);
  });

  // ---- Scroll progress bar ----
  const progressBar = document.getElementById('progress-bar');
  function updateProgress(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgress);
  updateProgress();

  // ---- Cursor glow ----
  const cursorGlow = document.getElementById('cursor-glow');
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
  });

  // ---- Custom animated cursor ----
  const customCursor = document.getElementById('custom-cursor');
  if(customCursor){
    window.addEventListener('mousemove', (e) => {
      customCursor.style.left = e.clientX + 'px';
      customCursor.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, button, .btn').forEach(el => {
      el.addEventListener('mouseenter', () => customCursor.classList.add('hover'));
      el.addEventListener('mouseleave', () => customCursor.classList.remove('hover'));
    });
  }

  // ---- Photo lightbox (tap profile photo to view full size) ----
  const photoTrigger = document.getElementById('profile-photo-trigger');
  const photoLightbox = document.getElementById('photo-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.querySelector('.lightbox-close');
  function openLightbox(){
    lightboxImg.src = photoTrigger.src;
    photoLightbox.classList.add('open');
    lightboxClose.focus();
  }
  function closeLightbox(){
    photoLightbox.classList.remove('open');
    photoTrigger.focus();
  }
  if(photoTrigger){
    photoTrigger.addEventListener('click', openLightbox);
    photoTrigger.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openLightbox(); }
    });
  }
  if(lightboxClose){ lightboxClose.addEventListener('click', closeLightbox); }
  if(photoLightbox){
    photoLightbox.addEventListener('click', (e) => {
      if(e.target === photoLightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && photoLightbox.classList.contains('open')) closeLightbox();
  });

  // ---- Magnetic buttons ----
  if(window.matchMedia('(hover: hover)').matches){
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
    });
  }

  // ---- Save contact (vCard download) ----
  // EDIT: update these fields to match your real name/role/links
  const saveContactBtn = document.getElementById('save-contact-btn');
  if(saveContactBtn){
    saveContactBtn.addEventListener('click', () => {
      const vcard = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'FN:Doloquin Womie C.',
        'TITLE:WEB Developer & Progammer',
        'EMAIL;TYPE=INTERNET:womiecortezdoloquin@gmail.com',
        'URL:https://linkedin.com/in/example',
        'END:VCARD'
      ].join('\r\n');
      const blob = new Blob([vcard], { type: 'text/vcard' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'doloquin-womie-c.vcf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  // ---- Copy email + auto-open Gmail compose ----
  const copyBtn = document.getElementById('copy-email-btn');
  const copyToast = document.getElementById('copy-toast');
  if(copyBtn){
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.getAttribute('data-email');
      const gmailUrl = copyBtn.getAttribute('data-gmail-url');
      const showToast = () => {
        copyToast.classList.add('show');
        setTimeout(() => copyToast.classList.remove('show'), 2200);
        // Open Gmail compose right after copying, so the address is
        // already on the clipboard if they'd rather paste it elsewhere
        if(gmailUrl) window.open(gmailUrl, '_blank', 'noopener');
      };
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(email).then(showToast).catch(showToast);
      } else {
        // Fallback for browsers/contexts without Clipboard API access
        const temp = document.createElement('textarea');
        temp.value = email;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(temp);
        showToast();
      }
    });
  }

  // ---- Nav shrink on scroll ----
  const mainNav = document.getElementById('main-nav');
  function updateNavShrink(){
    if(window.scrollY > 60) mainNav.classList.add('scrolled');
    else mainNav.classList.remove('scrolled');
  }
  window.addEventListener('scroll', updateNavShrink);
  updateNavShrink();

  // ---- Scroll reveal ----
  const revealEls = document.querySelectorAll('.reveal');
  const skillRows = document.querySelectorAll('.skill-row');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        if(entry.target.classList.contains('skill-row')){
          const fill = entry.target.querySelector('.bar-fill');
          const pct = entry.target.getAttribute('data-pct');
          requestAnimationFrame(()=> fill.style.width = pct + '%');
        }
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  revealEls.forEach(el => observer.observe(el));
  skillRows.forEach(el => observer.observe(el));

  // ---- Hero orbital network canvas ----
  const canvas = document.getElementById('orbit-canvas');
  const ctx = canvas.getContext('2d');
  let w, h, nodes = [];
  const NODE_COUNT = 26;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize(){
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }

  function initNodes(){
    nodes = [];
    for(let i=0;i<NODE_COUNT;i++){
      nodes.push({
        x: Math.random()*w,
        y: Math.random()*h,
        vx: (Math.random()-0.5)*0.25,
        vy: (Math.random()-0.5)*0.25,
        r: Math.random()*2+1.2
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,w,h);
    // update
    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      if(n.x<0||n.x>w) n.vx*=-1;
      if(n.y<0||n.y>h) n.vy*=-1;
    });
    // connections
    for(let i=0;i<nodes.length;i++){
      for(let j=i+1;j<nodes.length;j++){
        const a = nodes[i], b = nodes[j];
        const dx = a.x-b.x, dy = a.y-b.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 170){
          const opacity = (1 - dist/170) * 0.35;
          ctx.strokeStyle = `rgba(45,232,200,${opacity})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x,a.y);
          ctx.lineTo(b.x,b.y);
          ctx.stroke();
        }
      }
    }
    // nodes
    nodes.forEach(n => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
      ctx.fillStyle = 'rgba(232,236,245,0.85)';
      ctx.fill();
    });
    if(!reduceMotion) requestAnimationFrame(step);
  }

  window.addEventListener('resize', () => { resize(); initNodes(); });
  resize();
  initNodes();
  step();

  // ---- Active nav highlighting (scroll-spy) ----
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-links a');
  const dotLinkEls = document.querySelectorAll('#dot-nav a');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        navLinkEls.forEach(link => {
          const isActive = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('active', isActive);
          if(isActive){ link.setAttribute('aria-current', 'true'); }
          else { link.removeAttribute('aria-current'); }
        });
        dotLinkEls.forEach(dot => {
          dot.classList.toggle('active', dot.getAttribute('href') === '#' + entry.target.id);
        });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(sec => navObserver.observe(sec));

  // ---- Project filter ----
  const filterBtns = document.querySelectorAll('.filter-btn');
  const filterableCards = document.querySelectorAll('.project-card[data-tags]');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');
      filterableCards.forEach(card => {
        const tags = card.getAttribute('data-tags') || '';
        const match = filter === 'all' || tags.split(' ').includes(filter);
        card.classList.toggle('hidden-by-filter', !match);
      });
    });
  });

  // ---- 3D tilt on project cards ----
  if(!reduceMotion && window.matchMedia('(hover: hover)').matches){
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-6px) rotateX(${y * -8}deg) rotateY(${x * 8}deg)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
      });
    });
  }

  // ---- Back to top ----
  const backToTop = document.getElementById('back-to-top');
  if(backToTop){
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('show', window.scrollY > 500);
    });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  // ---- Section heading decode/scramble effect ----
  // Headings glitch through random characters briefly before settling
  // on the real text as they scroll into view. Skipped if reduced motion.
  if(!reduceMotion){
    const CHARS = '!<>-_\\/[]{}—=+*^?#01';
    document.querySelectorAll('.section-head h2').forEach(h2 => {
      const finalText = h2.textContent;
      const headingObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if(entry.isIntersecting){
            let frame = 0;
            const totalFrames = 14;
            const scramble = setInterval(() => {
              frame++;
              const revealCount = Math.floor((frame / totalFrames) * finalText.length);
              let out = '';
              for(let i = 0; i < finalText.length; i++){
                if(finalText[i] === ' '){ out += ' '; }
                else if(i < revealCount){ out += finalText[i]; }
                else { out += CHARS[Math.floor(Math.random() * CHARS.length)]; }
              }
              h2.textContent = out;
              if(frame >= totalFrames){
                clearInterval(scramble);
                h2.textContent = finalText;
              }
            }, 35);
            headingObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      headingObserver.observe(h2);
    });
  }

  // ---- Footer: last updated date ----
  const lastUpdatedEl = document.getElementById('last-updated');
  if(lastUpdatedEl){
    const mod = new Date(document.lastModified);
    if(!isNaN(mod.getTime())){
      lastUpdatedEl.textContent = 'Last updated ' + mod.toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' });
    }
  }

  // ---- A little something for anyone reading the source ----
  console.log(
    '%cLooking under the hood? I like that.',
    'color:#2DE8C8; font-family:monospace; font-size:13px;'
  );
  console.log(
    '%cIf you are hiring, my contact info is right on this page — no API key required.',
    'color:#B98EFF; font-family:monospace; font-size:12px;'
  );