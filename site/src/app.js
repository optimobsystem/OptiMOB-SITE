(function () {
'use strict';
// ---------- lista de espera (Supabase) ----------
  // Os registos vão para a tabela public.lista_espera do Supabase (ver supabase/lista_espera.sql).
  // A chave usada aqui é a chave PÚBLICA do projeto (anon / publishable): com a regra de segurança
  // da tabela, só permite INSERIR registos — não permite ler, alterar nem apagar.
  // Sem URL/chave preenchidos, o formulário mostra o email de contacto.
  // Na pré-visualização (build.py marca window.OPTIMOB_PREVIEW) nada é enviado.
  var SUPABASE_URL = 'https://imwwomgxyqecpvyxqqyv.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_aPdtFzlmBhExIxuwOT2tBw_tBnNkTSZ';   // chave pública (publishable)
  var CONTACT = 'optimobsystem@gmail.com';
  var PREVIEW = !!window.OPTIMOB_PREVIEW || location.protocol === 'file:';
  var NO_SERVICE = !SUPABASE_URL || !SUPABASE_KEY;
  var EMAIL_RE = /^[^\s@:;,<>()"]+@[^\s@:;,<>()"]+\.[^\s@:;,<>()".]{2,}$/;
  // Limpa o que costuma vir colado com o email: "mailto:", "<...>", aspas, "?subject=…", espaços.
  function limparEmail(v) {
    v = String(v || '').trim().replace(/^mailto:/i, '').replace(/\?.*$/, '');
    var m = v.match(/<([^>]+)>/); if (m) v = m[1];
    return v.replace(/^["'\s]+|["'\s.,;]+$/g, '').replace(/\s+/g, '');
  }
  // Língua do email de confirmação: a da página no momento da inscrição. Os tradutores dos navegadores
  // mudam o atributo lang do <html> (ou marcam-no com a classe translated-*); sem tradução fica "pt".
  function idioma() {
    var h = document.documentElement, l = (h.getAttribute('lang') || 'pt').toLowerCase();
    if (/^pt/.test(l) && /translated-(ltr|rtl)/.test(h.className)) l = (navigator.language || 'pt').toLowerCase();
    l = l.replace('_', '-');
    return /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test(l) ? l : 'pt';
  }
  document.querySelectorAll('form.wl').forEach(function (form) {
    var msg = form.querySelector('.wl-msg'), btn = form.querySelector('.wl-btn');
    function say(text, kind) { msg.textContent = text; msg.className = 'wl-msg mono' + (kind ? ' ' + kind : ''); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.elements.email, perfil = form.elements.perfil, ok = form.elements.consentimento;
      [email, perfil, ok].forEach(function (el) { el.removeAttribute('aria-invalid'); });
      email.value = limparEmail(email.value);
      if (!EMAIL_RE.test(email.value)) { email.setAttribute('aria-invalid', 'true'); email.focus(); say('Escreva um email válido, por exemplo nome@oficina.com.', 'err'); return; }
      if (!perfil.value) { perfil.setAttribute('aria-invalid', 'true'); perfil.focus(); say('Escolha o tipo de trabalho que faz.', 'err'); return; }
      if (!ok.checked) { ok.setAttribute('aria-invalid', 'true'); ok.focus(); say('Para entrar na lista, aceite que guardemos o seu email.', 'err'); return; }
      var addr = email.value.toLowerCase();
      function done(text) {
        form.classList.add('ok'); btn.disabled = true;
        say(text || (PREVIEW ? 'Pré-visualização: no site publicado, ' + addr + ' entra na lista de espera.' : 'Está na lista. Vamos escrever para ' + addr + ' quando a versão de teste estiver pronta.'), 'ok');
        // convite para o grupo do WhatsApp (o link vem do botão flutuante)
        var wa = document.querySelector('.wa-float');
        if (wa && !msg.querySelector('.wl-wa')) {
          var a = document.createElement('a');
          a.className = 'wl-wa'; a.href = wa.href; a.target = '_blank'; a.rel = 'noopener';
          a.textContent = 'Entrar no grupo do WhatsApp →';
          msg.appendChild(document.createElement('br')); msg.appendChild(a);
        }
      }
      if (PREVIEW) { done(); return; }
      if (NO_SERVICE) { say('A inscrição online abre em breve. Até lá, escreva para ' + CONTACT + ' com o assunto "Lista de espera".'); return; }
      if (form.elements['bot-field'] && form.elements['bot-field'].value) { done(); return; }   // armadilha anti-spam
      btn.disabled = true; say('A registar…');
      fetch(SUPABASE_URL + '/rest/v1/lista_espera', {
        method: 'POST',
        headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ email: addr, perfil: perfil.value, origem: form.elements.origem ? form.elements.origem.value : null, consentimento: true, idioma: idioma() })
      })
        .then(function (r) {
          if (r.status === 409) return done('Este email já está na lista. Vamos escrever para ' + addr + '.');
          if (!r.ok) throw new Error(r.status);
          done();
        })
        .catch(function () { btn.disabled = false; say('Não foi possível registar agora. Tente outra vez ou escreva para ' + CONTACT + '.', 'err'); });
    });
  });

  
if (matchMedia('(prefers-reduced-motion: reduce)').matches) document.querySelectorAll('video').forEach(function (v) { v.autoplay = false; v.pause(); v.controls = true; });
})();
