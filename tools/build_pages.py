#!/usr/bin/env python3
"""Builds the inner pages of Otto's site into ./public:
menu.html, reviews.html, story.html, catering.html, visit.html.
Shared head, pill navigation, mobile sheet and footer live here.
Run:  python3 tools/build_pages.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

SCRIBBLE = ('<svg class="ot-scribble" viewBox="0 0 60 10" preserveAspectRatio="none" aria-hidden="true">'
            '<path pathLength="1" d="M2 6 C 12 2 20 8 30 5 C 40 2 48 8 58 4"/></svg>')
PRICE_SVG = ('<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">'
             '<path d="M3.5 6.2C22 3.6 58 2 95.4 2.6C97.6 18 97 37 98.6 53.4C70 55 34 56.4 5.6 58.4C3 41 4.4 24 3.5 6.2Z"/></svg>')
STAR = '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="s-on" d="M8 1.4l2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8 3.9 14l.9-4.6L1.4 6.2 6 5.6z"/></svg>'

NAV_LINKS = [
    ("menu.html", "Menu", "menu", "02"),
    ("reviews.html", "Reviews", "reviews", "03"),
    ("story.html", "Our story", "story", "04"),
    ("catering.html", "Catering", "catering", "05"),
    ("visit.html", "Visit", "visit", "06"),
]


def roll(t):
    return f'<span class="ot-roll"><span>{t}</span><span aria-hidden="true">{t}</span></span>'


def pill(label, href, fill="#f1c840", ink="#0d3f87", flood="#efe6d2", flood_ink="#0d3f87", cls="ot-hand ot-pill", extra=""):
    return (f'<a class="{cls}" href="{href}"{extra} style="--fill:{fill};--ink:{ink};--flood:{flood};--flood-ink:{flood_ink}">'
            f'{roll(label)}</a>')


def head(title, desc, body_class):
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="icon" type="image/png" href="assets/img/misc-1.png">
  <link rel="preload" href="assets/fonts/slow-morning.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/general-sans-500.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="kit.css">
  <link rel="stylesheet" href="styles.css">
  <link rel="stylesheet" href="pages.css">
</head>
<body class="{body_class}">
  <a class="skip-link" href="#main">Skip to content</a>
'''


def nav(cur):
    links = []
    for href, label, key, _num in NAV_LINKS:
        cls = "ot-hand ot-left" + (" ot-drawn" if key == cur else "")
        ca = ' aria-current="page"' if key == cur else ""
        links.append(f'<a class="{cls}" href="{href}"{ca}>{roll(label)}{SCRIBBLE}</a>')
    sheet = []
    for href, label, key, num in NAV_LINKS:
        ca = ' aria-current="page"' if key == cur else ""
        sheet.append(f'<a href="{href}"{ca}>{label} <em>{num}</em></a>')
    return f'''
  <div class="nav nav--page" id="nav">
    <div class="nav__pill">
      <div class="nav__row">
        <a class="nav__logo ot-hand" href="index.html" aria-label="Otto’s — home">{roll("Otto’s")}</a>
        <nav class="nav__links" aria-label="Main">
          {"".join(links)}
        </nav>
        {pill("Book a table", "index.html#book", cls="ot-hand ot-pill nav__cta")}
        <button class="nav__burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="navSheet"><span></span><span></span></button>
      </div>
    </div>
  </div>

  <div class="navsheet" id="navSheet" aria-hidden="true" aria-label="Menu">
    <div>
      <p class="navsheet__label">Otto’s · Marfa, Texas</p>
      <nav class="navsheet__list" aria-label="Mobile">
        <a href="index.html">Home <em>01</em></a>
        {"".join(sheet)}
      </nav>
    </div>
    <div class="navsheet__foot">
      {pill("Book a table", "index.html#book")}
      <p>214 Main Street, Marfa, Texas 79843<br><a href="tel:+14325550142" style="color:inherit">(432) 555-0142</a></p>
    </div>
  </div>
'''


def footer():
    heart = ('<svg class="foot__heart" viewBox="0 0 340 340" aria-hidden="true">'
             '<path d="M170 286 C 112 246 42 190 42 118 C 42 64 100 40 140 74 C 160 90 168 110 172 130 C 180 106 196 84 220 72 C 270 48 318 84 316 138 C 314 202 244 250 170 286 Z" />'
             '<path d="M 176 122 C 186 98 206 78 226 70 C 240 64 254 66 266 76" />'
             '<path d="M 170 286 C 210 316 280 324 330 292 C 356 276 366 252 356 232" /></svg>')
    return f'''
  <footer class="foot">
    <div class="wrap">
      <div class="foot__top">
        <h2 class="foot__title">See you soon</h2>
        {heart}
      </div>
      <div class="foot__cols">
        <div class="foot__cta">
          <p>Breakfast, lunch and good coffee, all day, on Main Street.</p>
          {pill("Book a table", "index.html#book")}
        </div>
        <div class="foot__col">
          <h3>Menu</h3>
          <a href="menu.html">The menu</a>
          <a href="menu.html">Order for pickup</a>
          <a href="catering.html">Catering</a>
          <a href="catering.html#gift">Gift cards</a>
        </div>
        <div class="foot__col">
          <h3>Visit</h3>
          <a href="visit.html">Hours and directions</a>
          <a href="visit.html#whats-on">What’s on</a>
          <a href="story.html">Our story</a>
          <a href="reviews.html">Guest reviews</a>
          <a href="visit.html#faq">Questions</a>
          <a href="story.html#jobs">Jobs</a>
        </div>
        <div class="foot__col">
          <h3>Say hello</h3>
          <a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a>
          <a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a>
          <a href="mailto:hello@ottosmarfa.com">Email us</a>
        </div>
      </div>
      <div class="foot__bar">
        <p>© Otto’s, 214 Main Street, Marfa, Texas 79843</p>
        <div class="foot__legal">
          <a href="visit.html#privacy">Privacy</a>
          <a href="visit.html#accessibility">Accessibility</a>
        </div>
      </div>
      <p class="foot__credit">
        <span>Designed &amp; developed by <strong>Mahmoud Atya Kasem</strong> <span class="foot__dot">·</span> 2025</span>
        <span>Made in Marfa, Texas</span>
      </p>
    </div>
  </footer>
'''


# =====================================================================
# MENU PAGE
# =====================================================================
MENU_BODY = '''
  <main id="main">
    <header class="phero phero--navy">
      <div class="wrap phero__inner">
        <p class="eyebrow">Otto’s · Breakfast, lunch &amp; coffee</p>
        <h1 class="phero__title">The <em>menu</em></h1>
        <p class="phero__lead">Served all day, until we close. Everything is made here, every morning — the bread at five, the pie at six, the coffee all day long.</p>
        <ul class="phero__meta">
          <li>Breakfast until close</li>
          <li>Pie sells out by two</li>
          <li>Gluten-free on request</li>
        </ul>
      </div>
      <img class="phero__art" src="assets/img/d-cherry-pie.webp" alt="" width="1200" height="960" loading="eager" decoding="async" fetchpriority="high">
      <svg class="phero__swash" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M -20 40 C 220 6 420 54 700 30 C 940 10 1140 52 1460 22"/></svg>
    </header>

    <section class="sec sec--cream" id="dishes" aria-label="All dishes">
      <div class="chipsbar">
        <div class="wrap chipsbar__in">
          <div id="chips" role="group" aria-label="Filter dishes" style="display:flex;gap:10px"></div>
          <p class="chipsbar__count" id="mgridCount" aria-live="polite"></p>
        </div>
      </div>
      <div class="wrap">
        <noscript><p class="menu-foot">Please turn on JavaScript to see the full menu, or call us on (432) 555-0142.</p></noscript>
        <div class="mgrid" id="mgrid" style="padding-top:34px"></div>
        <div class="menu-foot">
          <p>Prices include tax and we add nothing. If you have a food allergy or need something changed, tell us before you order — most plates can be made gluten-free or without meat. Tap any dish for a closer look.</p>
          <div class="menu-foot__cta">
            ''' + pill("Book a table", "index.html#book", fill="#0d3f87", ink="#efe6d2", flood="#f1c840", flood_ink="#0d3f87") + '''
            <a class="btn btn--navy" href="index.html#lazy">Spin the lazy Susan
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--navy sec--tight" aria-label="Good to know">
      <div class="wrap">
        <div class="stats stats--3">
          <div class="stat" data-reveal>
            <span class="stat__n">5 am</span>
            <span class="stat__l">The bread goes in the oven at five. The sourdough starter — Dolly — is older than the cafe.</span>
          </div>
          <div class="stat" data-reveal style="--d:90ms">
            <span class="stat__n">12 m</span>
            <span class="stat__l">Our eggs come from a farm down the road and the produce truck arrives every morning at seven.</span>
          </div>
          <div class="stat" data-reveal style="--d:180ms">
            <span class="stat__n">$38</span>
            <span class="stat__l">Whole cherry pies to take home, ordered a day ahead. Pecan is $42. Call us and we will keep one aside.</span>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Dish preview dialog -->
  <div class="dishmodal" id="dishModal" role="dialog" aria-modal="true" aria-labelledby="dishTitle" hidden aria-hidden="true">
    <div class="dishmodal__scrim"></div>
    <div class="dishmodal__box">
      <div class="dishmodal__media">
        <img src="assets/img/d-cherry-pie.webp" alt="" width="1200" height="960">
        <span class="dishmodal__cat"></span>
        <span class="pt" style="--tag-fill:#f1c840;--tag-ink:#0d3f87">''' + PRICE_SVG + '''<span>$0</span></span>
      </div>
      <div class="dishmodal__side">
        <button class="dishmodal__close" type="button" aria-label="Close preview">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>
        </button>
        <p class="eyebrow" style="margin-bottom:12px">Otto’s · Marfa, Texas</p>
        <h2 class="dishmodal__title" id="dishTitle"></h2>
        <p class="dishmodal__note"></p>
        <div class="dishmodal__list">
          <p>What’s in it</p>
          <ul class="dishmodal__ing"></ul>
        </div>
        <div class="dishmodal__pair"><strong>Goes well with</strong><span class="dishmodal__pair-t"></span></div>
        <ul class="dcard__tags dishmodal__tags"></ul>
        <div class="dishmodal__cta">
          ''' + pill("Book a table", "index.html#book", fill="#0d3f87", ink="#efe6d2", flood="#f1c840", flood_ink="#0d3f87") + '''
          <a class="btn btn--navy dishmodal__ls" href="index.html#lazy">See it on the lazy Susan</a>
        </div>
        <div class="dishmodal__pager">
          <button class="dishmodal__prev" type="button">← Previous dish</button>
          <span class="dishmodal__count"></span>
          <button class="dishmodal__next" type="button">Next dish →</button>
        </div>
      </div>
    </div>
  </div>
'''

# =====================================================================
# REVIEWS PAGE
# =====================================================================
def dish_options():
    names = [
        "The full Otto", "Berry waffle", "Two eggs your way", "Pancakes", "Avocado toast", "Buttermilk biscuits",
        "Half burger and chips", "The Main Street BLT", "Tomato soup", "Grilled cheese and tomato", "Chicken salad",
        "Pickle dog", "Black coffee", "Cappuccino", "Iced coffee", "Fresh orange juice", "Cherry pie", "Pecan pie",
    ]
    out = '<option value="">Pick a dish (optional)</option>'
    for n in names:
        out += f'<option value="{n}">{n}</option>'
    return out


def star_pick():
    out = ''
    for n in (5, 4, 3, 2, 1):
        out += (f'<input type="radio" name="rating" id="rvStar{n}" value="{n}">'
                f'<label for="rvStar{n}" title="{n} star{"s" if n > 1 else ""}">{STAR}</label>')
    return out


REVIEWS_BODY = '''
  <main id="main">
    <header class="phero phero--yellow phero--sm">
      <div class="wrap phero__inner">
        <p class="eyebrow">Otto’s · Guest reviews</p>
        <h1 class="phero__title">Kind <em>words</em></h1>
        <p class="phero__lead">What people say after breakfast at the long table. Pull up a chair, read a few — then leave one of your own.</p>
        <ul class="phero__meta">
          <li>4.9 average from 1,284 reviews</li>
          <li>Google · Tripadvisor · this room</li>
          <li>Updated every week</li>
        </ul>
      </div>
      <img class="phero__art" src="assets/img/d-pancakes.webp" alt="" width="1200" height="960" loading="eager" decoding="async" fetchpriority="high">
      <svg class="phero__swash" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M -20 34 C 240 60 460 8 720 34 C 980 58 1180 10 1460 36"/></svg>
    </header>

    <section class="sec sec--cream" aria-label="Rating summary">
      <div class="wrap">
        <div class="rsum">
          <div class="rsum__score" data-reveal>
            <div class="rsum__num">4.9 <small>out of 5</small></div>
            <span class="stars" role="img" aria-label="4.9 out of 5 stars">''' + (STAR * 5) + '''</span>
            <p>From <span id="rCount">1,284</span> guest reviews across Google, Tripadvisor and the notebook we keep by the till. We read every one — usually over the last slice.</p>
          </div>
          <div data-reveal style="--d:120ms">
            <div class="rbars" aria-hidden="true">
              <div class="rbar"><span>Food</span><div class="rbar__track"><i class="rbar__fill" style="--w:100%"></i></div><span>5.0</span></div>
              <div class="rbar"><span>Coffee</span><div class="rbar__track"><i class="rbar__fill" style="--w:96%"></i></div><span>4.9</span></div>
              <div class="rbar"><span>Service</span><div class="rbar__track"><i class="rbar__fill" style="--w:92%"></i></div><span>4.8</span></div>
              <div class="rbar"><span>The room</span><div class="rbar__track"><i class="rbar__fill" style="--w:95%"></i></div><span>4.9</span></div>
            </div>
            <div class="rsum__chips">
              <span>Cherry pie · 5.0</span>
              <span>The long table · 4.9</span>
              <span>Worth the drive · 5.0</span>
              <span>Free coffee refills · 4.9</span>
              <span>Dogs welcome · 5.0</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--cream" style="padding-top:0" aria-label="Featured review">
      <div class="wrap">
        <figure class="rfeat" data-reveal>
          <div class="rfeat__mark" aria-hidden="true">“</div>
          <div>
            <blockquote>Three generations of our family at one long table, strangers passing the jam. The pie was still warm. I have never felt more at home in a restaurant.</blockquote>
            <figcaption>
              <span class="avatar" aria-hidden="true">MW</span>
              <strong>Margaret &amp; Walt Dunmore</strong>
              <span>Odessa, TX · Nov 2026</span>
              <span class="stars" role="img" aria-label="5 out of 5 stars">''' + (STAR * 5) + '''</span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>

    <section class="sec sec--cream" style="padding-top:0" aria-label="All reviews">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">From the <em>table</em></h2>
          <p class="sec__lead">Newest first. Reviews left on this site appear at the top the moment they are posted — no waiting, no edits.</p>
        </div>
        <div class="rgrid" id="rgrid"></div>
        <noscript><p class="rgrid__empty">Turn on JavaScript to read the reviews, or find us on Google and Tripadvisor.</p></noscript>
      </div>
    </section>

    <section class="sec sec--navy" id="write" aria-label="Leave a review">
      <div class="wrap">
        <div class="rform">
          <div class="rform__intro" data-reveal>
            <p class="eyebrow">Leave a review</p>
            <h2 class="sec__title">Been in?<br><em>Tell us.</em></h2>
            <p>Good or bad, we want to hear it. Your review goes straight onto this page with your first name, city and star rating. We never show your email, and we never delete a review because it stings.</p>
            <p>Prefer to write privately? Email <a href="mailto:hello@ottosmarfa.com" style="color:#f1c840">hello@ottosmarfa.com</a> and it lands on June’s desk.</p>
          </div>
          <div class="rform__box" data-reveal style="--d:120ms">
            <form id="reviewForm" novalidate>
              <div class="rform__row">
                <div class="field">
                  <label for="rvName">Your name</label>
                  <input id="rvName" name="name" type="text" autocomplete="name" placeholder="First and last" maxlength="60" required>
                </div>
                <div class="field">
                  <label for="rvDish">A dish you had</label>
                  <select id="rvDish" name="dish">''' + dish_options() + '''</select>
                </div>
              </div>
              <div class="field">
                <label id="rvStarsLabel">Your rating</label>
                <div class="starpick" role="radiogroup" aria-labelledby="rvStarsLabel">''' + star_pick() + '''</div>
                <p class="rform__note" style="margin:6px 0 0">Tap a star — five is “I am already planning the next visit”.</p>
              </div>
              <div class="field">
                <label for="rvBody">Your review</label>
                <textarea id="rvBody" name="body" maxlength="600" placeholder="What did you eat? Who did you sit next to? Was the pie warm?" required></textarea>
              </div>
              <button class="btn btn--yellow" type="submit">Post my review
                <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
              </button>
              <p class="form__done" id="rvDone" role="status" hidden></p>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>
'''

# =====================================================================
# STORY PAGE
# =====================================================================
STORY_BODY = '''
  <main id="main">
    <header class="phero phero--cream">
      <div class="wrap phero__inner">
        <p class="eyebrow">Otto’s · Our story</p>
        <h1 class="phero__title">One table, <em>since 2019</em></h1>
        <p class="phero__lead">Otto’s is a small cafe on Main Street in Marfa, Texas. One oven, one long pine table, one pot of coffee that never quite runs dry.</p>
        <ul class="phero__meta">
          <li>Opened in 2019</li>
          <li>Open every day, 6 am – 3 pm</li>
          <li>Still one room</li>
        </ul>
      </div>
      <img class="phero__art" src="assets/img/d-croissant.webp" alt="" width="1200" height="960" loading="eager" decoding="async" fetchpriority="high">
      <svg class="phero__swash" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M -20 40 C 220 6 420 54 700 30 C 940 10 1140 52 1460 22"/></svg>
    </header>

    <section class="sec sec--cream" aria-label="How it started">
      <div class="wrap">
        <div class="story-intro">
          <div data-reveal>
            <p class="statement">A cafe should feel like <em>somebody’s kitchen</em> — because for a long time, ours was.</p>
            <div class="story-intro__body">
              <p>June and Otto met behind a counter in Alpine, married a year later, and spent the next decade talking about a room of their own. In the spring of 2019 they found it: a narrow, sunlit space on Main Street with a broken oven and a floor that sloped toward the door.</p>
              <p>They opened with a card table, six borrowed stools, one sourdough starter and a hand-written sign. The plan was simple — bake bread, cook eggs properly, keep the coffee coming, and give everybody somewhere to sit together.</p>
              <p>Seven years on, not much has changed except the size of the table. The bread still goes in at five. The pie still comes out at six. And the person next to you is still somebody you have not met yet.</p>
            </div>
            <p class="sig">— June &amp; Otto</p>
          </div>
          <div class="story-stack" data-reveal style="--d:140ms">
            <figure class="taped" style="--tilt:-2.4deg">
              <img src="assets/img/nav-table.webp" alt="The long table at Otto’s, laid with a blue checkered cloth, pancakes and coffee" width="1600" height="1376" loading="lazy">
              <figcaption>The long table, every morning</figcaption>
            </figure>
            <figure class="taped">
              <img src="assets/img/d-biscuits.webp" alt="Two buttermilk biscuits with honey butter and jam" width="900" height="900" loading="lazy">
              <figcaption>Baked at five</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--cream" style="padding-top:0" aria-label="Our years on Main Street">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">How we got <em>here</em></h2>
          <p class="sec__lead">A few dates that mattered. Most of the important ones are not on this list — they are the mornings in between.</p>
        </div>
        <ol class="tlx">
          <li class="mile" data-reveal><span class="mile__year">2019</span><div><h3>A bakery counter and six stools</h3><p>June started with one oven, a sourdough starter named Dolly and a card table at the back of a friend’s gallery on Highland Avenue. Coffee was free until the bread ran out — it usually ran out by nine.</p></div></li>
          <li class="mile" data-reveal><span class="mile__year">2020</span><div><h3>The long table arrives</h3><p>When the gallery next door closed, we knocked through the wall and found a fourteen-foot pine table in the barn behind it. We sanded it for a week. From then on, everybody who walked in was told the same thing: sit down, there is room.</p></div></li>
          <li class="mile" data-reveal><span class="mile__year">2022</span><div><h3>Pie at six in the morning</h3><p>The cherry pie started as a Friday treat for the bakery crew. By the second Friday we were baking four, then twelve. Now it is the first thing in the oven at six and the first thing gone by two.</p></div></li>
          <li class="mile" data-reveal><span class="mile__year">2024</span><div><h3>The coffee gets its own room</h3><p>We bought a second-hand roaster from a cafe in Alpine and started roasting our own house blend out back. Same beans in the black coffee, the cold brew and the cappuccino — and the whole street smells like it on Tuesdays.</p></div></li>
          <li class="mile" data-reveal><span class="mile__year">2025</span><div><h3>Best breakfast in West Texas</h3><p>The readers of Texas Monthly’s Small Town issue voted us Best Breakfast in West Texas. We framed the page and hung it by the door, and then went back to work — the lunch rush was starting.</p></div></li>
          <li class="mile" data-reveal><span class="mile__year">2026</span><div><h3>Still one table</h3><p>We have turned down every offer to open a second room. One table, one oven, one pot of coffee. You are welcome to all three.</p></div></li>
        </ol>
      </div>
    </section>

    <section class="sec sec--yellow" aria-label="What we believe">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">Three things we <em>won’t change</em></h2>
          <p class="sec__lead">Everything else is up for discussion. These are not.</p>
        </div>
        <div class="vals">
          <div class="val" data-reveal><span class="val__n">01</span><h3>Baked here, every morning</h3><p>The bread is mixed at five, the pies go in at six, the biscuits at seven. If we did not make it, we do not serve it. The jams, the pickles and the cherry sauce are all ours too.</p></div>
          <div class="val" data-reveal style="--d:100ms"><span class="val__n">02</span><h3>Sit down with strangers</h3><p>There is one table, and everybody sits at it. Slide in next to somebody. You will not be sitting next to them for long.</p></div>
          <div class="val" data-reveal style="--d:200ms"><span class="val__n">03</span><h3>Leave fuller than you came</h3><p>Big plates, free coffee refills until we close, and a slice of pie for the road. Nobody leaves hungry unless they want to.</p></div>
        </div>
      </div>
    </section>

    <section class="sec sec--navy" aria-label="Otto’s by the numbers">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">Seven years, <em>counted</em></h2>
          <p class="sec__lead">A year at Otto’s, roughly — give or take a few hundred loaves.</p>
        </div>
        <div class="stats">
          <div class="stat" data-reveal><span class="stat__n" data-count="9200">0</span><span class="stat__l">Pies baked in a year — cherry first, pecan a close second</span></div>
          <div class="stat" data-reveal style="--d:80ms"><span class="stat__n" data-count="1150">0</span><span class="stat__l">Cups of coffee poured in a week, refills included</span></div>
          <div class="stat" data-reveal style="--d:160ms"><span class="stat__n" data-count="320">0</span><span class="stat__l">Loaves out of the oven every week, sliced thick</span></div>
          <div class="stat" data-reveal style="--d:240ms"><span class="stat__n" data-count="7">0</span><span class="stat__l">Years on Main Street, and not one of them quiet</span></div>
        </div>
      </div>
    </section>

    <section class="sec sec--cream" aria-label="Photos of the room">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">The <em>room</em></h2>
          <p class="sec__lead">The long table, the counter, the dog on the step. Photos by guests, taped to the wall by us.</p>
        </div>
        <div class="gal gal--light">
          <figure data-reveal><img src="assets/img/p-last-slice.webp" alt="A plate of pie and a slice on the table" width="1200" height="1800" loading="lazy" decoding="async"><figcaption>Last slice</figcaption></figure>
          <figure data-reveal style="--d:90ms"><img src="assets/img/p-good-boy.webp" alt="A small dog waiting outside the cafe" width="1200" height="1600" loading="lazy" decoding="async"><figcaption>The greeter</figcaption></figure>
          <figure data-reveal style="--d:180ms"><img src="assets/img/p-save-me-one.webp" alt="The counter and stools at Otto’s at noon" width="1200" height="900" loading="lazy" decoding="async"><figcaption>The counter at noon</figcaption></figure>
          <figure data-reveal style="--d:270ms"><img src="assets/img/p-first-pot.webp" alt="Coffee being poured into a mug" width="683" height="1024" loading="lazy" decoding="async"><figcaption>First pot, 6 am</figcaption></figure>
        </div>
      </div>
    </section>

    <section class="sec sec--cream" style="padding-top:0" aria-label="The people behind Otto’s">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">The people <em>behind it</em></h2>
          <p class="sec__lead">Four of us in the morning, six at the weekend. Most of us have been here longer than the espresso machine.</p>
        </div>
        <div class="crew">
          <div class="crew__card" data-reveal><span class="avatar" aria-hidden="true">JM</span><h3>June M.</h3><p>Founder &amp; baker. Up at four, in by five. The sourdough starter answers to Dolly.</p><span class="crew__since">Since 2019</span></div>
          <div class="crew__card" data-reveal style="--d:90ms"><span class="avatar" aria-hidden="true">OM</span><h3>Otto M.</h3><p>Owner &amp; coffee. Pulls the shots, roasts the beans, and remembers how you like your eggs.</p><span class="crew__since">Since 2019</span></div>
          <div class="crew__card" data-reveal style="--d:180ms"><span class="avatar" aria-hidden="true">ER</span><h3>Elías R.</h3><p>Kitchen. Runs the flat top, tastes everything twice and keeps the pie list honest.</p><span class="crew__since">Since 2021</span></div>
          <div class="crew__card" data-reveal style="--d:270ms"><span class="avatar" aria-hidden="true">WH</span><h3>Wren H.</h3><p>Front of house. Knows every regular’s name and most of their orders before they sit down.</p><span class="crew__since">Since 2023</span></div>
        </div>
      </div>
    </section>

    <section class="sec sec--cream sec--tight" aria-label="Jobs">
      <div class="wrap">
        <div class="jobs" id="jobs" data-reveal>
          <div>
            <h2>Come work the morning with us</h2>
            <p>We are looking for a baker’s assistant and a weekend counter hand who likes getting up early. Pastry experience is welcome but not required — we will teach the lattice. Send a note to <a href="mailto:hello@ottosmarfa.com" style="color:inherit">hello@ottosmarfa.com</a> or walk in before eleven any day.</p>
          </div>
          <a class="btn btn--navy" href="mailto:hello@ottosmarfa.com?subject=Working%20at%20Otto%E2%80%99s">Write to us
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
          </a>
        </div>
      </div>
    </section>
  </main>
'''

# =====================================================================
# CATERING PAGE
# =====================================================================
CATERING_BODY = '''
  <main id="main">
    <header class="phero phero--red">
      <div class="wrap phero__inner">
        <p class="eyebrow">Otto’s · Catering &amp; celebrations</p>
        <h1 class="phero__title">Feed the <em>whole room</em></h1>
        <p class="phero__lead">From a coffee cart outside your gallery opening to the long table at Otto’s for your wedding lunch, we bring the breakfast to you — or bring your people to us.</p>
        <ul class="phero__meta">
          <li>48 hours notice</li>
          <li>12 to 300 guests</li>
          <li>Marfa and within 90 miles</li>
        </ul>
      </div>
      <img class="phero__art phero__art--wide" src="assets/img/s-coffee.webp" alt="" width="1000" height="1000" loading="eager" decoding="async" fetchpriority="high">
      <svg class="phero__swash" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M -20 34 C 240 60 460 8 720 34 C 980 58 1180 10 1460 36"/></svg>
    </header>

    <section class="sec sec--cream" id="packages" aria-label="Catering packages">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">Three ways to <em>cater</em></h2>
          <p class="sec__lead">Every package is cooked the morning of and delivered by the people who made it. Prices are per guest; we send a written quote within one working day.</p>
        </div>
        <div class="pkgs">
          <article class="pkg" data-reveal>
            <p class="pkg__kind">Morning · 3 hours</p>
            <h3>The Coffee Cart</h3>
            <p class="pkg__price"><b>$9</b><span>per guest</span></p>
            <p class="pkg__from">From $540 · 12 to 80 guests</p>
            <ul>
              <li>Our two-group cart and a barista for three hours</li>
              <li>Black coffee, cold brew, cappuccino and oat milk</li>
              <li>Buttermilk biscuits with honey butter and jam</li>
              <li>Paper cups, sugar, spoons and smiles</li>
            </ul>
            <button class="btn btn--navy" type="button" data-pkg="The Coffee Cart">Ask about this
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
            </button>
          </article>
          <article class="pkg pkg--feat" data-reveal style="--d:100ms">
            <span class="pkg__flag">Most booked</span>
            <p class="pkg__kind">Afternoon · delivered</p>
            <h3>The Pie Social</h3>
            <p class="pkg__price"><b>$14</b><span>per guest</span></p>
            <p class="pkg__from">From $840 · 60 guests and up</p>
            <ul>
              <li>Cherry, pecan and apple pie by the slice</li>
              <li>Coffee, iced tea and fresh orange juice</li>
              <li>Local cheese and cracker board</li>
              <li>Delivery, set-up and clean-up in Marfa</li>
            </ul>
            <button class="btn btn--yellow" type="button" data-pkg="The Pie Social">Ask about this
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
            </button>
          </article>
          <article class="pkg" data-reveal style="--d:200ms">
            <p class="pkg__kind">The whole cafe · 3 hours</p>
            <h3>The Long Table</h3>
            <p class="pkg__price"><b>$28</b><span>per guest</span></p>
            <p class="pkg__from">From $1,680 · 14 to 34 guests</p>
            <ul>
              <li>The room for three hours, doors closed to everyone else</li>
              <li>Full breakfast or lunch menu, cooked to order</li>
              <li>Two pots of coffee and free refills throughout</li>
              <li>Pie for the table at the end — cherry and pecan</li>
            </ul>
            <button class="btn btn--navy" type="button" data-pkg="The Long Table">Ask about this
              <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
            </button>
          </article>
        </div>
      </div>
    </section>

    <section class="sec sec--red sec--tight" aria-label="Catering photos">
      <div class="wrap">
        <div class="cat-gal">
          <figure class="taped" style="--tilt:-2deg" data-reveal>
            <img src="assets/img/d-biscuits.webp" alt="Buttermilk biscuits with honey butter" width="900" height="900" loading="lazy">
            <figcaption>Baked the morning of</figcaption>
          </figure>
          <figure class="taped" data-reveal style="--d:100ms">
            <img src="assets/img/d-cappuccino.webp" alt="A cappuccino with latte art" width="900" height="900" loading="lazy">
            <figcaption>Cart coffee, poured to order</figcaption>
          </figure>
          <figure class="taped" data-reveal style="--d:200ms">
            <img src="assets/img/nav-table.webp" alt="The long table laid for breakfast" width="1600" height="1376" loading="lazy">
            <figcaption>The long table, yours for the morning</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="sec sec--navy" aria-label="How it works">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">From first note to <em>first bite</em></h2>
          <p class="sec__lead">Simple for you, and we do the hard parts — the early alarm, the heavy lifting, the washing up.</p>
        </div>
        <div class="steps">
          <div class="step" data-reveal><span class="step__n">01</span><h3>Tell us the date</h3><p>Send the form below or call. A rough headcount and the time you want to eat is all we need to start.</p></div>
          <div class="step" data-reveal style="--d:80ms"><span class="step__n">02</span><h3>We plan the menu</h3><p>We send a menu and a written quote within one working day, and hold your date for 48 hours while you decide.</p></div>
          <div class="step" data-reveal style="--d:160ms"><span class="step__n">03</span><h3>We cook the morning of</h3><p>Bread at five, pie at six, on your table by the time you asked for. We deliver anywhere in Marfa and up to 90 miles.</p></div>
          <div class="step" data-reveal style="--d:240ms"><span class="step__n">04</span><h3>You take the credit</h3><p>We set up, serve and slip out quietly. You keep the leftovers and the compliments.</p></div>
        </div>
      </div>
    </section>

    <section class="sec sec--cream" id="inquiry" aria-label="Catering inquiry">
      <div class="wrap">
        <div class="inq">
          <div class="inq__intro" data-reveal>
            <p class="eyebrow">Catering inquiry</p>
            <h2 class="sec__title">Tell us about <em>your day</em></h2>
            <p>Fill in the note and we will come back to you within one working day with a menu and a price. No deposit until you are happy with both.</p>
            <ul class="inq__list">
              <li><b>01</b><span>Call us, 8 am – 4 pm, on <a href="tel:+14325550142" style="color:inherit">(432) 555-0142</a>. Ask for June.</span></li>
              <li><b>02</b><span>Email <a href="mailto:hello@ottosmarfa.com" style="color:inherit">hello@ottosmarfa.com</a> — we answer the same day.</span></li>
              <li><b>03</b><span>Or come in to 214 Main Street and ask at the counter. Coffee is on us while we plan.</span></li>
            </ul>
          </div>
          <div class="inq__box" data-reveal style="--d:120ms">
            <form id="inqForm" novalidate>
              <h3>Request a quote</h3>
              <p>We answer every note within one working day.</p>
              <div class="inq__row">
                <div class="field"><label for="inqName">Your name</label><input id="inqName" name="name" type="text" autocomplete="name" placeholder="First and last" maxlength="60" required></div>
                <div class="field"><label for="inqPhone">Phone</label><input id="inqPhone" name="phone" type="tel" autocomplete="tel" placeholder="(432) 555 0100" maxlength="24" required></div>
              </div>
              <div class="inq__row">
                <div class="field"><label for="inqEmail">Email (optional)</label><input id="inqEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="120"></div>
                <div class="field"><label for="inqKind">What is it for?</label>
                  <select id="inqKind" name="kind">
                    <option value="catering">Catering</option>
                    <option value="event">Private event</option>
                    <option value="press">Press or media</option>
                    <option value="other">Something else</option>
                  </select>
                </div>
              </div>
              <div class="inq__row">
                <div class="field"><label for="inqDay">Date (optional)</label><input id="inqDay" name="day" type="date"></div>
                <div class="field"><label for="inqGuests">Guests (optional)</label><input id="inqGuests" name="guests" type="number" min="1" max="500" inputmode="numeric" placeholder="e.g. 40"></div>
              </div>
              <div class="field"><label for="inqMsg">Your plans</label><textarea id="inqMsg" name="message" maxlength="800" placeholder="Where, when, how many, and anything we should know about the menu…" required></textarea></div>
              <button class="btn btn--yellow" type="submit">Send the note
                <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg>
              </button>
              <p class="form__done" id="inqDone" role="status" hidden></p>
            </form>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--yellow" id="gift" aria-label="Gift cards">
      <div class="wrap">
        <div class="gift">
          <div class="gift__copy" data-reveal>
            <p class="eyebrow">Gift cards</p>
            <h2 class="sec__title">Give somebody <em>breakfast</em></h2>
            <p>A gift card from Otto’s is good for anything on the menu — a stack of pancakes, a slice of pie, or a slow morning at the long table. They come on a navy card in a yellow envelope, and we can post one anywhere in the US or hold it behind the counter for you.</p>
            <div class="phero__row">
              <a class="btn btn--navy" href="tel:+14325550142">Call to order one — (432) 555-0142</a>
              <a class="btn btn--ghost" href="visit.html">Or ask in person</a>
            </div>
          </div>
          <div data-reveal style="--d:140ms">
            <div class="giftcard" aria-hidden="true">
              <div class="giftcard__logo">Otto’s</div>
              <div class="giftcard__mid"><span>Gift card</span><b>Breakfast is on us</b></div>
              <div class="giftcard__foot">214 MAIN STREET · MARFA, TEXAS</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>
'''

# =====================================================================
# VISIT PAGE
# =====================================================================
VISIT_BODY = '''
  <main id="main">
    <header class="phero phero--sky">
      <div class="wrap phero__inner">
        <p class="eyebrow">Otto’s · Visit us</p>
        <h1 class="phero__title">Main Street, <em>Marfa</em></h1>
        <p class="phero__lead">214 Main Street, Marfa, Texas 79843. We are the navy-blue room on the north side of Main, between the hotel and the bookshop. Look for the yellow chairs on the step.</p>
        <ul class="phero__meta">
          <li>Open every day</li>
          <li>6 am – 3 pm</li>
          <li>Walk-ins always welcome</li>
        </ul>
      </div>
      <img class="phero__art" src="assets/img/d-black-coffee.webp" alt="" width="1200" height="960" loading="eager" decoding="async" fetchpriority="high">
      <svg class="phero__swash" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M -20 40 C 220 6 420 54 700 30 C 940 10 1140 52 1460 22"/></svg>
    </header>

    <section class="sec sec--cream" aria-label="Hours and directions">
      <div class="wrap">
        <div class="vgrid">
          <div class="vcard" data-reveal>
            <h2>Hours</h2>
            <p>Coffee is on at six, the kitchen closes at half past two, and the door locks at three. When the pie is gone, it is gone — usually by two.</p>
            <ul class="hours">
              <li data-day="0"><span>Sunday</span><span>6 am – 3 pm</span></li>
              <li data-day="1"><span>Monday</span><span>6 am – 3 pm</span></li>
              <li data-day="2"><span>Tuesday</span><span>6 am – 3 pm</span></li>
              <li data-day="3"><span>Wednesday</span><span>6 am – 3 pm</span></li>
              <li data-day="4"><span>Thursday</span><span>6 am – 3 pm</span></li>
              <li data-day="5"><span>Friday</span><span>6 am – 3 pm</span></li>
              <li data-day="6"><span>Saturday</span><span>6 am – 3 pm</span></li>
            </ul>
            <p class="openbadge" data-open-badge><i aria-hidden="true"></i><span data-open-status>Closed now, opens 6 am</span></p>
            <p style="margin:16px 0 0;font-size:13px;line-height:1.55;color:rgba(13,63,135,.72)">Holidays: we close only on Thanksgiving Day and Christmas Day. On Christmas Eve we serve until noon.</p>
          </div>
          <div data-reveal style="--d:120ms">
            <figure class="map">
              <svg viewBox="0 0 600 400" role="img" aria-label="Hand-drawn map: Otto’s sits on the north side of Main Street at Highland Avenue in Marfa, Texas." font-family="'General Sans', system-ui, sans-serif">
                <rect width="600" height="400" fill="#f7f1e2"/>
                <g fill="#c9d7e8">
                  <rect x="36" y="28" width="104" height="128" rx="8"/>
                  <rect x="192" y="28" width="250" height="128" rx="8"/>
                  <rect x="478" y="28" width="96" height="128" rx="8"/>
                  <rect x="192" y="250" width="250" height="118" rx="8"/>
                  <rect x="478" y="250" width="96" height="118" rx="8"/>
                  <rect x="36" y="250" width="104" height="118" rx="8" fill="#f1c840"/>
                </g>
                <g fill="#0d3f87">
                  <rect x="-10" y="198" width="620" height="34"/>
                  <rect x="158" y="-10" width="20" height="420"/>
                  <rect x="468" y="-10" width="16" height="420"/>
                </g>
                <path d="M -10 215 H 610" stroke="#f1c840" stroke-width="2.4" stroke-dasharray="14 12"/>
                <g fill="#efe6d2" font-size="10.5" font-weight="500" letter-spacing="3">
                  <text x="392" y="190" fill="#0d3f87">MAIN STREET</text>
                  <text x="172" y="360" transform="rotate(-90 172 360)">HIGHLAND AVE</text>
                  <text x="480" y="340" transform="rotate(-90 480 340)">AUSTIN ST</text>
                </g>
                <g fill="#0d3f87" opacity=".55" font-size="9.5" font-weight="500" letter-spacing="2" text-anchor="middle">
                  <text x="88" y="314" fill="#0d3f87" opacity="1">COURTHOUSE</text>
                  <text x="316" y="322">FREE PARKING</text>
                  <text x="88" y="96">HOTEL</text>
                  <text x="524" y="96">BOOKS</text>
                </g>
                <!-- Otto's building -->
                <g>
                  <rect x="262" y="78" width="108" height="88" rx="9" fill="#0d3f87"/>
                  <rect x="262" y="78" width="108" height="17" rx="8" fill="#f1c840"/>
                  <text x="316" y="139" text-anchor="middle" font-family="'Slow Morning', cursive" font-size="34" fill="#efe6d2">Otto’s</text>
                </g>
                <g class="map__pin">
                  <path d="M316 34 C 334 34 346 47 346 62 C 346 79 325 92 316 98 C 307 92 286 79 286 62 C 286 47 298 34 316 34 Z" fill="#d95848" stroke="#f7f1e2" stroke-width="3"/>
                  <circle cx="316" cy="61" r="9" fill="#f7f1e2"/>
                </g>
                <text x="316" y="272" text-anchor="middle" font-size="11.5" font-weight="500" fill="#0d3f87">214 Main St · on the north side</text>
                <!-- compass -->
                <g transform="translate(548 48)">
                  <circle r="21" fill="#f7f1e2" stroke="#0d3f87" stroke-width="1.6"/>
                  <path d="M0 -13 L5 6 L0 2 L-5 6 Z" fill="#0d3f87"/>
                  <text y="18" text-anchor="middle" font-size="8" font-weight="500" fill="#0d3f87" letter-spacing="1">N</text>
                </g>
              </svg>
            </figure>
            <div class="vcard">
              <h2>Getting here</h2>
              <ul class="vrows">
                <li><b>Address</b><span>214 Main Street, Marfa, Texas 79843 — north side, between the hotel and the bookshop.</span></li>
                <li><b>Parking</b><span>Free on Main Street and around the courthouse square. Two short-stay spaces behind us for pickups.</span></li>
                <li><b>From US-90</b><span>Turn north onto Highland Avenue. We are the second door on the right, with the yellow chairs outside.</span></li>
                <li><b>By plane</b><span>Midland (MAF) and El Paso (ELP) are both about three hours by car. Alpine is forty minutes south.</span></li>
                <li><b>Good to know</b><span>Dogs welcome on the step and at the tables outside. Free wifi. Cards, phones and cash all taken.</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="sec sec--yellow sec--tight" aria-label="Contact">
      <div class="wrap">
        <div class="contact-cards">
          <a class="ccard" href="tel:+14325550142" data-reveal><span>Call or text</span><b>(432) 555-0142</b></a>
          <a class="ccard" href="mailto:hello@ottosmarfa.com" data-reveal style="--d:80ms"><span>Email</span><b>hello@ottosmarfa.com</b></a>
          <a class="ccard" href="https://www.instagram.com/" target="_blank" rel="noopener" data-reveal style="--d:160ms"><span>Instagram</span><b>@ottosmarfa</b></a>
          <a class="ccard" href="index.html#book" data-reveal style="--d:240ms"><span>Book online</span><b>Tables for 1–8</b></a>
        </div>
      </div>
    </section>

    <section class="sec sec--cream" id="whats-on" aria-label="What’s on">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">What’s <em>on</em></h2>
          <p class="sec__lead">Small things we do every week, plus a few that only happen once a season. No tickets, no fuss — just turn up.</p>
        </div>
        <ul class="whatson">
          <li class="wo" data-reveal><span class="wo__when">Fridays, 2 pm</span><div><h3>Pie hour</h3><p>Whatever pie is left at two o’clock goes out by the slice at half price, with a free refill of black coffee. Stay and help us finish the tin.</p></div><span class="wo__tag">Every week</span></li>
          <li class="wo" data-reveal><span class="wo__when">Saturdays, 8 am</span><div><h3>The bake walk</h3><p>A short walk down Main Street with a warm biscuit and a paper cup of coffee, ending back at the long table for a second one. Free, no booking.</p></div><span class="wo__tag">Every week</span></li>
          <li class="wo" data-reveal><span class="wo__when">First Sunday, 9 am</span><div><h3>Coffee cupping</h3><p>Taste the new house blend next to the last one and tell us which you prefer. It genuinely decides what we buy next.</p></div><span class="wo__tag">Monthly</span></li>
          <li class="wo" data-reveal><span class="wo__when">Fri – Sun, from 7 pm</span><div><h3>Supper at the long table</h3><p>Six nights a season we clear the room, light candles and serve one set menu at the big table. Dates go out on Instagram and sell out the same evening.</p></div><span class="wo__tag">Seasonal</span></li>
          <li class="wo" data-reveal><span class="wo__when">Clear nights, 5 am</span><div><h3>Late breakfast for early risers</h3><p>On Marfa Lights nights we open the doors at five and put the coffee on early. Bring a coat; the walk out is cold and the light is worth it.</p></div><span class="wo__tag">Weather permitting</span></li>
        </ul>
      </div>
    </section>

    <section class="sec sec--navy" id="faq" aria-label="Questions">
      <div class="wrap">
        <div class="sec__head">
          <h2 class="sec__title">Good to <em>know</em></h2>
          <p class="sec__lead">The questions we get asked at the counter, answered before you have to ask.</p>
        </div>
        <div class="faq">
          <details data-reveal open><summary>Do I need to book a table?<span class="faq__ic" aria-hidden="true"></span></summary><p>No. Walk-ins are always welcome, and there is usually room at the long table. For six or more, or for a particular time, <a href="index.html#book">book online</a> up to 40 days ahead — it takes half a minute.</p></details>
          <details data-reveal><summary>When does the pie sell out?<span class="faq__ic" aria-hidden="true"></span></summary><p>Usually by two o’clock, sometimes sooner at the weekend. If you are coming for cherry pie, come before noon. Whole pies can be ordered a day ahead — see <a href="menu.html">the menu</a>.</p></details>
          <details data-reveal><summary>Can I bring my dog?<span class="faq__ic" aria-hidden="true"></span></summary><p>Yes — well-behaved dogs are welcome at the tables outside and on the step. There is a bowl of water by the door and a jar of biscuits behind the counter, so ask.</p></details>
          <details data-reveal><summary>Is there something for vegetarians and vegans?<span class="faq__ic" aria-hidden="true"></span></summary><p>Plenty. Pancakes, waffles, tomato soup, grilled cheese, avocado toast and biscuits are all vegetarian; avocado toast and the fresh orange juice are vegan. Oat milk is always available.</p></details>
          <details data-reveal><summary>Do you have wifi?<span class="faq__ic" aria-hidden="true"></span></summary><p>Yes, free and fast. Nobody will hurry you off the table — most people stay for a second coffee and a book.</p></details>
          <details data-reveal><summary>Can I order a whole pie or a cake?<span class="faq__ic" aria-hidden="true"></span></summary><p>Yes. Whole cherry and pecan pies are $38 and $42, ordered a day ahead by phone or at the counter. For anything bigger, see the <a href="catering.html">catering page</a>.</p></details>
          <details data-reveal><summary>Is the cafe accessible?<span class="faq__ic" aria-hidden="true"></span></summary><p>The front door is step-free, the counter is wheelchair height, and there is an accessible toilet. Tell us when you book if you need the table near the window, and we will keep it for you.</p></details>
          <details data-reveal><summary>Do you take cards?<span class="faq__ic" aria-hidden="true"></span></summary><p>Cards, phones and cash. There is a cash machine two doors down if you forget.</p></details>
        </div>
      </div>
    </section>

    <section class="sec sec--cream sec--tight" aria-label="Privacy and accessibility">
      <div class="wrap">
        <div class="legal">
          <div id="privacy" data-reveal>
            <h3>Privacy</h3>
            <p>We only ask for the details we need to hold your table or answer your note: a name, a phone number and, on the catering page, an email if you give us one. We use them to text or call you back about that table or that event. We do not sell them, and we do not send marketing.</p>
            <p>Booking details are kept for 90 days after your visit and then deleted. Reviews you post here are shown publicly with your name and star rating. Ask us at <a href="mailto:hello@ottosmarfa.com" style="color:inherit">hello@ottosmarfa.com</a> if you want anything removed sooner. This website sets no advertising cookies and no tracking pixels.</p>
          </div>
          <div id="accessibility" data-reveal style="--d:120ms">
            <h3>Accessibility</h3>
            <p>We want everybody to be able to use this site and to visit us. Text can be zoomed to 200% without losing content, the site works with a keyboard, and motion turns off if your device asks for reduced motion. If something here is hard to read or use, call (432) 555-0142 or email us and we will fix it or read it out to you.</p>
            <p>At the cafe: step-free entry, an accessible toilet, large-print menus at the counter and a quiet table by the window whenever you need it. Tell us when you book and we will have it ready.</p>
          </div>
        </div>
      </div>
    </section>
  </main>
'''




def write(name, html):
    path = os.path.join(PUBLIC, name)
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", name, len(html), "bytes")


def page(title, desc, body_class, cur, body, scripts):
    js = ''.join(f'\n  <script src="{s}"></script>' for s in scripts)
    return (head(title, desc, body_class) + nav(cur) + body + footer() +
            f'  <script src="site.js"></script>{js}\n</body>\n</html>\n')


PAGES = [
    ("menu.html", page(
        "The menu — Otto’s cafe, Marfa, Texas",
        "The full Otto’s menu: breakfast, lunch, coffee and pie, served all day on Main Street in Marfa, Texas. See every dish with a photo, price and what is in it.",
        "page page--menu", "menu", MENU_BODY, ["menu.js"])),
    ("reviews.html", page(
        "Guest reviews — Otto’s cafe, Marfa, Texas",
        "What guests say about breakfast at Otto’s in Marfa, Texas. Read reviews, see the ratings and leave your own.",
        "page page--reviews", "reviews", REVIEWS_BODY, ["reviews.js"])),
    ("story.html", page(
        "Our story — Otto’s cafe, Marfa, Texas",
        "The story of Otto’s: one oven, one long pine table and one pot of coffee on Main Street in Marfa, Texas, since 2019.",
        "page page--story", "story", STORY_BODY, [])),
    ("catering.html", page(
        "Catering and celebrations — Otto’s cafe, Marfa, Texas",
        "Catering from Otto’s in Marfa, Texas: the coffee cart, the pie social and the long table. Packages, prices and a quote form.",
        "page page--catering", "catering", CATERING_BODY, [])),
    ("visit.html", page(
        "Visit — Otto’s cafe, Marfa, Texas",
        "Hours, address, directions, what’s on and answers to common questions for Otto’s cafe, 214 Main Street, Marfa, Texas.",
        "page page--visit", "visit", VISIT_BODY, [])),
]

if __name__ == "__main__":
    for name, html in PAGES:
        write(name, html)
