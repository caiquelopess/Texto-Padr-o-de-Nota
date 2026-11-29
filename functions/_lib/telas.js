import { PERFIS, pode } from './permissoes.js';

// Telas de login, troca de senha e administração (HTML gerado no servidor).

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Marca reduzida da Logos (co-marca; a principal é "Textos Padrões").
const LOGO_LOGOS =
  'data:image/png;base64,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';

const ESTILO = `
:root{--bg:#05060d;--card:rgba(18,20,34,.72);--borda:rgba(255,255,255,.09);--txt:#e6e9f5;--muted:#8a90a8;--neon:#22e5ff;--neon2:#ff3df2;--perigo:#ff5c8a;--ok:#3dffa8;--aviso:#ffd166;--lateral:rgba(14,16,26,.85);--realce:rgba(34,229,255,.1);--botao-txt:#05060d}
:root[data-base=claro]{--bg:#f3f6f4;--card:#fff;--borda:rgba(15,23,42,.1);--txt:#16211b;--muted:#5b6b62;--neon:#15803d;--neon2:#0e7490;--perigo:#c2263b;--ok:#15803d;--aviso:#8a5a00;--lateral:#fff;--realce:rgba(21,128,61,.09);--botao-txt:#fff}
:root[data-base=claro] body{background:var(--bg)}
:root[data-paleta=logos]{--neon:#e8174e;--neon2:#ff6b8b;--realce:rgba(232,23,78,.12);--botao-txt:#fff}
:root[data-paleta=ardosia]{--bg:#161c25;--card:#1f2732;--lateral:#1b222c;--neon:#93b4d6;--neon2:#c2d4e8;--realce:rgba(147,180,214,.12)}
:root[data-paleta=sepia]{--bg:#efe6d2;--card:#fbf6ea;--lateral:#f6eedc;--txt:#3b2f20;--muted:#7a6a55;--neon:#8a5a2b;--neon2:#a8763f;--realce:rgba(138,90,43,.1)}
:root[data-paleta=contraste]{--bg:#000;--card:#000;--lateral:#000;--borda:#fff;--txt:#fff;--muted:#e5e5e5;--neon:#ffe600;--neon2:#ffe600;--realce:rgba(255,230,0,.15)}
*{box-sizing:border-box;font-family:Inter,-apple-system,"Segoe UI",system-ui,sans-serif}
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px 16px;color:var(--txt);
 background:radial-gradient(900px 600px at 8% -10%,rgba(34,229,255,.16),transparent 60%),radial-gradient(800px 600px at 105% 10%,rgba(255,61,242,.14),transparent 60%),var(--bg)}
.cartao{width:100%;max-width:420px;background:var(--card);border:1px solid var(--borda);border-radius:20px;padding:28px;backdrop-filter:blur(22px);box-shadow:0 30px 80px -40px rgba(0,0,0,.6);animation:entra .28s cubic-bezier(.16,1,.3,1)}
.largo{max-width:900px}
@keyframes entra{from{opacity:0;transform:translateY(8px) scale(.99)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
h1{margin:0 0 2px;font-size:22px;letter-spacing:-.02em}
.sub{margin:0 0 20px;color:var(--muted);font-size:13px}
.linha-neon{height:1px;margin:0 0 20px;background:linear-gradient(90deg,transparent,var(--neon),var(--neon2),transparent)}
label{display:block;font-size:13px;margin:14px 0 6px;color:var(--txt);font-weight:500}
input,select{width:100%;padding:11px 12px;border-radius:10px;border:1px solid var(--borda);background:rgba(255,255,255,.04);color:var(--txt);font-size:15px}
input:focus{outline:none;border-color:var(--neon);box-shadow:0 0 0 3px rgba(34,229,255,.1)}
button,.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;margin-top:20px;padding:12px;border:0;border-radius:10px;cursor:pointer;font-weight:600;font-size:15px;color:#05060d;text-decoration:none;
 background:var(--neon);color:var(--botao-txt);box-shadow:0 8px 24px -12px var(--neon);transition:filter .15s}
button:hover{filter:brightness(1.08)}
button[disabled]{opacity:.7;cursor:progress}
.carregando::after{content:"";width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:gira .7s linear infinite}
@keyframes gira{to{transform:rotate(360deg)}}
.secundario{background:transparent;color:var(--txt);border:1px solid var(--borda);box-shadow:none}
.aviso{margin:16px 0 0;padding:10px 12px;border-radius:10px;font-size:13px;line-height:1.5;border:1px solid rgba(255,209,102,.3);background:rgba(255,209,102,.07);color:var(--aviso)}
.erro{margin:0 0 6px;padding:10px 12px;border-radius:10px;font-size:13px;border:1px solid rgba(255,92,138,.35);background:rgba(255,92,138,.08);color:var(--perigo)}
.okmsg{margin:0 0 6px;padding:10px 12px;border-radius:10px;font-size:13px;border:1px solid rgba(61,255,168,.3);background:rgba(61,255,168,.07);color:var(--ok)}
.rodape{margin-top:18px;font-size:12px;color:var(--muted);text-align:center}
.rodape a{color:var(--neon)}
table{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}
th,td{text-align:left;padding:9px 8px;border-bottom:1px solid var(--borda);vertical-align:middle}
th{color:var(--muted);font-weight:500}
td form{display:inline}
td button{width:auto;margin:0 4px 0 0;padding:6px 10px;font-size:12px}
.perigo{background:transparent;color:var(--perigo);border:1px solid rgba(255,92,138,.4);box-shadow:none}
.ok-btn{background:transparent;color:var(--ok);border:1px solid rgba(61,255,168,.4);box-shadow:none}
.grade{display:grid;grid-template-columns:1fr 1fr auto auto;gap:10px;align-items:end}
.grade button{margin-top:0;width:auto;padding:11px 16px}
.check{display:flex;gap:6px;align-items:center;font-size:13px;margin:0 0 12px}
.check input{width:auto}
.topo{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.topo a{color:var(--neon);font-size:13px}
@media (max-width:640px){.grade{grid-template-columns:1fr}.cartao{padding:20px}}
/* Tela de entrada (login / trocar senha): identidade clara da Logos */
body.entrada{background:radial-gradient(900px 600px at 8% -12%,rgba(232,23,78,.14),transparent 60%),radial-gradient(760px 560px at 106% 8%,rgba(255,107,139,.12),transparent 60%),var(--bg)}
body.entrada .cartao{box-shadow:0 30px 70px -45px rgba(160,20,55,.45);border-top:3px solid var(--neon)}
body.entrada .linha-neon{background:linear-gradient(90deg,transparent,var(--neon),var(--neon2),transparent)}
body.entrada input:focus{border-color:var(--neon);box-shadow:0 0 0 3px rgba(232,23,78,.14)}
.marca-logos{display:inline-flex;align-items:center;gap:7px;font-size:12px;color:var(--muted);font-weight:600}
.marca-logos img{width:18px;height:18px;border-radius:5px;display:block}
.login-marca{display:flex;align-items:center;gap:12px;margin:0 0 2px}
.login-marca h1{margin:0}
.login-logo{width:40px;height:40px;display:block;flex:none}
`;

