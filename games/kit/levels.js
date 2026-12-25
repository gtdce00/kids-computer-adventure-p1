/* =========================================================
   ชุดเกมหลายด่าน (levels.js) ใช้คู่กับ kit.js
   เลือกเล่นด่านไหนก่อนก็ได้ · ดาวอยู่บนหน้าจอเท่านั้น ไม่บันทึกข้อมูลใด ๆ
   levels: [{ icon, name, skill, help, run(ctx) }]
   ctx: field, goal(n), hit(), miss(ข้อความ), tell(html), on(el, ชนิด, fn), loop(fn), later(fn, ms), done
   ========================================================= */
(function () {
  'use strict';
  const { $, $$ } = KIT;
  const css = document.createElement('style');
  css.textContent = `
.lvmap{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;margin-top:18px}
@media (max-width:800px){.lvmap{grid-template-columns:repeat(2,minmax(0,1fr))}}
.lvt{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:16px 8px 12px;border-radius:20px;background:#fff;border:var(--b);box-shadow:3px 3px 0 var(--ink);transition:transform .12s}
.lvt:hover{transform:translateY(-4px)}
.lvt .n{position:absolute;left:8px;top:8px;width:32px;height:32px;border-radius:50%;background:var(--c);color:#fff;display:grid;place-items:center;font:700 17px/1 'Mali'}
.lvt .e{font-size:48px;line-height:1.15}.lvt b{font:700 18px/1.25 'Mali'}
.lvt .s{font-size:17px;line-height:1;letter-spacing:1px}.lvt .s i{font-style:normal}.lvt .s i.off{filter:grayscale(1);opacity:.28}
.lvt.next{background:var(--c-soft);animation:lvnext 1.4s ease-in-out infinite}
@keyframes lvnext{50%{box-shadow:3px 3px 0 var(--ink),0 0 0 6px var(--sun)}}
.lvcard{position:relative;padding:14px 18px 18px}
.lvhead{display:flex;align-items:center;gap:12px;margin-bottom:10px}
.lvhead h2{flex:1;font-size:24px}
.lvcount{flex:none;font:700 20px/1 'Mali';padding:10px 14px;border-radius:14px;background:var(--c-soft);border:2px solid var(--c)}
.lvhelp{display:flex;align-items:center;justify-content:center;gap:14px;min-height:70px;font:500 21px/1.4 'Mitr';text-align:center;margin-bottom:10px}
.lvhelp svg{flex:none;width:52px;height:70px}
.lvfield{position:relative;height:clamp(300px,54vh,470px);border:3px solid var(--ink);border-radius:22px;background:linear-gradient(#DDF1FF,#F3FFEA);overflow:hidden;user-select:none;-webkit-user-select:none}
.lvtip{position:absolute;left:50%;bottom:26px;z-index:8;transform:translateX(-50%);max-width:92%;background:var(--no-soft);border:var(--b);border-radius:16px;padding:8px 18px;font-size:19px;pointer-events:none;animation:pop .3s}
.lvover{position:absolute;inset:0;z-index:10;border-radius:23px;background:rgba(255,255,255,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:16px;animation:lvin .25s}
@keyframes lvin{from{opacity:0}}
.lvover h2{font-size:38px}.lvover .st{font-size:60px;line-height:1}.lvover .st span.off{filter:grayscale(1);opacity:.25}
@media (max-height:760px){.kbar .wrap{min-height:60px}.stage{padding:10px 0 16px}.lvhelp{min-height:52px;font-size:19px}.lvhelp svg{height:52px}.lvcard{padding:10px 14px 12px}}
@media (prefers-reduced-motion:reduce){.lvt.next{animation:none}}`;
  document.head.appendChild(css);

  KIT.levels = function (o) {
    const L = o.levels; let got = [], ac = null;
    const starRow = (n) => [1, 2, 3].map((s) => `<i class="${s <= n ? '' : 'off'}">⭐</i>`).join('');
    const leave = () => { if (ac) ac.abort(); ac = null; KIT.gen++; $$('.confetti').forEach((x) => x.remove()); };

    function map() {
      leave();
      const next = L.findIndex((_, k) => !got[k]), played = got.filter(Boolean).length;
      KIT.stage().innerHTML = `<section class="card"><h1 class="center" style="font-size:32px">เลือกด่าน</h1>
        <div class="lvmap">${L.map((l, k) => `<button class="lvt ${k === next ? 'next' : ''}" data-lv="${k}"><span class="n">${k + 1}</span><span class="e" aria-hidden="true">${l.icon}</span><b>${l.name}</b><span class="s" aria-label="${got[k] || 0} ดาว">${starRow(got[k] || 0)}</span></button>`).join('')}</div>
        ${played ? '<div class="row mt"><button class="btn sun" id="lvEnd">🏆 ดูผลรวม</button></div>' : ''}</section>`;
      $$('.lvt').forEach((b) => (b.onclick = () => { KIT.sfx.tap(); play(Number(b.dataset.lv)); }));
      if (played) $('#lvEnd').onclick = finish;
      window.scrollTo(0, 0);
    }

    function finish() {
      leave();
      const ks = L.map((_, k) => k).filter((k) => got[k]);
      KIT.end({ correct: ks.reduce((a, k) => a + got[k], 0), total: ks.length * 3, label: `เล่นผ่าน ${ks.length} ด่าน ได้ดาว`, lesson: o.lesson, review: ks.map((k) => ({ ok: true, text: `ด่าน ${k + 1} ${L[k].name} ${'⭐'.repeat(got[k])}` })) });
    }

    function play(k) {
      leave();
      const l = L[k]; ac = new AbortController(); const sig = ac.signal;
      let n = 0, goal = 1, miss = 0, tipT;
      KIT.stage().innerHTML = `<section class="card lvcard">
        <div class="lvhead"><button class="btn sm white" id="lvMap">☰ ด่าน</button><h2>${l.icon} ด่าน ${k + 1} ${l.name}</h2><span class="lvcount" id="lvCount" aria-live="polite"></span></div>
        <div class="lvhelp" id="lvHelp"></div><div class="lvfield" id="lvField"></div></section>`;
      $('#lvMap').onclick = () => { KIT.sfx.tap(); map(); };
      const card = $('.lvcard'), field = $('#lvField');
      const count = () => { $('#lvCount').textContent = `${n} / ${goal}`; };
      const ctx = {
        field, done: false,
        goal(g) { goal = g; count(); },
        tell(h) { $('#lvHelp').innerHTML = h; },
        on(el, type, fn, opt) { el.addEventListener(type, (e) => { if (!ctx.done) fn(e); }, Object.assign({ signal: sig }, opt)); },
        later(fn, ms) { setTimeout(() => { if (!sig.aborted) fn(); }, ms); },
        loop(fn) { let last = performance.now(); const f = (t) => { if (sig.aborted || ctx.done) return; const dt = Math.min(50, Math.max(0, t - last)) / 1000; last = t; fn(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); },
        hit(quiet) {
          if (ctx.done) return;
          n++; KIT.addScore(5); count(); if (!quiet) KIT.sfx.ok();
          if (n >= goal) { ctx.done = true; ctx.later(complete, 750); }
        },
        miss(msg) {
          if (ctx.done) return;
          miss++; KIT.sfx.no(); if (!msg) return;
          $$('.lvtip', field).forEach((x) => x.remove());
          const t = document.createElement('div'); t.className = 'lvtip'; t.innerHTML = msg; field.appendChild(t);
          clearTimeout(tipT); tipT = setTimeout(() => t.remove(), 1700);
        },
      };
      function complete() {
        const s = miss <= goal * 0.3 ? 3 : miss <= goal * 0.8 ? 2 : 1, last = k === L.length - 1;
        got[k] = Math.max(got[k] || 0, s);
        KIT.sfx.win(); if (s === 3) KIT.confetti();
        const d = document.createElement('div'); d.className = 'lvover';
        d.innerHTML = `<h2>ผ่านด่าน ${k + 1} แล้ว!</h2><div class="st" aria-label="${s} ดาว">${[1, 2, 3].map((x) => `<span class="${x <= s ? '' : 'off'}">⭐</span>`).join('')}</div><p style="font-size:20px">${l.skill}</p>
          <div class="row"><button class="btn white" id="lvAgain">↻ เล่นซ้ำ</button><button class="btn big go" id="lvNext">${last ? '🏆 ดูผลรวม' : 'ด่านต่อไป →'}</button></div>`;
        card.appendChild(d);
        $('#lvAgain').onclick = () => { KIT.sfx.tap(); play(k); };
        $('#lvNext').onclick = () => { KIT.sfx.tap(); last ? finish() : play(k + 1); };
      }
      ctx.tell(l.help); count(); l.run(ctx); window.scrollTo(0, 0);
    }
    KIT.init(Object.assign({}, o, { start: () => { got = []; map(); } }));
  };
})();
