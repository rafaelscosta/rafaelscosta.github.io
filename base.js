/* Páginas de recompensa: um passo por vez, Mac, Windows ou celular, copiar e mandar o link para o computador. */
(() => {
  // o contador de visitas sem cookie (contador.js, ao lado deste arquivo): só no site publicado
  const eu = document.currentScript;
  if (eu?.src && location.protocol === 'https:' && !/^(localhost|127\.|100\.|.*\.ts\.net$)/.test(location.hostname)) {
    const c = document.createElement('script');
    c.defer = true; c.src = new URL('contador.js', eu.src).href;
    c.onerror = () => c.remove();
    document.head.append(c);
  }
  const raiz = document.documentElement;
  const chave = `recompensa:${raiz.dataset.pagina}`;
  const estado = (() => { try { return JSON.parse(localStorage.getItem(chave)) || {}; } catch { return {}; } })();
  const guardar = () => { try { localStorage.setItem(chave, JSON.stringify(estado)); } catch { /* navegador sem memória: só não lembra */ } };
  const todos = (s) => [...document.querySelectorAll(s)];

  const copiar = async (texto) => {
    try { await navigator.clipboard.writeText(texto); return true; } catch { /* navegador de dentro do Instagram */ }
    const t = document.createElement('textarea');
    t.value = texto; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
    document.body.append(t); t.select(); t.setSelectionRange(0, texto.length);
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
    return ok;
  };
  const avisar = (b, texto) => {
    b.dataset.texto ??= b.textContent;
    b.textContent = texto; b.classList.add('ok');
    clearTimeout(b.relogio);
    b.relogio = setTimeout(() => { b.textContent = b.dataset.texto; b.classList.remove('ok'); }, 1800);
  };

  // onde a pessoa vai fazer: Mac, Windows (ou o computador, quando não muda) e o celular, quando dá
  const NOMES = { mac: 'Mac', windows: 'Windows', computador: 'Computador', celular: 'Celular' };
  const opcoes = (raiz.dataset.opcoes || 'mac windows').split(' ');
  const proxima = (so) => opcoes[(opcoes.indexOf(so) + 1) % opcoes.length];
  const trocar = document.querySelector('.trocar');
  const usar = (so) => {
    raiz.dataset.so = so;
    if (!trocar) return;
    trocar.innerHTML = `${NOMES[so]}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M3 8h17l-5-5M21 16H4l5 5"/></svg>`;
    trocar.setAttribute('aria-label', `Instruções para ${NOMES[so]}. Trocar para ${NOMES[proxima(so)]}`);
  };
  const escolher = (so) => { estado.so = so; guardar(); usar(so); };
  const ua = navigator.userAgent;
  const padrao = opcoes.includes('celular') && /iPhone|iPad|Android|Mobile/i.test(ua) ? 'celular' : opcoes.includes('windows') && /windows/i.test(ua) ? 'windows' : opcoes[0];
  usar(opcoes.includes(estado.so) ? estado.so : padrao);
  trocar?.addEventListener('click', () => escolher(proxima(raiz.dataset.so)));
  todos('[data-comecar]').forEach((b) => b.addEventListener('click', () => escolher(b.dataset.comecar)));

  // um passo por vez nas páginas de recompensa (nas páginas comerciais a rolagem é inteira)
  const telas = todos('.tela');
  const lista = raiz.dataset.modo === 'lista'; // itens independentes: marca só os que a pessoa abriu
  if (telas.length && !raiz.dataset.comercial) {
    const mostrar = (id, mover) => {
      const i = Math.max(0, telas.findIndex((t) => t.id === id));
      const tela = telas[i];
      telas.forEach((t) => t.classList.toggle('atual', t === tela));
      raiz.dataset.tela = tela.id;
      estado.foi = Math.max(estado.foi || 0, i);
      estado.vistos = [...new Set([...(estado.vistos || []), i])];
      if (i) estado.tela = tela.id;
      guardar();
      todos('.trilha a').forEach((a, n) => {
        a.classList.toggle('feito', lista ? n + 1 !== i && estado.vistos.includes(n + 1) : n + 1 < estado.foi);
        if (n + 1 === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
      });
      scrollTo(0, 0);
      if (mover) tela.querySelector('h1, h2')?.focus({ preventScroll: true });
    };
    const pedida = () => location.hash.slice(1);
    addEventListener('hashchange', () => mostrar(pedida(), true));
    history.scrollRestoration = 'manual';
    // quem fechou a página no meio volta direto para o passo em que estava
    if (!lista && !pedida() && telas.some((t) => t.id === estado.tela)) history.replaceState(null, '', `#${estado.tela}`);
    mostrar(pedida(), false);
    addEventListener('load', () => scrollTo(0, 0));
  }

  // endereços e `códigos` no texto: tocar copia; o aviso aparece no alto (e é lido por quem usa leitor de tela)
  const aviso = document.createElement('div');
  aviso.className = 'copiado'; aviso.setAttribute('role', 'status'); aviso.setAttribute('aria-live', 'polite');
  document.body.append(aviso);
  let some = 0;
  const avisarCopiado = (texto, ms = 1600) => {
    aviso.textContent = texto; aviso.classList.add('on');
    clearTimeout(some); some = setTimeout(() => aviso.classList.remove('on'), ms);
  };
  // o pedido inteiro; com parte de trocar, os colchetes vêm junto ([seu nicho]) e o aviso pede para trocar
  todos('.copia').forEach((c) => {
    const b = c.querySelector('button');
    b.addEventListener('click', async () => {
      const ok = await copiar(c.querySelector('pre').textContent.trim());
      avisar(b, ok ? 'Copiado' : 'Segura e copia');
      if (ok && c.hasAttribute('data-troca')) avisarCopiado('Copiado. Troque as partes marcadas', 3200);
    });
  });
  todos('[data-copiar]').forEach((b) => b.addEventListener('click', async () => {
    const ok = await copiar(b.dataset.copiar);
    b.classList.toggle('ok', ok);
    setTimeout(() => b.classList.remove('ok'), 900);
    avisarCopiado(ok ? 'Copiado' : 'Segura e copia');
  }));

  const enviar = document.querySelector('[data-enviar]');
  enviar?.addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    avisar(enviar, (await copiar(url)) ? 'Link copiado' : url);
  });

  // captura de leads 24h + próximo passo segmentado (profissional vs empresa)
  const endpointLeads = raiz.dataset.leads || 'https://leads-delega.187.77.251.210.sslip.io/v1/leads';
  const params = new URLSearchParams(location.search);
  const lerLeadSalvo = () => { try { return JSON.parse(localStorage.getItem('delega:lead')) || {}; } catch { return {}; } };
  const salvarLeadLocal = (d) => { try { localStorage.setItem('delega:lead', JSON.stringify(d)); } catch { /* sem storage */ } };

  todos('[data-captura]').forEach((box) => {
    const paginaId = box.dataset.captura || raiz.dataset.pagina || 'direto';
    const fixo = box.dataset.perfilFixo;
    const botoesPerfil = [...box.querySelectorAll('[data-perfil]')];
    const form = box.querySelector('.cap-form');
    const erroEl = box.querySelector('.cap-erro');
    const okEl = box.querySelector('.cap-ok');
    const ofertas = [...box.querySelectorAll('[data-oferta]')];
    const salvo = lerLeadSalvo();
    let perfil = fixo || (salvo.perfil === 'empresa' ? 'empresa' : 'profissional');
    let cadastrado = Boolean(!fixo && (salvo.email || salvo.whatsapp));

    const atualizarPerfil = (novo) => {
      perfil = fixo || novo;
      botoesPerfil.forEach((b) => b.classList.toggle('ativo', b.dataset.perfil === perfil));
      if (cadastrado) ofertas.forEach((o) => { o.hidden = o.dataset.oferta !== perfil; });
    };

    botoesPerfil.forEach((b) => b.addEventListener('click', () => atualizarPerfil(b.dataset.perfil)));

    if (form) {
      for (const k of ['nome', 'email', 'whatsapp', 'empresa']) {
        const inp = form.elements.namedItem(k);
        if (inp && salvo[k] && !inp.value) inp.value = salvo[k];
      }
      if (cadastrado && ofertas.length) {
        form.hidden = true;
        atualizarPerfil(perfil);
      }
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        if (erroEl) erroEl.hidden = true;
        const fd = new FormData(form);
        const nome = String(fd.get('nome') || '').trim();
        const whatsapp = String(fd.get('whatsapp') || '').trim();
        const email = String(fd.get('email') || '').trim();
        const empresa = String(fd.get('empresa') || '').trim();
        const processo = String(fd.get('processo') || '').trim();
        const equipe = String(fd.get('equipe') || '').trim();
        const momento = String(fd.get('momento') || '').trim();
        const digitos = whatsapp.replace(/\D/g, '');
        const emailOk = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email);
        if (email && !emailOk) {
          if (erroEl) { erroEl.textContent = 'Confira o seu e-mail (ex.: nome@dominio.com).'; erroEl.hidden = false; }
          return;
        }
        if (digitos.length > 0 && digitos.length < 10) {
          if (erroEl) { erroEl.textContent = 'Inclua o DDD no seu WhatsApp (ex.: 11 99999-9999).'; erroEl.hidden = false; }
          return;
        }
        if (!emailOk && digitos.length < 10) {
          if (erroEl) { erroEl.textContent = 'Preencha seu WhatsApp com DDD ou seu melhor e-mail.'; erroEl.hidden = false; }
          return;
        }
        if (fixo === 'empresa' && (!processo || !equipe || !momento)) {
          if (erroEl) { erroEl.textContent = 'Responda as 3 perguntas rápidas para avaliarmos o seu processo.'; erroEl.hidden = false; }
          return;
        }
        const btn = form.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        const payload = {
          nome, whatsapp, email, perfil, pagina: paginaId,
          palavra: params.get('utm_campaign') || '',
          origem: params.get('utm_source') || 'organico',
          meio: params.get('utm_medium') || '',
          campanha: params.get('utm_campaign') || paginaId,
          conteudo: params.get('utm_content') || '',
          empresa, processo, equipe, momento,
        };
        let respJson = null;
        try {
          const r = await fetch(endpointLeads, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(payload),
          });
          respJson = await r.json().catch(() => null);
          if (!r.ok) throw new Error(respJson?.erro || 'Não consegui registrar agora. Tente novamente.');
        } catch (err) {
          if (btn) btn.disabled = false;
          if (erroEl) { erroEl.textContent = err.message || 'Falha de conexão.'; erroEl.hidden = false; }
          return;
        }
        salvarLeadLocal({ nome, whatsapp, email, empresa, perfil });
        cadastrado = true;
        form.hidden = true;
        if (okEl) {
          if (respJson?.fit === 'GO') {
            const rot = okEl.querySelector('[data-fit-rotulo]');
            const tit = okEl.querySelector('[data-fit-titulo]');
            if (rot) rot.textContent = 'WORKFLOW FIT · PRONTO PARA IMPLANTAR';
            if (tit) tit.textContent = 'Sua operação tem perfil direto para o Primeiro Workflow.';
          }
          okEl.hidden = false;
        }
        if (ofertas.length) atualizarPerfil(perfil);
      });
    }
  });
})();