const pagina = (titulo, corpo, largo = false) => `<!doctype html>
<html lang="pt-BR" data-base="claro" data-paleta="logos"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(titulo)} — Textos Padrões</title><style>${ESTILO}</style></head>
<body class="entrada"><main class="cartao${largo ? ' largo' : ''}">${corpo}</main>
<script>document.querySelectorAll('form[data-carrega]').forEach(f=>f.addEventListener('submit',(e)=>{const b=e.submitter||f.querySelector('button[type=submit]');if(b){b.classList.add('carregando');setTimeout(()=>{b.disabled=true},0);}}));</script>
</body></html>`;

// Logo do Textos Padrões (L com as pétalas da Neoenergia) — marca principal do login.
const LOGO_TP = 'data:image/png;base64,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';

const AVISO_SENHA = '<p class="aviso">⚠️ <b>Não use sua senha real de acesso aos sistemas corporativos.</b></p>';

export function telaLogin({ erro = '', destino = '/', usuario = '' } = {}) {
  return pagina(
    'Entrar',
    `<div class="login-marca"><img class="login-logo" src="${LOGO_TP}" alt="" width="40" height="40"><h1>Textos Padrões</h1></div><p class="sub marca-logos"><img src="${LOGO_LOGOS}" alt="" width="18" height="18"> Plataforma Logos · Neoenergia — acesso restrito</p><div class="linha-neon"></div>
${erro ? `<p class="erro" role="alert">${esc(erro)}</p>` : ''}
<form method="post" action="/entrar" data-carrega>
<input type="hidden" name="destino" value="${esc(destino)}">
<label for="usuario">Usuário</label><input id="usuario" name="usuario" autocomplete="username" placeholder="nome.sobrenome" value="${esc(usuario)}" required autofocus>
<label for="senha">Senha</label><input id="senha" name="senha" type="password" autocomplete="current-password" minlength="4" required>
<button type="submit">Entrar</button></form>${AVISO_SENHA}
<p class="rodape">Esqueceu a senha? Fale com o responsável pelo sistema.</p>`,
  );
}

