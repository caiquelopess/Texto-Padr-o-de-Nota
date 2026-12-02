import { PERFIS, pode } from './permissoes.js';

// Telas de login, troca de senha e administração (HTML gerado no servidor).

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Logos (wordmark) e Neoenergia (Coelba) — rodapé do login.
const LOGO_LOGOS_W =
  'data:image/png;base64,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';
const LOGO_NEO =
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
.login-rodape{display:flex;align-items:center;justify-content:flex-end;gap:14px;margin:22px 0 0;opacity:.9}
.login-rodape .rodape-logo{height:20px;width:auto;display:block}
.login-rodape .rodape-sep{width:1px;height:18px;background:var(--borda)}
.login-marca{display:flex;align-items:center;gap:12px;margin:0 0 2px}
.login-marca h1{margin:0}
.login-logo{width:40px;height:40px;display:block;flex:none}
.erro-pagina{text-align:center}
.erro-codigo{display:inline-block;font-size:12.5px;font-weight:700;letter-spacing:.06em;color:var(--neon);background:var(--realce);border:1px solid var(--borda);padding:4px 12px;border-radius:999px;margin:0 0 12px}
.erro-pagina h1{margin:0 0 6px}
.erro-pagina .sub{margin:0}
.erro-pagina .btn{margin-top:20px;width:auto;padding:12px 22px}
`;

const pagina = (titulo, corpo, largo = false) => `<!doctype html>
<html lang="pt-BR" data-base="claro" data-paleta="logos"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(titulo)} — Textos Padrões</title><style>${ESTILO}</style></head>
<body class="entrada"><main class="cartao${largo ? ' largo' : ''}">${corpo}</main>
<script>document.querySelectorAll('form[data-carrega]').forEach(f=>f.addEventListener('submit',(e)=>{const b=e.submitter||f.querySelector('button[type=submit]');if(b){b.classList.add('carregando');setTimeout(()=>{b.disabled=true},0);}}));</script>
</body></html>`;

// Logo do Textos Padrões (L com as pétalas da Neoenergia) — marca principal do login.
const LOGO_TP =
  'data:image/png;base64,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';

const AVISO_SENHA = '<p class="aviso">⚠️ <b>Não use sua senha real de acesso aos sistemas corporativos.</b></p>';

export function telaLogin({ erro = '', destino = '/', usuario = '' } = {}) {
  return pagina(
    'Entrar',
    `<div class="login-marca"><img class="login-logo" src="${LOGO_TP}" alt="" width="40" height="40"><h1>Textos Padrões</h1></div><p class="sub">Neoenergia · Logos — acesso restrito</p><div class="linha-neon"></div>
${erro ? `<p class="erro" role="alert">${esc(erro)}</p>` : ''}
<form method="post" action="/entrar" data-carrega>
<input type="hidden" name="destino" value="${esc(destino)}">
<label for="usuario">Usuário</label><input id="usuario" name="usuario" autocomplete="username" placeholder="nome.sobrenome" value="${esc(usuario)}" required autofocus>
<label for="senha">Senha</label><input id="senha" name="senha" type="password" autocomplete="current-password" minlength="4" required>
<button type="submit">Entrar</button></form>${AVISO_SENHA}
<p class="rodape">Esqueceu a senha? Fale com o responsável pelo sistema.</p>
<div class="login-rodape"><img class="rodape-logo" src="${LOGO_LOGOS_W}" alt="Logos" height="20"><span class="rodape-sep"></span><img class="rodape-logo" src="${LOGO_NEO}" alt="Neoenergia" height="20"></div>`,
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

// Página de erro com a identidade do app (clara, Logos). Sem detalhes técnicos.
export function telaErro({ codigo = '', titulo = 'Algo deu errado', mensagem = '', link = '/', rotulo = 'Voltar ao sistema' } = {}) {
  return pagina(
    titulo,
    `<div class="erro-pagina">${codigo ? `<span class="erro-codigo">Erro ${esc(String(codigo))}</span>` : ''}<h1>${esc(titulo)}</h1>${mensagem ? `<p class="sub">${esc(mensagem)}</p>` : ''}${link ? `<a class="btn" href="${esc(link)}">${esc(rotulo)}</a>` : ''}</div>`,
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
