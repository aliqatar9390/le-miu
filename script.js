(() => {
  'use strict';

  const doc = document;
  const root = doc.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------
     Intro veil — lift after assets settle
  ------------------------------------------------------ */
  const veil = doc.querySelector('.veil');
  const hero = doc.querySelector('.hero');

  const lift = () => {
    if (veil) veil.classList.add('is-gone');
    if (hero) hero.classList.add('is-ready');
  };

  if (doc.readyState === 'complete') {
    setTimeout(lift, 700);
  } else {
    window.addEventListener('load', () => setTimeout(lift, 700), { once: true });
    // Fallback — never leave the veil up
    setTimeout(lift, 2800);
  }

  /* ------------------------------------------------------
     Nav scroll state + mobile menu toggle
  ------------------------------------------------------ */
  const nav = doc.querySelector('[data-nav]');
  const toggle = doc.querySelector('[data-menu-toggle]');

  const onScroll = () => {
    if (!nav) return;
    if (window.scrollY > 120) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle && nav) {
    const closeMenu = () => {
      nav.setAttribute('data-open', 'false');
      toggle.setAttribute('aria-expanded', 'false');
      doc.body.style.overflow = '';
    };
    toggle.addEventListener('click', () => {
      const open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', String(!open));
      toggle.setAttribute('aria-expanded', String(!open));
      doc.body.style.overflow = !open ? 'hidden' : '';
    });
    // Close on link tap
    nav.querySelectorAll('.nav__links a').forEach((a) => {
      a.addEventListener('click', closeMenu);
    });
  }

  /* ------------------------------------------------------
     Food menu (coffee/tea/desserts) — hidden until toggled
  ------------------------------------------------------ */
  const menuListBtn = doc.querySelector('[data-menu-list-toggle]');
  const menuList = doc.querySelector('[data-menu-list]');
  if (menuListBtn && menuList) {
    menuListBtn.addEventListener('click', () => {
      const willOpen = menuListBtn.getAttribute('aria-expanded') !== 'true';
      menuListBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        menuList.removeAttribute('hidden');
      } else {
        menuList.setAttribute('hidden', '');
      }
      const label = menuListBtn.querySelector('.menu__open-btn-label');
      if (label) {
        const isAr = root.getAttribute('lang') === 'ar';
        const key = willOpen ? 'menu.hide' : 'menu.view';
        const en = willOpen ? 'Hide Menu' : 'View Menu';
        label.setAttribute('data-i18n', key);
        label.setAttribute('data-i18n-en', en);
        label.innerHTML = isAr && TR[key] != null ? TR[key] : en;
      }
    });
  }

  /* ------------------------------------------------------
     Reveal on scroll — IntersectionObserver
  ------------------------------------------------------ */
  const revealTargets = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute('data-revealed', '');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.setAttribute('data-revealed', ''));
  }

  /* ------------------------------------------------------
     Signature moment — cursive phrase writes itself once
  ------------------------------------------------------ */
  const script = doc.querySelector('[data-script-reveal]');
  if (script) {
    if (reduced) {
      script.classList.add('is-written');
    } else {
      const io2 = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              // slight delay so the gold line traces first
              setTimeout(() => script.classList.add('is-written'), 320);
              io2.unobserve(e.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      io2.observe(script);
    }
  }

  /* ------------------------------------------------------
     Soft parallax on hero + tagged images (respect reduced-motion)
     — tiny transform, passive, rAF-throttled
  ------------------------------------------------------ */
  if (!reduced) {
    const heroImg = doc.querySelector('.hero__image img');
    const softs = doc.querySelectorAll('[data-zoom-soft]');

    let parallaxReady = false;
    // Wait out the hero intro (CSS transition ~2.4s) before we start
    // overriding its transform via scroll
    setTimeout(() => { parallaxReady = true; }, 2500);

    let ticking = false;
    const tick = () => {
      const y = window.scrollY;
      if (heroImg && parallaxReady) {
        const vh = window.innerHeight || 800;
        const t = Math.min(1, Math.max(0, y / vh));
        heroImg.style.transform = `scale(${1 + t * 0.05}) translateY(${-t * 18}px)`;
      }
      softs.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 800;
        const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        el.style.transform = `scale(${1.01 + progress * 0.03}) translateY(${(progress - 0.5) * 10}px)`;
      });
      ticking = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(tick);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------
     Smooth anchor offset (account for fixed nav)
  ------------------------------------------------------ */
  doc.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = doc.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 10;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    });
  });

  /* ------------------------------------------------------
     Language — English (default) / Arabic
     Brand name "Le Miu" stays Latin. Place names are translated.
     Menu items use Arabic transliteration where natural and
     literal translation where it fits better.
  ------------------------------------------------------ */
  const TR = {
    // Nav
    'nav.place':     'المكان',
    'nav.craft':     'الحِرفة',
    'nav.signature': 'التوقيع',
    'nav.menu':      'القائمة',
    'nav.visit':     'الزيارة',

    // Hero
    'hero.eyebrow': 'الحزم · الدوحة · قطر',
    'hero.est':     'تأسّس عام 2021 · خمس سنوات من الرقيّ الهادئ',
    'hero.scroll':  'انزل',

    // Essence
    'eyebrow.essence': 'I · الجوهر',
    'essence.body':
      'بيتٌ من <em>الفخامة الهادئة</em>، حيث القهوة حِرفةٌ تُعتبَر، والسكون أصدق ضيافة. حبوبٌ تُختار بنية، وحلوياتٌ تُخبَز كاملةً في مطبخنا، وساعاتٌ تُقاس بإيقاع السكب.',

    // Place
    'eyebrow.place': 'II · المكان',
    'place.title':   'مقهى <em>مريح</em><br />في الحزم.',
    'place.body':
      'في قلب الحزم — أحد أرقى مجمّعات الدوحة — يَفتح Le Miu Café بابه عنواناً للتمهّل بين الحجر المصقول وضوء الخليج الناعم. هنا يَتباطأ الأصيل، ويُرفع كلّ فنجانٍ بإحساسٍ من المراسم.',
    'place.meta':    'الحزم، شارع المرخية<br />الدوحة · دولة قطر',

    // Craft
    'eyebrow.craft': 'III · الحِرفة',
    'craft.script':  'ببطء، برِفق، تُتذوَّق.',
    'craft.body':
      'حبوبٌ مستوردة من Kavoholik، تُحضَّر بطريقة V60 — اختصاص البيت — على يدِ باريستا تتجاوز خبرته العشرين عاماً، وتُسكب في فناجين البِدع المرسومة باليد. طقسٌ نَحفظه بعناية، خمس سنوات وما زال يَستمر.',

    // Signature
    'eyebrow.signature': 'IV · التوقيع',
    'signature.title':   'اختياراتنا <em>المفضّلة</em>.',
    'card.1.title': 'الشوكولاتة المميّزة',
    'card.1.body':
      'البيت الذي صنعنا — حبّة قهوةٍ مسبوكة من الشوكولاتة الداكنة، مع غاناش، وبرالين البندق، وهمسة فانيلا. تُخبَز عندنا، وتُقدَّم بمراسم.',
    'card.2.title': 'بار البارد',
    'card.2.body':
      'إسبريسو Kavoholik أحادي المصدر مسحوبٌ على الثلج مع حليب الشوفان أو الحليب الكامل، إلى جانب نقيع الكركديه — يُقدَّم في زجاجياتنا المميّزة.',
    'card.3.title': 'التمر والجوز',
    'card.3.body':
      'كيكة تمرٍ دافئة بِكُسوةٍ من برالين الجوز وكريمة الفانيلا وسكبةٍ من توفي البيت — كلّ الحلويات تُخبَز في مطبخنا.',
    'card.4.num':   'N° 04 · جديد',
    'card.4.title': 'قلب الشوكولاتة الوردي',
    'card.4.body':  'جديدُ هذا الموسم — قلبٌ من الشوكولاتة على هيئة وردةٍ متفتّحة.',

    // Menu — head
    'eyebrow.menu':  'V · القائمة',
    'menu.title':    'قائمةٌ <em>منتقاة</em>.',
    'menu.lede':     'فصولٌ قصيرة ورفيعة — كلّ صنفٍ يُحضَّر عند الطلب بخدمة بيت البِدع.',
    'menu.view':     'اعرض القائمة',
    'menu.hide':     'إخفاء القائمة',
    'menu.note':     'الأسعار بالريال القطري · الخدمة شاملة · اسأل فريقنا عن قهوة اليوم أحادية المصدر.',

    // Menu — categories
    'menu.cat.brewing':    'تخمير',
    'menu.cat.coffee':     'قهوة',
    'menu.cat.tea':        'شاي',
    'menu.cat.drinks':     'مشروبات',
    'menu.cat.sandwiches': 'سندويشات',
    'menu.cat.desserts':   'حلويات',

    // Menu — sub headings
    'menu.sub.milk':       'بحليب',
    'menu.sub.espresso':   'إسبريسو',
    'menu.sub.turkish':    'قهوة تركية',
    'menu.sub.cold':       'بارد',
    'menu.sub.noncoffee':  'بدون قهوة',
    'menu.sub.soft':       'مياه',
    'menu.sub.hotcold':    'ساخن · بارد',

    // Brewing items
    'item.v60':          'في-60',
    'item.chemex':       'كيمكس',
    'item.frenchpress':  'فرنش بريس',
    'item.aeropress':    'إيرو بريس',
    'item.gesha':        'قيشا <em class="menu__note-inline">(محدود)</em>',

    // Coffee — milk
    'item.piccolo':       'بيكولو',
    'item.cortado':       'كورتادو',
    'item.flatwhite':     'فلات وايت',
    'item.cappuccino':    'كابتشينو',
    'item.latte':         'لاتيه',
    'item.lemiusig':      'Le Miu المميّز',
    'item.spanishlatte':  'سبانيش لاتيه',
    'item.spanishfrappe': 'سبانيش فرابيه',
    'item.chai':          'شاي لاتيه',

    // Coffee — espresso
    'item.singleesp': 'إسبريسو مفرد',
    'item.doubleesp': 'إسبريسو مزدوج',
    'item.esptonic':  'إسبريسو تونيك',
    'item.americano': 'أمريكانو',

    // Coffee — turkish
    'item.turktrad': 'تقليدية',
    'item.turkmilk': 'بالحليب',

    // Tea
    'item.tea.jasminegreen':     'شاي أخضر بالياسمين',
    'item.tea.englishbreakfast': 'شاي إنجليزي للإفطار',
    'item.tea.jasminewhite':     'شاي أبيض بالياسمين',
    'item.tea.moroccan':         'شاي أخضر مغربي بالنعناع',
    'item.tea.lavender':         'شاي أبيض باللافندر',
    'item.tea.ginger':           'شاي أخضر بالزنجبيل',
    'item.tea.saffron':          'شاي الزعفران الملكي',
    'item.tea.chamomile':        'شاي أخضر بالبابونج',
    'item.tea.wildrose':         'شاي أخضر بالورد البري <em class="menu__note-inline">(ديتوكس)</em>',

    // Drinks — cold
    'item.drink.lemiuiced':  'شاي Le Miu المثلّج',
    'item.drink.peariced':   'شاي مثلّج بالكمّثرى',
    'item.drink.peachiced':  'شاي مثلّج بالخوخ',

    // Drinks — non-coffee
    'item.hotchoc': 'شوكولاتة ساخنة',
    'item.hibiscus': 'كركديه',
    'item.orangejuice': 'عصير برتقال',

    // Drinks — soft
    'item.stillwater':     'مياه طبيعية',
    'item.sparklingwater': 'مياه فوّارة',

    // Extras
    'menu.sub.extras':      'إضافات',
    'item.extra.chocsauce': 'صوص شوكولاتة',
    'item.extra.icecream':  'سكوب آيس كريم',
    'item.extra.coffeeshot':'شوت قهوة إضافي',

    // Sandwiches
    'item.philly':   'فيلي ستيك',
    'item.shawarma': 'شاورما دجاج',

    // Desserts
    'item.dessert.classic':       'Le Miu المميّزة &mdash; كلاسيك',
    'item.dessert.lotus':         'Le Miu المميّزة &mdash; لوتس',
    'item.dessert.pistachio':     'Le Miu المميّزة &mdash; فستق',
    'item.dessert.roseheart':     'قلب الشوكولاتة الوردي <em class="menu__note-inline">(جديد)</em>',
    'item.dessert.cremebrulee':   'تشيز كيك كريم بروليه',
    'item.dessert.medovik':       'ميدوفيك <em class="menu__note-inline">(كيكة العسل)</em>',
    'item.dessert.datecake':      'كيكة التمر',
    'item.dessert.sansebastian':  'تشيز كيك سان سيباستيان',
    'item.dessert.classiccheese': 'تشيز كيك كلاسيك',
    'item.dessert.frtoast':       'فرنش توست',
    'item.dessert.bananabread':   'بنانا بريد',
    'item.dessert.tiramisu':      'حبّة التيراميسو',

    // Values
    'eyebrow.gallery':      'VI · لمحات',
    'gallery.title':        'أصيلٌ <em>في لحظات</em>.',

    'eyebrow.values':       'VII · البيت',
    'values.est.label':     'تأسّس',
    'values.est.value':     '2021',
    'values.method.label':  'الطريقة',
    'values.method.value':  'V60 · قهوة بطيئة',
    'values.beans.label':   'الحبوب',
    'values.beans.value':   'Kavoholik · مستوردة',
    'values.vessels.label': 'الفناجين',
    'values.vessels.value': 'بورسلين البِدع',
    'values.barista.label': 'الباريستا',
    'values.barista.value': '20 عاماً خلف البار',

    // Visit
    'eyebrow.visit':       'VIII · الزيارة',
    'visit.title':         'أصيلٌ <em>ينتظر</em>.',
    'visit.phone':         'هاتف',
    'visit.email':         'بريد',
    'visit.hours':         'الأوقات',
    'visit.hours.value':   '5:00 مساءً &ndash; 12:00 منتصف الليل',
    'visit.address':       'العنوان',
    'visit.address.value': 'الحزم<br />شارع المرخية<br />الدوحة · قطر',
    'visit.instagram':     'إنستغرام',

    // Footer
    'foot.copy': '© Le Miu Café · الحزم، الدوحة · بيت من الفخامة الهادئة منذ عام 2021.'
  };

  const langNodes = doc.querySelectorAll('[data-i18n]');
  // Snapshot the original English HTML so we can restore on toggle back
  langNodes.forEach((el) => {
    el.setAttribute('data-i18n-en', el.innerHTML);
  });

  const langBtn = doc.querySelector('[data-lang-toggle]');

  const applyLang = (lang) => {
    const isAr = lang === 'ar';
    root.setAttribute('lang', isAr ? 'ar' : 'en');
    root.setAttribute('dir', isAr ? 'rtl' : 'ltr');

    langNodes.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (isAr && TR[key] != null) {
        el.innerHTML = TR[key];
      } else {
        el.innerHTML = el.getAttribute('data-i18n-en');
      }
    });

    if (langBtn) {
      langBtn.setAttribute('data-active', isAr ? 'ar' : 'en');
      langBtn.setAttribute('aria-label', isAr ? 'تبديل اللغة' : 'Toggle language');
    }

    const menuToggleBtn = doc.querySelector('[data-menu-toggle]');
    if (menuToggleBtn) {
      menuToggleBtn.setAttribute('aria-label', isAr ? 'فتح القائمة' : 'Open menu');
    }

    try { localStorage.setItem('lemiu.lang', isAr ? 'ar' : 'en'); } catch (_) {}
  };

  const stored = (() => { try { return localStorage.getItem('lemiu.lang'); } catch (_) { return null; } })();
  applyLang(stored === 'ar' ? 'ar' : 'en');

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      const next = langBtn.getAttribute('data-active') === 'ar' ? 'en' : 'ar';
      applyLang(next);
    });
  }
})();
