  // === AVATAR DO PERFIL ===
  // O usuário escolhe um avatar pronto, envia uma foto (reduzida no próprio
  // navegador) ou fica sem foto (aparecem as iniciais). A escolha vai para o
  // servidor (na conta), então vale em qualquer dispositivo.
  var _avatarEscolhido; // undefined = nada mudou; null = sem foto; string = data URI
  var _avataresCarregados = false;

  function avatarAtual() { return typeof _sessaoInfo !== 'undefined' && _sessaoInfo ? (_sessaoInfo.avatar || null) : null; }
  function valorAvatarEscolhido() { return _avatarEscolhido === undefined ? avatarAtual() : _avatarEscolhido; }
  function avatarStatus(msg, erro) {
    var st = document.getElementById('avatar_status');
    if (st) { st.textContent = msg || ''; st.className = 'sug-status' + (msg ? (erro ? ' erro' : ' ok') : ''); }
  }

  function abrirAvatar() {
    var ov = document.getElementById('avatar_overlay');
    if (!ov) return;
    _avatarEscolhido = undefined;
    avatarStatus('');
    atualizarPreviaAvatar();
    ov.style.display = 'flex';
    carregarAvatares();
  }
  function fecharAvatar() { var ov = document.getElementById('avatar_overlay'); if (ov) ov.style.display = 'none'; }
  function fecharAvatarFundo(el) { if (window.event && window.event.target === el) fecharAvatar(); }

  function atualizarPreviaAvatar() {
    var box = document.getElementById('avatar_previa');
    if (!box) return;
    box.textContent = '';
    var v = valorAvatarEscolhido();
    if (v) {
      box.classList.add('tem-foto');
      var img = document.createElement('img'); img.src = v; img.alt = ''; box.appendChild(img);
    } else {
      box.classList.remove('tem-foto');
      box.textContent = iniciaisDe(typeof _sessaoInfo !== 'undefined' && _sessaoInfo ? _sessaoInfo.usuario : '');
    }
    document.querySelectorAll('#avatar_grade .avatar-op').forEach(function(b) { b.classList.toggle('ativo', b.getAttribute('data-uri') === v); });
    var sem = document.getElementById('avatar_sem_foto');
    if (sem) sem.classList.toggle('ativo', !v);
  }

  function carregarAvatares() {
    if (_avataresCarregados) return;
    var grade = document.getElementById('avatar_grade');
    if (!grade) return;
    fetch('/avatares.json', { cache: 'force-cache' })
      .then(function(r) { return r.ok ? r.json() : []; })
      .then(function(lista) {
        _avataresCarregados = true;
        grade.textContent = '';
        (lista || []).forEach(function(uri) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'avatar-op'; b.title = 'Usar este avatar';
          b.setAttribute('data-uri', uri);
          b.setAttribute('data-click', 'escolherAvatarPreset(this)');
          var img = document.createElement('img'); img.src = uri; img.alt = ''; img.loading = 'lazy';
          b.appendChild(img);
          grade.appendChild(b);
        });
        atualizarPreviaAvatar();
      })
      .catch(function() { grade.innerHTML = ''; avatarStatus('Não foi possível carregar os avatares.', true); });
  }
  function escolherAvatarPreset(el) { _avatarEscolhido = el.getAttribute('data-uri'); atualizarPreviaAvatar(); }
  function escolherSemFoto() { _avatarEscolhido = null; avatarStatus(''); atualizarPreviaAvatar(); }

  // Enviar foto: recorta um quadrado central e reduz para 128px (JPEG) antes de enviar.
  function enviarFotoAvatar(input) {
    var f = input.files && input.files[0];
    if (!f) return;
    if (!/^image\/(png|jpe?g)$/.test(f.type)) { avatarStatus('Escolha uma foto JPG ou PNG.', true); input.value = ''; return; }
    var img = new Image();
    img.onload = function() {
      var lado = Math.min(img.width, img.height), sz = 128;
      var c = document.createElement('canvas'); c.width = sz; c.height = sz;
      c.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, sz, sz);
      _avatarEscolhido = c.toDataURL('image/jpeg', 0.85);
      avatarStatus('');
      atualizarPreviaAvatar();
      URL.revokeObjectURL(img.src);
    };
    img.onerror = function() { avatarStatus('Não foi possível ler a imagem.', true); };
    img.src = URL.createObjectURL(f);
    input.value = '';
  }

  function salvarAvatar() {
    if (_avatarEscolhido === undefined) { fecharAvatar(); return; }
    var btn = document.getElementById('btn_avatar_salvar');
    var v = valorAvatarEscolhido();
    if (btn) { btn.disabled = true; btn.classList.add('carregando'); }
    fetch('/api/perfil/avatar', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ avatar: v })
    })
      .then(function(r) { return r.json().catch(function() { return {}; }).then(function(d) { return { ok: r.ok, d: d }; }); })
      .then(function(res) {
        if (!res.ok) throw new Error(res.d.erro || 'Não foi possível salvar.');
        if (typeof atualizarAvatarTopo === 'function') atualizarAvatarTopo(res.d.avatar);
        avatarStatus('Avatar atualizado.', false);
        setTimeout(fecharAvatar, 800);
      })
      .catch(function(e) { avatarStatus(e.message || 'Não foi possível salvar agora.', true); })
      .then(function() { if (btn) { btn.disabled = false; btn.classList.remove('carregando'); } });
  }

  document.addEventListener('keydown', function(ev) {
    var ov = document.getElementById('avatar_overlay');
    if (ev.key === 'Escape' && ov && ov.style.display !== 'none') fecharAvatar();
  });