export function telaTrocarSenha({ usuario, obrigatoria = false, erro = '', ok = '' }) {
  return pagina(
    'Trocar senha',
    `<div class="topo"><h1>${obrigatoria ? 'Crie sua senha' : 'Trocar senha'}</h1>${obrigatoria ? '<a href="/sair">Sair</a>' : '<a href="/">← Voltar ao sistema</a>'}</div><p class="sub">${esc(usuario)}</p><div class="linha-neon"></div>
${obrigatoria ? '<p class="aviso" style="margin:0 0 6px">Primeiro acesso: você entrou com uma <b>senha provisória</b>. Crie a sua senha para começar a usar o sistema.</p>' : ''}
${erro ? `<p class="erro" role="alert">${esc(erro)}</p>` : ''}${ok ? `<p class="okmsg" role="status">${esc(ok)}</p>` : ''}
<form method="post" action="/trocar-senha" data-carrega>
<label for="atual">${obrigatoria ? 'Senha provisória (recebida do administrador)' : 'Senha atual'}</label><input id="atual" name="atual" type="password" autocomplete="current-password" required>
<label for="nova">Nova senha (mínimo 4 caracteres)</label><input id="nova" name="nova" type="password" autocomplete="new-password" minlength="4" required>
<label for="confirma">Repita a nova senha</label><input id="confirma" name="confirma" type="password" autocomplete="new-password" minlength="4" required>
<button type="submit">Salvar nova senha</button></form>${AVISO_SENHA}`,
  );
}

