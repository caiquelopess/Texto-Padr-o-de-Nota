  // === SESSÃO (login no Cloudflare) ===
  // Com login ativo, mostra no topo quem está conectado, "Trocar senha", "Sair"
  // e, para o responsável, "Administração". Sem login (GitHub Pages), nada aparece.
  (function mostrarSessao() {
    if (!NA_WEB || !window.fetch) return;
    fetch('/api/sessao', { cache: 'no-store', credentials: 'same-origin' })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(s) {
        if (!s || !s.usuario) return;
        // Novidades no login: sugestões atendidas (uma vez) + avisos/comunicados.
        var feedback = (s.novidades && s.novidades.sugestoes) || [];
        var avisoAtivo = s.aviso && s.aviso.texto;
        var avisoNovo = avisoAtivo && !avisoJaVisto(s.aviso.texto);
        if (feedback.length || avisoNovo) {
          mostrarNovidades(feedback, avisoNovo ? s.aviso : null);
          if (avisoNovo) marcarAvisoVisto(s.aviso.texto); // evita duplicar na faixa superior
        } else if (avisoAtivo) {
          mostrarAvisoGeral(s.aviso);
        }
        var acoes = document.getElementById('lateral_usuario') || document.querySelector('.header-actions');
        if (!acoes) return;
        // Menu do usuário: o nome no topo abre Administração, Trocar senha e Sair.
        var caixa = document.createElement('span');
        caixa.className = 'sessao-usuario menu-usuario';
        var botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'theme-toggle';
        botao.id = 'btn_usuario';
        botao.setAttribute('aria-haspopup', 'true');
        botao.setAttribute('aria-expanded', 'false');
        botao.title = 'Usuário conectado';
        var ini = document.createElement('span');
        ini.className = 'avatar-iniciais';
        _sessaoInfo = s;
        _avatarTopo = ini;
        pintarAvatarTopo();
        var nome = document.createElement('span');
        nome.className = 'menu-usuario-nome';
        nome.textContent = s.usuario;
        botao.appendChild(ini);
        var info = document.createElement('span');
        info.className = 'menu-usuario-info';
        info.appendChild(nome);
        var papel = document.createElement('small');
        papel.textContent = { gestor: 'Gestor geral', administrador: 'Administrador', supervisor: 'Supervisor', atendente: 'Atendente', consulta: 'Consulta' }[s.perfil] || 'Atendente';
        info.appendChild(papel);
        botao.appendChild(info);
        var menu = document.createElement('div');
        menu.className = 'tema-menu menu-usuario-lista';
        menu.setAttribute('role', 'menu');
        menu.style.display = 'none';
        var links = [['/trocar-senha', 'Trocar senha']];
        if (s.admin) links.unshift(['/admin/painel', 'Painel administrativo']);
        links.push(['/sair', 'Sair']);
        // Tema: abre a lista de temas dentro do próprio card do usuário
        var temaMenu = document.getElementById('tema_menu');
        if (temaMenu && typeof abrirTemas === 'function') {
          var itemTema = document.createElement('button');
          itemTema.type = 'button';
          itemTema.className = 'tema-opcao sessao-link';
          itemTema.id = 'btn_usuario_tema';
          itemTema.setAttribute('role', 'menuitem');
          var lbl = document.getElementById('lbl_tema');
          itemTema.textContent = 'Tema' + (lbl && lbl.textContent ? ': ' + lbl.textContent : '');
          itemTema.addEventListener('click', function(ev) {
            ev.stopPropagation();
            abrir(false);
            abrirTemas();
          });
          menu.appendChild(itemTema);
          caixa.appendChild(temaMenu);
          temaMenu.classList.add('tema-menu-usuario');
          document.body.classList.add('tema-no-usuario');
        }
        var itemSug = document.createElement('button');
        itemSug.type = 'button';
        itemSug.className = 'tema-opcao sessao-link';
        itemSug.id = 'btn_usuario_sugestao';
        itemSug.setAttribute('role', 'menuitem');
        itemSug.textContent = 'Enviar sugestão';
        itemSug.addEventListener('click', function() { abrir(false); abrirSugestao(); });
        menu.appendChild(itemSug);
        var itemAvatar = document.createElement('button');
        itemAvatar.type = 'button';
        itemAvatar.className = 'tema-opcao sessao-link';
        itemAvatar.id = 'btn_usuario_avatar';
        itemAvatar.setAttribute('role', 'menuitem');
        itemAvatar.textContent = 'Escolher avatar';
        itemAvatar.addEventListener('click', function() { abrir(false); abrirAvatar(); });
        menu.appendChild(itemAvatar);
        links.forEach(function(l) {
          var a = document.createElement('a');
          a.className = 'tema-opcao sessao-link';
          a.setAttribute('role', 'menuitem');
          a.href = l[0];
          a.textContent = l[1];
          menu.appendChild(a);
        });
        var abrir = function(sim) {
          menu.style.display = sim ? '' : 'none';
          botao.setAttribute('aria-expanded', sim ? 'true' : 'false');
        };
        botao.addEventListener('click', function(ev) { ev.stopPropagation(); abrir(menu.style.display === 'none'); });
        document.addEventListener('click', function(ev) { if (!caixa.contains(ev.target)) abrir(false); });
        document.addEventListener('keydown', function(ev) { if (ev.key === 'Escape') abrir(false); });
        caixa.appendChild(botao);
        caixa.appendChild(menu);
        acoes.appendChild(caixa);
      })
      .catch(function() {});
  })();

  // Aviso geral definido pelo gestor (Configurações). Some ao fechar, até o próximo login.
  function mostrarAvisoGeral(aviso) {
    var chave = 'tp_aviso_fechado';
    try { if (sessionStorage.getItem(chave) === aviso.texto) return; } catch (e) {}
    var faixa = document.createElement('div');
    faixa.className = 'aviso-geral aviso-geral-' + (aviso.tipo === 'alerta' ? 'alerta' : 'info');
    faixa.id = 'aviso_geral';
    faixa.setAttribute('role', aviso.tipo === 'alerta' ? 'alert' : 'status');
    var txt = document.createElement('span');
    txt.textContent = aviso.texto;
    var fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.className = 'aviso-geral-fechar';
    fechar.setAttribute('aria-label', 'Fechar aviso');
    fechar.textContent = '✕';
    fechar.addEventListener('click', function() {
      faixa.remove();
      try { sessionStorage.setItem(chave, aviso.texto); } catch (e) {}
    });
    faixa.appendChild(txt);
    faixa.appendChild(fechar);
    var cont = document.querySelector('.container');
    if (cont) cont.insertBefore(faixa, cont.firstChild);
  }

  // Comunicado já visto nesta sessão (mesma chave da faixa, para não duplicar).
  function avisoJaVisto(texto) {
    try { return sessionStorage.getItem('tp_aviso_fechado') === texto; } catch (e) { return false; }
  }
  function marcarAvisoVisto(texto) {
    try { sessionStorage.setItem('tp_aviso_fechado', texto); } catch (e) {}
  }

  // Modal de novidades no login: feedback de sugestões atendidas + comunicados.
  var novidadesComFeedback = false;
  function mostrarNovidades(feedback, aviso) {
    var overlay = document.getElementById('nov_overlay');
    var corpo = document.getElementById('nov_corpo');
    if (!overlay || !corpo) return;
    corpo.textContent = '';
    novidadesComFeedback = !!(feedback && feedback.length);
    if (aviso && aviso.texto) {
      var secA = document.createElement('section');
      secA.className = 'nov-sec nov-sec-aviso' + (aviso.tipo === 'alerta' ? ' nov-sec-alerta' : '');
      var hA = document.createElement('h3');
      hA.textContent = (aviso.tipo === 'alerta' ? '⚠️ ' : '📣 ') + 'Avisos e comunicados';
      var pA = document.createElement('p');
      pA.className = 'nov-aviso-texto';
      pA.textContent = aviso.texto;
      secA.appendChild(hA);
      secA.appendChild(pA);
      corpo.appendChild(secA);
    }
    (feedback || []).forEach(function(f) {
      var sec = document.createElement('section');
      sec.className = 'nov-sec nov-sec-feedback';
      var h = document.createElement('h3');
      h.textContent = '🎉 Sua sugestão foi atendida!';
      var meta = document.createElement('p');
      meta.className = 'nov-feedback-tipo';
      meta.textContent = f.tipo || 'Sugestão';
      var cita = document.createElement('blockquote');
      cita.className = 'nov-feedback-cita';
      cita.textContent = f.texto || '';
      sec.appendChild(h);
      sec.appendChild(meta);
      sec.appendChild(cita);
      if (f.resposta) {
        var resp = document.createElement('p');
        resp.className = 'nov-feedback-resp';
        var rotulo = document.createElement('strong');
        rotulo.textContent = 'Resposta do responsável: ';
        resp.appendChild(rotulo);
        resp.appendChild(document.createTextNode(f.resposta));
        sec.appendChild(resp);
      }
      var obrigado = document.createElement('p');
      obrigado.className = 'nov-feedback-obrigado';
      obrigado.textContent = 'Obrigado por ajudar a melhorar o sistema.';
      sec.appendChild(obrigado);
      corpo.appendChild(sec);
    });
    overlay.style.display = 'flex';
  }
  function fecharNovidades() {
    var overlay = document.getElementById('nov_overlay');
    if (overlay) overlay.style.display = 'none';
    if (novidadesComFeedback) {
      novidadesComFeedback = false;
      fetch('/api/novidades/visto', { method: 'POST', credentials: 'same-origin' }).catch(function() {});
    }
  }
  function fecharNovidadesFundo(el) { if (window.event && window.event.target === el) fecharNovidades(); }
  document.addEventListener('keydown', function(ev) {
    var ov = document.getElementById('nov_overlay');
    if (ev.key === 'Escape' && ov && ov.style.display !== 'none') fecharNovidades();
  });

  // Avatar no topo (foto do perfil ou iniciais). _sessaoInfo e _avatarTopo são
  // preenchidos quando a sessão carrega; o seletor (25-avatar.js) atualiza ao vivo.
  var _sessaoInfo = null, _avatarTopo = null;
  function iniciaisDe(u) {
    return String(u || '').split('.').map(function(p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase();
  }
  function pintarAvatarTopo() {
    if (!_avatarTopo) return;
    _avatarTopo.textContent = '';
    var av = _sessaoInfo && _sessaoInfo.avatar;
    if (av) {
      _avatarTopo.classList.add('tem-foto');
      var img = document.createElement('img');
      img.className = 'avatar-img';
      img.alt = '';
      img.src = av;
      _avatarTopo.appendChild(img);
    } else {
      _avatarTopo.classList.remove('tem-foto');
      _avatarTopo.textContent = iniciaisDe(_sessaoInfo ? _sessaoInfo.usuario : '');
    }
  }
  function atualizarAvatarTopo(url) {
    if (_sessaoInfo) _sessaoInfo.avatar = url || null;
    pintarAvatarTopo();
  }
