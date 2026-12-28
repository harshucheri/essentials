/* Essentials — cards and insurance, with the reason. */
(() => {
  const view = document.getElementById('view');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = (n) => n == null ? '—' : (n < 0 ? '\u2212\u20b9' : '\u20b9') + Math.abs(Math.round(n)).toLocaleString('en-IN');
  const cr = (n) => n == null ? '—' : n >= 10000000 ? '₹' + (n/10000000).toFixed(n%10000000?1:0).replace(/\.0$/,'') + ' crore' : '₹' + (n/100000).toFixed(n%100000?1:0).replace(/\.0$/,'') + ' lakh';
  let D = { cards: [], guide: [], ins: null };
  const state = { tier: 'All', sort: 'net150' };

  const TIERS = ['All','Super premium','Premium','Mid','Cashback','Fuel','Business','Entry'];
  const SORTS = [['net150','\u20b91.5L a month'],['net40','\u20b940,000 a month'],['fee_annual','Lowest fee']];

  async function boot() {
    try {
      const [c, g, i] = await Promise.all([
        fetch('data/cards.json').then(r => r.json()),
        fetch('data/guide.json').then(r => r.json()),
        fetch('data/insurance.json').then(r => r.json())
      ]);
      D = { cards: c, guide: g, ins: i };
    } catch (e) {
      view.innerHTML = '<div class="wrap"><p class="empty">Could not load the data. Reload the page.</p></div>';
      return;
    }
    route();
  }

  function route() {
    const h = (location.hash || '#/').replace(/^#\/?/, '').split('/').filter(Boolean);
    window.scrollTo(0, 0);
    document.querySelectorAll('.nav a').forEach(a => a.removeAttribute('aria-current'));
    let html;
    if (!h.length) html = home();
    else if (h[0] === 'cards') { document.getElementById('nav-cards').setAttribute('aria-current','page'); html = h[1] ? cardDetail(h[1]) : cardsIndex(); }
    else if (h[0] === 'insurance') { document.getElementById('nav-insurance').setAttribute('aria-current','page'); html = h[1] ? needPage(h[1]) : insuranceIndex(); }
    else if (h[0] === 'later') html = later();
    else html = home();
    view.innerHTML = html;
    if (h[0] === 'cards' && !h[1]) bindCards();
    if (h[0] === 'cards' && h[1]) window.scrollTo(0,0);
  }

  /* ---------- home ---------- */
  function home() {
    const cards = D.cards.length, needs = D.ins ? D.ins.needs.length : 0;
    return `<div class="wrap">
      <div class="hero">
        <p class="kicker">Delhi \u00b7 checked 28 Dec 2026</p>
        <h1>The things you only have to think about once a year.</h1>
        <p class="lede">Which card to use for what, and which insurance is actually worth buying. Each answer says why, and what it costs you to be wrong.</p>
        <div class="tiles">
          <a class="tile" href="#/cards">
            <div class="t-kick">Cards</div>
            <h3>${cards} cards, by what they are for</h3>
            <p>Ranked on what each one returns after its own fee, caps and redemption value. Best for travel, fuel, cashback, business.</p>
            <div class="t-go">Open cards \u2192</div>
          </a>
          <a class="tile" href="#/insurance">
            <div class="t-kick">Insurance</div>
            <h3>${needs} covers, and what decides them</h3>
            <p>Health, term, vehicle, travel. The clause that decides the claim, the plan worth buying, and the trade-off in plain words.</p>
            <div class="t-go">Open insurance \u2192</div>
          </a>
        </div>
      </div>
      <div class="sect">
        <div class="sect-h"><h2>Growing into it</h2><span class="count">Later</span></div>
        <div class="later">
          <div class="l"><b>Loans</b><span>Home, car, personal: what the rate really costs.</span><em>Next</em></div>
          <div class="l"><b>Taxes</b><span>The deductions and deadlines that repeat every year.</span><em>Next</em></div>
          <div class="l"><b>Warranties</b><span>What you own, until when, and what voids it.</span><em>Next</em></div>
          <div class="l"><b>Documents</b><span>PAN, Aadhaar, passport, policy numbers: where they are.</span><em>Next</em></div>
        </div>
        <p class="note" style="margin-top:14px">The app is built so each of these slots in as its own section, with the same shape: the fact, the choice, the reason.</p>
      </div>
      <div class="foot"><p>Nothing here is a quote. Every figure is dated and every recommendation names its trade-off.</p></div>
    </div>`;
  }

  /* ---------- cards ---------- */
  function cardsIndex() {
    return `<div class="wrap">
      <div class="hero">
        <p class="kicker">Cards \u00b7 29 checked 27 Dec 2026</p>
        <h1>Which card for what.</h1>
        <p class="lede">Every card priced on what it returns after its own fee, caps and redemption value: net rupees a year at \u20b940,000 and \u20b91.5 lakh of monthly spend. A card that only pays above a lakh a month says so.</p>
      </div>
      <div class="sect">
        <div class="sect-h"><h2>If you are choosing one</h2><span class="count">10 answers</span></div>
        <div class="guide">${D.guide.map(g => {
          const c = D.cards.find(x => x.id === g.pick) || {};
          return `<div class="g">
            <div class="g-q">${esc(g.q)}</div>
            <div class="g-pick"><b>${esc(c.name)}</b><span>${esc(c.bank)} \u00b7 ${money(c.net150)}/yr at \u20b91.5L \u00b7 ${money(c.net40)} at \u20b940k</span></div>
            <p>${esc(g.why)}</p>
            <div class="g-trade"><b>The trade-off</b>${esc(g.trade)}</div>
            <a class="g-open" href="#/cards/${esc(g.pick)}">Open the card \u2192</a>
          </div>`;
        }).join('')}</div>
      </div>
      <div class="sect">
        <div class="sect-h"><h2>All 29</h2><span class="count" id="shown"></span></div>
        <div class="controls" role="group" aria-label="Filter by tier">
          ${TIERS.map(t => `<button class="chip" data-tier="${esc(t)}" aria-pressed="${t === state.tier}">${esc(t)}</button>`).join('')}
        </div>
        <div class="controls" role="group" aria-label="Sort">
          ${SORTS.map(([k, l]) => `<button class="chip" data-sort="${k}" aria-pressed="${k === state.sort}">By ${l}</button>`).join('')}
        </div>
        <div class="search"><input id="q" type="search" placeholder="Search a card or a bank" aria-label="Search cards" autocomplete="off"></div>
        <div class="rows" id="cardlist" style="margin-top:14px"></div>
      </div>
      <div class="block">
        <h3>How the numbers are made</h3>
        <p class="note">Spend mix assumed the same for every card: travel 15%, dining 15%, grocery 15%, online shopping 20%, utilities 8%, fuel 8%, other 19%. Rent, EMI and wallet loads earn nothing and are left out. Annual fee is charged with 18% GST unless the spend waiver is met. Points are valued at what the card's own transfer or redemption route gives, not at a headline rate.</p>
        <p class="note" style="margin-top:10px">Two spend levels: \u20b940,000 and \u20b91.5 lakh a month. A card can be top of one and useless at the other, which is the point of showing both.</p>
      </div>
      <div class="block">
        <h3>Not verified</h3>
        <p class="note">Terms are as checked on 27 Dec 2026 from bank pages and the 2027 change notices. Where a bank has announced a change that lands in 2027, the card is priced on the new terms and the date is on the card. Fees and caps change often: check the card's own page before applying.</p>
      </div>
    </div>`;
  }

  function cardRows() {
    const q = (document.getElementById('q')?.value || '').toLowerCase().trim();
    let list = D.cards.filter(c => state.tier === 'All' || c.tier === state.tier);
    if (q) list = list.filter(c => (c.name + ' ' + c.bank + ' ' + c.job).toLowerCase().includes(q));
    list = list.slice().sort((a, b) => state.sort === 'fee_annual' ? a.fee_annual - b.fee_annual : (b[state.sort] || -9e9) - (a[state.sort] || -9e9));
    const el = document.getElementById('shown');
    if (el) el.textContent = list.length + (list.length === 1 ? ' card' : ' cards');
    if (!list.length) return '<p class="empty">No card matches that.</p>';
    return list.map(c => `<a class="row" href="#/cards/${esc(c.id)}">
      <span class="n-badge">${c.number}</span>
      <span class="r-main"><span class="r-title">${esc(c.name)}</span><span class="r-sub">${esc(c.bank)} \u00b7 ${esc(c.tier)} \u00b7 fee ${money(c.fee_annual)}</span></span>
      <span class="r-num"><span class="r-net">${money(c[state.sort === 'fee_annual' ? 'net150' : state.sort])}</span><span class="r-lab">${state.sort === 'fee_annual' ? 'net / yr at 1.5L' : 'net / yr'}</span></span>
      <span class="chev">\u203a</span>
    </a>`).join('');
  }

  function bindCards() {
    const list = document.getElementById('cardlist');
    list.innerHTML = cardRows();
    document.querySelectorAll('[data-tier]').forEach(b => b.addEventListener('click', () => {
      state.tier = b.dataset.tier;
      document.querySelectorAll('[data-tier]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tier === state.tier));
      list.innerHTML = cardRows();
    }));
    document.querySelectorAll('[data-sort]').forEach(b => b.addEventListener('click', () => {
      state.sort = b.dataset.sort;
      document.querySelectorAll('[data-sort]').forEach(x => x.setAttribute('aria-pressed', x.dataset.sort === state.sort));
      list.innerHTML = cardRows();
    }));
    const q = document.getElementById('q');
    if (q) q.addEventListener('input', () => { list.innerHTML = cardRows(); });
  }

  function cardDetail(id) {
    const c = D.cards.find(x => x.id === id);
    if (!c) return '<div class="wrap"><p class="empty">No such card.</p></div>';
    const g = D.guide.filter(x => x.pick === id);
    return `<div class="wrap detail">
      <div class="dhead">
        <p class="kicker">Card ${c.number} of 29 \u00b7 ${esc(c.tier)}</p>
        <h1>${esc(c.name)}</h1>
        <p class="sub">${esc(c.bank)} \u00b7 ${esc(c.job)}</p>
      </div>
      <div class="block">
        <div class="nums">
          <div><div class="lab">Net a year at \u20b91.5L/mo</div><div class="val ${c.net150 < 0 ? 'neg' : ''}">${money(c.net150)}</div></div>
          <div><div class="lab">Net a year at \u20b940k/mo</div><div class="val ${c.net40 < 0 ? 'neg' : ''}">${money(c.net40)}</div></div>
          <div><div class="lab">Annual fee + GST</div><div class="val">${money(c.fee_gst)}</div></div>
          <div><div class="lab">Pays for itself at</div><div class="val">${c.breakeven_month == null ? 'never' : c.breakeven_month === 0 ? 'any spend' : money(c.breakeven_month * 1000) + '/mo'}</div></div>
        </div>
      </div>
      ${g.length ? g.map(x => `<div class="block"><h3>Where it wins</h3><p>${esc(x.q)}. ${esc(x.why)}</p><div class="g-trade" style="margin-top:10px"><b>The trade-off</b>${esc(x.trade)}</div></div>`).join('') : ''}
      <div class="block"><h3>What it earns</h3><p>${esc(c.earn)}</p></div>
      <div class="block"><h3>What caps it</h3><p>${esc(c.caps)}</p></div>
      <div class="block"><h3>Fee and waiver</h3><p>Joining ${money(c.fee_join)}, annual ${money(c.fee_annual)} (${money(c.fee_gst)} with GST). ${c.waiver ? 'Waived above ' + cr(c.waiver) + ' of annual spend.' : 'No spend waiver on the annual fee.'} Foreign currency markup ${esc(c.forex)}.</p></div>
      <div class="block"><h3>What changes</h3><p>${esc(c.change)}</p></div>
      <div class="block"><h3>Where this came from</h3>
        <ul class="srcs">${(c.src || []).map(s => `<li><a href="${esc(s)}" target="_blank" rel="noopener">${esc(s.replace(/^https?:\/\/(www\.)?/, '').slice(0, 78))}</a></li>`).join('')}</ul>
        <p class="note" style="margin-top:12px">Checked ${esc(c.checked)}. The net figures are this app's model, not the bank's claim: your own spend mix will move them.</p>
      </div>
      <a class="back" href="#/cards">\u2190 All cards</a>
    </div>`;
  }

  /* ---------- insurance ---------- */
  function insuranceIndex() {
    const n = D.ins.needs;
    return `<div class="wrap">
      <div class="hero">
        <p class="kicker">Insurance \u00b7 checked 28 Dec 2026</p>
        <h1>Four covers. One clause decides each.</h1>
        <p class="lede">Not the cheapest plan that technically qualifies. The plan that pays when the thing happens, with the clause that decides it named, and the trade-off written down.</p>
      </div>
      <div class="sect">
        <div class="rows">${n.map(x => `<a class="row" href="#/insurance/${esc(x.key)}">
          <span class="r-main"><span class="r-title">${esc(x.title)}</span><span class="r-sub">${esc(x.oneLine)}</span></span>
          <span class="chev">\u203a</span>
        </a>`).join('')}</div>
      </div>
      <div class="block">
        <h3>How to read this</h3>
        <p class="note">Each cover has three parts: what actually decides whether a claim pays, the plan worth buying with its trade-off, and what to check before you pay. Premiums are ranges from published comparisons, not quotes. Your own price depends on age, city and medicals.</p>
      </div>
    </div>`;
  }

  function needPage(key) {
    const x = D.ins.needs.find(n => n.key === key);
    if (!x) return '<div class="wrap"><p class="empty">No such cover.</p></div>';
    return `<div class="wrap detail">
      <div class="dhead">
        <p class="kicker">${esc(x.kicker)}</p>
        <h1>${esc(x.title)}</h1>
        <p class="sub">${esc(x.oneLine)}</p>
      </div>
      <div class="block">
        <div class="callout"><div class="k">The answer</div><p>${esc(x.answer)}</p></div>
      </div>
      ${x.recorded ? `<div class="block"><h3>On record</h3><p class="note">${esc(x.recorded)}</p></div>` : ''}
      <div class="block">
        <h3>What actually matters</h3>
        <ul class="pts">${x.matters.map(m => `<li><b>${esc(m.h)}</b>${esc(m.p)}</li>`).join('')}</ul>
      </div>
      <div class="block">
        <h3>The pick</h3>
        <div class="picks">${x.picks.map(p => `<div class="pick">
          <div class="pick-top"><span class="pick-name">${esc(p.name)}</span><span class="pick-tag">${esc(p.tag)}</span></div>
          <p>${esc(p.why)}</p>
          <div class="facts">${(p.facts || []).map(f => `<span>${esc(f)}</span>`).join('')}</div>
          <div class="tr"><b>Trade-off</b>${esc(p.tradeoff)}</div>
        </div>`).join('')}</div>
        ${x.skip ? `<div class="skip" style="margin-top:14px"><b>Skip</b>${esc(x.skip)}</div>` : ''}
      </div>
      <div class="block">
        <h3>Before you pay</h3>
        <ul class="pts">${x.checks.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      </div>
      <div class="block">
        <h3>Not verified</h3>
        <p class="note">${esc(x.unverified)}</p>
      </div>
      <div class="block">
        <h3>Where this came from</h3>
        <ul class="srcs">${x.sources.map(s => `<li><a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)}</a></li>`).join('')}</ul>
        <p class="note" style="margin-top:12px">Checked ${esc(D.ins.checked)}.</p>
      </div>
      <a class="back" href="#/insurance">\u2190 All covers</a>
    </div>`;
  }

  function later() {
    return `<div class="wrap"><div class="hero"><h1>Not yet.</h1>
      <p class="lede">Loans, taxes, warranties and documents come next, each with the same shape as cards and insurance: the fact, the choice, the reason.</p></div>
      <a class="back" href="#/">\u2190 Home</a></div>`;
  }

  window.addEventListener('hashchange', route);
  boot();
})();