export const data = (ms) => (ms ? new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Bahia', dateStyle: 'short', timeStyle: 'short' }) : '—');

export function telaAdmin({ usuario, gestor = '', perfil = 'gestor', criaveis = [], usuarios = [], erro = '', ok = '' }) {
  const opcoes = (atual) => criaveis.map((p) => `<option value="${p}"${p === atual ? ' selected' : ''}>${PERFIS[p]}</option>`).join('');
  const linhas = usuarios
    .map((u) => {
      const papel = u.perfil || (u.usuario === gestor ? 'gestor' : u.admin ? 'administrador' : 'atendente');
      let acoes;
      if (u.usuario === usuario) acoes = '<a href="/trocar-senha" style="color:var(--neon)">trocar minha senha</a>';
      else if (u.usuario === gestor) acoes = '<span style="color:var(--muted)">protegido</span>';
      else if (u.gerenciavel === false) acoes = '<span style="color:var(--muted)">—</span>';
      else
        acoes = `<form method="post" action="/admin" class="form-perfil"><input type="hidden" name="acao" value="perfil"><input type="hidden" name="usuario" value="${esc(u.usuario)}"><select name="perfil" aria-label="Perfil de ${esc(u.usuario)}" onchange="this.form.submit()">${opcoes(papel)}</select></form>
<form method="post" action="/admin" onsubmit="var s=prompt('Nova senha provisória para ${esc(u.usuario)} (mínimo 4 caracteres):');if(!s)return false;this.senha.value=s;">
<input type="hidden" name="acao" value="redefinir"><input type="hidden" name="usuario" value="${esc(u.usuario)}"><input type="hidden" name="senha"><button type="submit" class="secundario">Redefinir senha</button></form>
<form method="post" action="/admin"><input type="hidden" name="acao" value="${u.ativo ? 'desativar' : 'ativar'}"><input type="hidden" name="usuario" value="${esc(u.usuario)}"><button type="submit" class="secundario">${u.ativo ? 'Desativar' : 'Ativar'}</button></form>
<form method="post" action="/admin" onsubmit="return confirm('Remover ${esc(u.usuario)}? Esta ação não pode ser desfeita.')"><input type="hidden" name="acao" value="remover"><input type="hidden" name="usuario" value="${esc(u.usuario)}"><button type="submit" class="perigo">Remover</button></form>`;
      return `<tr><td><b>${esc(u.usuario)}</b>${papel === 'gestor' ? ' <span style="color:var(--neon2)">(gestor geral)</span>' : ''}</td><td><span class="selo selo-${papel}">${PERFIS[papel]}</span></td>
<td>${u.ativo ? 'Ativo' : '<span style="color:var(--perigo)">Desativado</span>'}</td><td>${data(u.criado)}</td><td>${esc(u.criadoPor || '—')}</td><td>${data(u.ultimoAcesso)}</td><td>${acoes}</td></tr>`;
    })
    .join('');
  const criar = criaveis.length
    ? `<form method="post" action="/admin" data-carrega><input type="hidden" name="acao" value="criar">
<div class="grade grade-usuario"><div><label for="nu">Novo usuário</label><input id="nu" name="usuario" placeholder="nome.sobrenome" required></div>
<div><label for="ns">Senha provisória (mín. 4)</label><input id="ns" name="senha" minlength="4" required></div>
<div><label for="np">Perfil</label><select id="np" name="perfil">${opcoes('atendente')}</select></div>
<button type="submit">Criar</button></div></form>
<p class="aviso">Passe a senha provisória ao colaborador: no primeiro acesso o sistema pede para ele criar a própria senha. ⚠️ Não usar a senha real dos sistemas corporativos.</p>`
    : '<p class="aviso">Seu perfil pode consultar os usuários, mas não alterar.</p>';
  return paginaAdmin(
    'Usuários',
    'usuarios',
    { usuario, perfil },
    `<h1>Usuários</h1><p class="sub">Acessos ao sistema e seus perfis.</p><div class="linha-neon"></div>
${erro ? `<p class="erro" role="alert">${esc(erro)}</p>` : ''}${ok ? `<p class="okmsg" role="status">${esc(ok)}</p>` : ''}
${criar}
<div class="tabela-rolagem"><table><thead><tr><th>Usuário</th><th>Perfil</th><th>Situação</th><th>Criado em</th><th>Criado por</th><th>Último acesso</th><th>Ações</th></tr></thead><tbody>${linhas || '<tr><td colspan="7">Nenhum usuário ainda.</td></tr>'}</tbody></table></div>`,
  );
}

const tamanho = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export function telaFormularios({ usuario, perfil = 'gestor', podeEnviar = true, formularios = [], erro = '', ok = '' }) {
  const linhas = formularios
    .map(
      (
        f,
      ) => `<tr><td><b>${esc(f.nome)}</b></td><td>${esc((f.tipo || '').split('/')[1]?.toUpperCase())}</td><td>${tamanho(f.tamanho || 0)}</td><td>${data(f.criado)}</td><td>${esc(f.por || '—')}</td>
<td><a href="/api/formularios/${esc(f.id)}" target="_blank" rel="noopener" style="color:var(--neon);margin-right:8px">ver</a>
${podeEnviar ? `<form method="post" action="/admin/formularios" onsubmit="return confirm('Remover o formulário ${esc(f.nome).replace(/&#39;/g, '')}?')"><input type="hidden" name="acao" value="remover"><input type="hidden" name="id" value="${esc(f.id)}"><button type="submit" class="perigo">Remover</button></form>` : ''}</td></tr>`,
    )
    .join('');
  return paginaAdmin(
    'Formulários',
    'formularios',
    { usuario, perfil },
    `<h1>Formulários para impressão</h1><p class="sub">Os atendentes encontram pelo nome na aba Formulários do sistema.</p><div class="linha-neon"></div>
${erro ? `<p class="erro" role="alert">${esc(erro)}</p>` : ''}${ok ? `<p class="okmsg" role="status">${esc(ok)}</p>` : ''}
${
  podeEnviar
    ? `<form method="post" action="/admin/formularios" enctype="multipart/form-data" data-carrega><input type="hidden" name="acao" value="enviar">
<div class="grade"><div><label for="fn">Nome do formulário (é por ele que os atendentes buscam)</label><input id="fn" name="nome" placeholder="ex.: Declaração de Residência" minlength="2" maxlength="120" required></div>
<div><label for="fa">Arquivo (PDF, PNG ou JPG, até 10 MB)</label><input id="fa" name="arquivo" type="file" accept="application/pdf,image/png,image/jpeg" required></div>
<span></span><button type="submit">Enviar</button></div></form>
<p class="aviso">Os formulários ficam visíveis para todos os usuários com login. ⚠️ Envie só modelos em branco — nunca documentos com dados de clientes.</p>`
    : '<p class="aviso">Seu perfil pode consultar os formulários, mas não enviar nem remover.</p>'
}
<table><thead><tr><th>Nome</th><th>Tipo</th><th>Tamanho</th><th>Enviado em</th><th>Enviado por</th><th>Ações</th></tr></thead><tbody>${linhas || '<tr><td colspan="6">Nenhum formulário ainda.</td></tr>'}</tbody></table>`,
  );
}

export function telaSugestoes({ usuario, ver = 'pendentes', sugestoes = [], total = { pendentes: 0, concluidas: 0 }, ok = '', erro = '' }) {
  const concl = ver === 'concluidas';
  const botao = (s, acao, rotulo, classe, confirmar = '') =>
    `<form method="post" action="/admin/sugestoes?ver=${ver}"${confirmar ? ` onsubmit="return confirm('${confirmar}')"` : ''}><input type="hidden" name="id" value="${esc(s.id)}"><input type="hidden" name="acao" value="${acao}"><button type="submit" class="${classe}">${rotulo}</button></form>`;
  // "Atender" avisa o autor no próximo login; aceita uma mensagem opcional.
  const botaoAtender = (s) =>
    `<form method="post" action="/admin/sugestoes?ver=${ver}" onsubmit="this.resposta.value=(window.prompt('Mensagem para o autor (opcional):')||'').slice(0,500);"><input type="hidden" name="id" value="${esc(s.id)}"><input type="hidden" name="acao" value="atender"><input type="hidden" name="resposta"><button type="submit" class="ok-btn" title="Marca como atendida e avisa o autor no próximo login dele">Atender ✓</button></form>`;
  const resultado = (s) =>
    s.resultado === 'atendida'
      ? `<br><small style="color:var(--ok)">✓ Atendida em ${data(s.concluidaEm)} por ${esc(s.concluidaPor)} — autor avisado${s.resposta ? `: “${esc(s.resposta)}”` : ''}</small>`
      : `<br><small style="color:var(--muted)">Encerrada em ${data(s.concluidaEm)} por ${esc(s.concluidaPor)} — sem aviso ao autor</small>`;
  const acoes = (s) =>
    concl
      ? `${botao(s, 'reabrir', 'Reabrir', 'secundario')}${botao(s, 'excluir', 'Excluir', 'perigo', 'Excluir esta sugestão de vez? Não dá para desfazer.')}`
      : `${botaoAtender(s)}${botao(s, 'recusar', 'Não atender', 'secundario')}${botao(s, 'excluir', 'Excluir', 'perigo', 'Excluir esta sugestão de vez? Não dá para desfazer.')}`;
  const itens = sugestoes
    .map(
      (
        s,
      ) => `<tr><td style="white-space:nowrap">${data(s.criado)}</td><td><b>${esc(s.usuario)}</b></td><td>${esc(s.tipo)}</td><td style="white-space:pre-wrap">${esc(s.texto)}${concl ? resultado(s) : ''}</td>
<td style="white-space:nowrap">${acoes(s)}</td></tr>`,
    )
    .join('');
  const aba = (chave, rotulo, n) =>
    `<a href="/admin/sugestoes?ver=${chave}" class="aba${ver === chave ? ' ativa' : ''}"${ver === chave ? ' aria-current="page"' : ''}>${rotulo} <span>${n}</span></a>`;
  return paginaAdmin(
    'Sugestões',
    'sugestoes',
    { usuario, perfil: 'gestor' },
    `<h1>Sugestões recebidas</h1><p class="sub">Enviadas pelos atendentes no menu do usuário. Visível só para o gestor geral.</p><div class="linha-neon"></div>
${erro ? `<p class="erro" role="alert">${esc(erro)}</p>` : ''}${ok ? `<p class="okmsg" role="status">${esc(ok)}</p>` : ''}
<nav class="abas">${aba('pendentes', 'Pendentes', total.pendentes)}${aba('concluidas', 'Concluídas', total.concluidas)}</nav>
<table><thead><tr><th>Quando</th><th>Quem</th><th>Tipo</th><th>Mensagem</th><th></th></tr></thead><tbody>${itens || `<tr><td colspan="5">${concl ? 'Nenhuma sugestão concluída.' : 'Nenhuma sugestão pendente.'}</td></tr>`}</tbody></table>`,
  );
}

// ---- Layout das telas de administração (mesmo padrão do sistema: barra lateral) ----
const ESTILO_ADMIN = `
body.adm{display:grid;grid-template-columns:248px minmax(0,1fr);align-items:start;padding:0;min-height:100vh}
.adm-lateral{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;gap:14px;padding:18px 14px;background:var(--lateral);border-right:1px solid var(--borda)}
.adm-marca{font-weight:700;font-size:15px;padding:4px 8px}.adm-marca small{display:block;font-weight:500;font-size:11px;color:var(--muted);letter-spacing:.08em;text-transform:uppercase}
.adm-usuario{display:flex;gap:10px;align-items:center;padding:10px;border:1px solid var(--borda);border-radius:12px;background:var(--realce)}
.adm-avatar{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:var(--neon);color:var(--botao-txt);font-weight:700;font-size:12px;flex:none}
.adm-usuario b{display:block;font-size:13px}.adm-usuario small{color:var(--muted);font-size:11px}
.adm-nav{display:flex;flex-direction:column;gap:2px}.adm-secao{font-size:10.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--muted);padding:6px 10px}
.adm-nav a{display:flex;gap:10px;align-items:center;padding:9px 12px;border-radius:8px;border-left:3px solid transparent;color:var(--muted);text-decoration:none;font-size:13.5px;font-weight:500}
.adm-nav a:hover{background:var(--realce);color:var(--txt)}.adm-nav a.ativo{background:var(--realce);color:var(--txt);font-weight:600;border-left-color:var(--neon)}
.adm-rodape{margin-top:auto}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:8px 0 18px}
.kpi{display:flex;flex-direction:column;gap:4px;padding:16px;border:1px solid var(--borda);border-radius:14px;background:var(--realce);animation:entra .3s cubic-bezier(.16,1,.3,1) both}
.kpi:nth-child(2){animation-delay:.04s}.kpi:nth-child(3){animation-delay:.08s}.kpi:nth-child(4){animation-delay:.12s}.kpi:nth-child(5){animation-delay:.16s}
.kpi-rotulo{font-size:12.5px;color:var(--muted)}.kpi-valor{font-size:30px;line-height:1.1;letter-spacing:-.02em}.kpi small{color:var(--muted);font-size:12px}
.paineis{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}.paineis section{border:1px solid var(--borda);border-radius:14px;padding:16px}
.paineis h2{margin:0 0 10px;font-size:15px}.lista-perfis,.lista-acoes{list-style:none;margin:0;padding:0}
.lista-perfis li{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--borda);font-size:14px}
.lista-acoes li{padding:7px 0;border-bottom:1px solid var(--borda);font-size:13px}.lista-acoes small{color:var(--muted)}
.selo{display:inline-block;padding:2px 9px;border-radius:999px;font-size:12px;font-weight:600;background:var(--realce);border:1px solid var(--borda);white-space:nowrap}
.selo-gestor,.selo-administrador{color:var(--neon)}
.tabela-rolagem{overflow-x:auto}
.form-perfil select{width:auto;padding:6px 8px;font-size:12px;margin-right:4px}
.grade-usuario{grid-template-columns:1fr 1fr 180px auto}
@media (max-width:860px){.grade-usuario{grid-template-columns:1fr}}
.abas{display:flex;gap:6px;margin:4px 0 6px;border-bottom:1px solid var(--borda)}.abas .aba{padding:9px 14px;color:var(--muted);text-decoration:none;font-weight:600;font-size:13.5px;border-bottom:2px solid transparent;margin-bottom:-1px}.abas .aba.ativa{color:var(--txt);border-bottom-color:var(--neon)}.abas .aba span{display:inline-block;min-width:20px;padding:0 6px;margin-left:4px;border-radius:999px;background:var(--realce);font-size:11.5px;text-align:center}
.adm-principal{padding:28px;max-width:1080px;width:100%;margin:0 auto}
.adm-principal .cartao{max-width:none}
.adm-principal h1{font-size:22px}
@media (max-width:860px){body.adm{display:block}.adm-lateral{position:static;height:auto;flex-direction:row;flex-wrap:wrap;align-items:center}.adm-marca{display:none}.adm-usuario{flex:1 1 auto}.adm-nav{flex:1 1 100%;flex-direction:row;overflow-x:auto}.adm-secao{display:none}.adm-nav a{white-space:nowrap;border-left:0}.adm-rodape{display:none}.adm-principal{padding:14px}}
`;

// Aplica o mesmo tema escolhido no sistema (guardado neste navegador)
const SCRIPT_TEMA = `<script>(function(){try{var t=localStorage.getItem('tp_tema')||'branco-verde';var m={'neon-escuro':'ardosia','preto-vermelho':'ardosia','preto-azul':'ardosia','preto-verde':'ardosia','neon-claro':'branco-verde','branco-vermelho':'branco-verde','branco-azul':'branco-verde'};t=m[t]||t;var r=document.documentElement;r.setAttribute('data-paleta',t);if(t==='branco-verde'||t==='sepia')r.setAttribute('data-base','claro');}catch(e){document.documentElement.setAttribute('data-base','claro');}})();</script>`;

const iniciais = (u) =>
  String(u)
    .split('.')
    .map((p) => p.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

export function paginaAdmin(titulo, ativo, { usuario, perfil }, corpo) {
  const item = (href, nome, chave) => `<a href="${href}"${chave === ativo ? ' class="ativo" aria-current="page"' : ''}>${nome}</a>`;
  const se = (op, html) => (pode(perfil, op) ? html : '');
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(titulo)} — Textos Padrões</title>${SCRIPT_TEMA}<style>${ESTILO}${ESTILO_ADMIN}</style></head>
<body class="adm"><aside class="adm-lateral" aria-label="Menu da administração">
<div class="adm-marca">Textos Padrões<small>Administração</small></div>
<div class="adm-usuario"><span class="adm-avatar">${esc(iniciais(usuario))}</span><span><b>${esc(usuario)}</b><small>${esc(PERFIS[perfil] || '')}</small></span></div>
<nav class="adm-nav"><div class="adm-secao">Gestão</div>${item('/admin/painel', 'Dashboard', 'painel')}${se('modelos.ver', item('/admin/modelos', 'Modelos de texto', 'modelos'))}${se('modelos.ver', item('/admin/atendimento', 'Categorias e serviços', 'atendimento'))}${se('backups.gerenciar', item('/admin/backups', 'Backups', 'backups'))}${se('usuarios.ver', item('/admin', 'Usuários', 'usuarios'))}${se('formularios.ver', item('/admin/formularios', 'Formulários', 'formularios'))}${se('sugestoes.ver', item('/admin/sugestoes', 'Sugestões', 'sugestoes'))}${se('auditoria.ver', item('/admin/auditoria', 'Auditoria', 'auditoria'))}${se('configuracoes.gerenciar', item('/admin/configuracoes', 'Configurações', 'configuracoes'))}
<div class="adm-secao">Conta</div>${item('/', '← Voltar ao sistema', '')}${item('/trocar-senha', 'Trocar senha', '')}${item('/sair', 'Sair', '')}</nav>
</aside><main class="adm-principal"><div class="cartao largo">${corpo}</div></main>
<script>document.querySelectorAll('form[data-carrega]').forEach(f=>f.addEventListener('submit',(e)=>{const b=e.submitter||f.querySelector('button[type=submit]');if(b){b.classList.add('carregando');setTimeout(()=>{b.disabled=true},0);}}));</script>
</body></html>`;
}

export function telaPainel({ usuario, perfil, numeros, porPerfil = {}, recentes = [] }) {
  const cartao = (rotulo, valor, dica = '') =>
    `<div class="kpi"><span class="kpi-rotulo">${rotulo}</span><b class="kpi-valor">${valor}</b>${dica ? `<small>${dica}</small>` : ''}</div>`;
  const perfis = Object.keys(PERFIS)
    .map((p) => `<li><span>${PERFIS[p]}</span><b>${porPerfil[p] || 0}</b></li>`)
    .join('');
  const ultimos = recentes
    .map((r) => `<li><small>${data(r.quando)}</small> <b>${esc(r.quem)}</b> — ${esc(r.acao)}${r.alvo ? `: ${esc(r.alvo)}` : ''}</li>`)
    .join('');
  return paginaAdmin(
    'Dashboard',
    'painel',
    { usuario, perfil },
    `<h1>Dashboard</h1><p class="sub">Visão geral do sistema. Dados de clientes nunca chegam aqui: ficam só no navegador de cada atendente.</p><div class="linha-neon"></div>
<div class="kpis">${cartao('Usuários', numeros.usuarios, `${numeros.ativos} ativos`)}${cartao('Acessaram nos últimos 7 dias', numeros.acessaramSemana)}${cartao('Aguardando primeiro acesso', numeros.primeiroAcesso, 'senha provisória')}${cartao('Formulários', numeros.formularios)}${numeros.sugestoes === null ? '' : cartao('Sugestões pendentes', numeros.sugestoes)}</div>
<div class="paineis"><section><h2>Usuários por perfil</h2><ul class="lista-perfis">${perfis}</ul></section>
${pode(perfil, 'auditoria.ver') ? `<section><h2>Últimas ações</h2><ul class="lista-acoes">${ultimos || '<li>Nenhum registro ainda.</li>'}</ul><a href="/admin/auditoria" style="color:var(--neon);font-size:13px">Ver auditoria completa →</a></section>` : ''}</div>`,
  );
}

export function telaAuditoria({ usuario, registros = [] }) {
  const linhas = registros
    .map((r) => `<tr><td style="white-space:nowrap">${data(r.quando)}</td><td><b>${esc(r.quem)}</b></td><td>${esc(r.acao)}</td><td>${esc(r.alvo)}</td></tr>`)
    .join('');
  return paginaAdmin(
    'Auditoria',
    'auditoria',
    { usuario, perfil: 'gestor' },
    `<h1>Auditoria</h1><p class="sub">Quem criou acessos, redefiniu senhas, ativou, desativou ou removeu usuários e quem enviou ou removeu formulários. Últimos 300 registros, guardados por 1 ano. Visível só para o gestor geral.</p><div class="linha-neon"></div>
<table><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Sobre</th></tr></thead><tbody>${linhas || '<tr><td colspan="4">Nenhum registro ainda.</td></tr>'}</tbody></table>`,
  );
}
