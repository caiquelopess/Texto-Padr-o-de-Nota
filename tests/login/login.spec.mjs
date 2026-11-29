import { expect, test } from '@playwright/test';

const entrar = async (page, usuario, senha, destino = '/') => {
  await page.goto(`/entrar?destino=${encodeURIComponent(destino)}`);
  await page.fill('#usuario', usuario);
  await page.fill('#senha', senha);
  await page.click('button[type=submit]');
};
// primeiro acesso com senha provisória: o sistema obriga a criar a própria senha
const primeiroAcesso = async (page, usuario, provisoria, nova) => {
  await entrar(page, usuario, provisoria);
  await expect(page).toHaveURL(/\/trocar-senha$/);
  await page.fill('#atual', provisoria);
  await page.fill('#nova', nova);
  await page.fill('#confirma', nova);
  await page.click('button[type=submit]');
  await expect(page).toHaveURL('http://localhost:8788/');
};
const noSistema = (page) => expect(page.locator('#service_nav')).toBeAttached();
const criar = async (page, usuario, senha) => {
  await page.goto('/admin');
  await page.fill('#nu', usuario);
  await page.fill('#ns', senha);
  await page.click('form[data-carrega] button[type=submit]');
};

test.describe.configure({ mode: 'serial' });

test('sem login nada é entregue; tela mostra o aviso de senha', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/entrar\?destino=%2F$/);
  await expect(page.locator('.aviso')).toContainText('Não use sua senha real de acesso aos sistemas corporativos');
  expect((await request.get('/teste/', { maxRedirects: 0 })).status()).toBe(303);
  expect((await request.get('/versao.json')).status()).toBe(401);
});

test('senha errada é recusada e não diz se o usuário existe', async ({ page }) => {
  await entrar(page, 'admin.teste', 'errada');
  await expect(page.locator('.erro')).toHaveText('Usuário ou senha incorretos.');
  await entrar(page, 'ninguem.aqui', 'errada');
  await expect(page.locator('.erro')).toHaveText('Usuário ou senha incorretos.');
});

test('primeiro acesso do administrador e criação de usuários', async ({ page }) => {
  await entrar(page, 'Admin.Teste', 'senha-admin-teste');
  await noSistema(page);
  await criar(page, 'Maria Silva', '1234');
  await expect(page.locator('.erro')).toContainText('padrão nome.sobrenome');
  await criar(page, 'maria.silva', '123');
  expect(await page.$eval('#ns', (e) => e.validity.tooShort)).toBe(true); // o navegador já barra
  const curta = await page.request.post('/admin', { form: { acao: 'criar', usuario: 'maria.silva', senha: '123' } });
  expect(await curta.text()).toContain('mínimo 4'); // e o servidor também
  await criar(page, 'maria.silva', '1234');
  await expect(page.locator('.okmsg')).toHaveText('Usuário maria.silva criado.');
  await criar(page, 'joão.souza', 'a!b@');
  await expect(page.locator('.okmsg')).toHaveText('Usuário joao.souza criado.');
  await criar(page, 'maria.silva', '9999');
  await expect(page.locator('.erro')).toHaveText('O usuário maria.silva já existe.');
  await expect(page.locator('tbody tr')).toHaveCount(3);
});

test('primeiro acesso: obriga a trocar a senha provisória antes de usar o sistema', async ({ page }) => {
  await entrar(page, 'maria.silva', '1234', '/teste/');
  await expect(page).toHaveURL(/\/trocar-senha$/);
  await expect(page.locator('h1')).toHaveText('Crie sua senha');
  await expect(page.locator('.aviso').first()).toContainText('senha provisória');
  // nada mais abre até trocar
  expect((await page.request.get('/api/sessao')).status()).toBe(403);
  await page.goto('/teste/');
  await expect(page).toHaveURL(/\/trocar-senha$/);
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/trocar-senha$/);
  // a nova senha não pode ser igual à provisória
  await page.fill('#atual', '1234');
  await page.fill('#nova', '1234');
  await page.fill('#confirma', '1234');
  await page.click('button[type=submit]');
  await expect(page.locator('.erro')).toContainText('diferente da senha atual');
  await page.fill('#atual', '1234');
  await page.fill('#nova', 'minha1');
  await page.fill('#confirma', 'minha1');
  await page.click('button[type=submit]');
  await expect(page).toHaveURL('http://localhost:8788/');
  await noSistema(page);
});

test('atendente entra, volta para a página pedida e não acessa a administração', async ({ page }) => {
  await entrar(page, 'maria.silva', 'minha1', '/teste/');
  await expect(page).toHaveURL(/\/teste\/$/);
  await noSistema(page);
  expect((await page.request.get('/versao.json')).status()).toBe(200);
  expect((await page.goto('/admin')).status()).toBe(403);
  const sessao = await (await page.request.get('/api/sessao')).json();
  expect(sessao).toEqual({ usuario: 'maria.silva', perfil: 'atendente', admin: false, gestor: false, aviso: null, novidades: { sugestoes: [] }, avatar: null });
});

test('não redireciona para fora do site depois do login', async ({ page }) => {
  await entrar(page, 'maria.silva', 'minha1', '//site-malicioso.com');
  await expect(page).toHaveURL('http://localhost:8788/');
});

test('trocar a própria senha', async ({ page }) => {
  await entrar(page, 'maria.silva', 'minha1');
  await page.goto('/trocar-senha');
  await page.fill('#atual', 'minha1');
  await page.fill('#nova', 'nova1');
  await page.fill('#confirma', 'nova2');
  await page.click('button[type=submit]');
  await expect(page.locator('.erro')).toContainText('não é igual');
  await page.fill('#atual', 'minha1');
  await page.fill('#nova', 'nova1');
  await page.fill('#confirma', 'nova1');
  await page.click('button[type=submit]');
  await expect(page.locator('.okmsg')).toHaveText('Senha alterada.');
  await page.goto('/');
  await noSistema(page);
  await page.goto('/sair');
  await entrar(page, 'maria.silva', 'minha1');
  await expect(page.locator('.erro')).toBeVisible();
  await entrar(page, 'maria.silva', 'nova1');
  await noSistema(page);
});

test('redefinir senha e desativar derrubam a sessão aberta do atendente', async ({ browser }) => {
  const atendente = await browser.newPage();
  await primeiroAcesso(atendente, 'joao.souza', 'a!b@', 'joao1');
  await noSistema(atendente);
  const adm = await browser.newPage();
  await entrar(adm, 'admin.teste', 'senha-admin-teste');
  await adm.goto('/admin');
  adm.once('dialog', (d) => d.accept('prov1'));
  await adm.locator('tr', { hasText: 'joao.souza' }).getByRole('button', { name: 'Redefinir senha' }).click();
  await expect(adm.locator('.okmsg')).toContainText('Senha de joao.souza redefinida');
  await atendente.goto('/');
  await expect(atendente).toHaveURL(/\/entrar/);
  // senha redefinida também é provisória: troca obrigatória de novo
  await primeiroAcesso(atendente, 'joao.souza', 'prov1', 'joao2');
  await noSistema(atendente);
  await adm.locator('tr', { hasText: 'joao.souza' }).getByRole('button', { name: 'Desativar' }).click();
  await expect(adm.locator('.okmsg')).toHaveText('Usuário joao.souza desativado.');
  await atendente.goto('/');
  await expect(atendente).toHaveURL(/\/entrar/);
  await entrar(atendente, 'joao.souza', 'joao2');
  await expect(atendente.locator('.erro')).toContainText('desativado');
});

test('bloqueio após 5 senhas erradas', async ({ page }) => {
  for (let i = 0; i < 5; i++) await entrar(page, 'maria.silva', `errada${i}`);
  await entrar(page, 'maria.silva', 'nova1');
  await expect(page.locator('.erro')).toContainText('Muitas tentativas');
});

test('formulário vindo de outro site é recusado', async ({ request }) => {
  const r = await request.post('/entrar', {
    form: { usuario: 'admin.teste', senha: 'senha-admin-teste' },
    headers: { origin: 'https://site-malicioso.com' },
    maxRedirects: 0,
  });
  expect(r.status()).toBe(403);
});

test('administrador envia formulário; atendente encontra, vê e baixa', async ({ page, request }) => {
  expect((await request.get('/api/formularios')).status()).toBe(401);
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await noSistema(page);
  await page.goto('/admin/formularios');
  await page.fill('#fn', 'Declaração de Residência');
  await page.setInputFiles('#fa', { name: 'falso.pdf', mimeType: 'application/pdf', buffer: Buffer.from('<html>não é pdf</html>') });
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page.locator('.erro')).toContainText('Só são aceitos PDF, PNG ou JPG');
  await page.fill('#fn', 'Declaração de Residência');
  await page.setInputFiles('#fa', 'tests/support/formulario-exemplo.pdf');
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page.locator('.okmsg')).toContainText('enviado');

  const lista = await (await page.request.get('/api/formularios')).json();
  expect(lista.map((f) => f.nome)).toEqual(['Declaração de Residência']);
  const arq = await page.request.get(`/api/formularios/${lista[0].id}?baixar=1`);
  expect(arq.headers()['content-type']).toBe('application/pdf');
  expect(arq.headers()['content-disposition']).toBe('attachment; filename="declaracao-de-residencia.pdf"');

  await page.goto('/');
  await page.click('[data-aba="form"]');
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/*', (r) =>
    r.fulfill({ path: `node_modules/pdfjs-dist/build/${r.request().url().split('/').pop()}`, contentType: 'text/javascript' }),
  );
  await page.fill('#busca_form', 'resid');
  await expect(page.locator('#form_previa canvas')).toHaveCount(1);

  await page.goto('/admin/formularios');
  page.once('dialog', (d) => d.accept());
  await page.click('button.perigo');
  await expect(page.locator('.okmsg')).toHaveText('Formulário removido.');
});

test('menu do usuário no topo reúne as opções da conta', async ({ page }) => {
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await noSistema(page);
  await expect(page.locator('#btn_usuario')).toContainText('admin.teste');
  await expect(page.locator('.menu-usuario-lista')).toBeHidden();
  await page.click('#btn_usuario');
  await expect(page.locator('.menu-usuario-lista a')).toHaveText(['Painel administrativo', 'Trocar senha', 'Sair']);
  await expect(page.locator('#btn_usuario_tema')).toContainText('Tema');
  await page.click('#btn_usuario_tema');
  await expect(page.locator('#tema_menu')).toBeVisible();
  await expect(page.locator('.menu-usuario-lista')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#tema_menu')).toBeHidden();
  await page.click('#btn_usuario');
  await page.keyboard.press('Escape');
  await expect(page.locator('.menu-usuario-lista')).toBeHidden();
});

test('atendente envia sugestão; gestor atende e o autor recebe o feedback no login', async ({ page }) => {
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await noSistema(page);
  await page.click('#btn_usuario');
  await page.click('#btn_usuario_sugestao');
  await expect(page.locator('#sug_overlay')).toBeVisible();
  await page.fill('#sug_texto', 'oi');
  await page.click('#btn_sug_enviar');
  await expect(page.locator('#sug_status')).toContainText('mínimo 5');
  await page.evaluate(() => {
    document.getElementById('sug_tipo').value = 'Novo serviço ou formulário';
  });
  await page.fill('#sug_texto', 'Incluir o serviço de Cadastro de Irrigante');
  await page.click('#btn_sug_enviar');
  await expect(page.locator('#sug_status')).toHaveText('Enviada. Obrigado!');
  await expect(page.locator('#sug_overlay')).toBeHidden();
  await page.goto('/admin/sugestoes');
  await expect(page.locator('tbody')).toContainText('Incluir o serviço de Cadastro de Irrigante');
  await expect(page.locator('tbody')).toContainText('Novo serviço ou formulário');
  // "Atender" avisa o autor e aceita uma mensagem opcional
  page.once('dialog', (d) => d.accept('Entrou na versão nova, valeu!'));
  await page.getByRole('button', { name: 'Atender ✓' }).click();
  await expect(page.locator('.okmsg')).toContainText('atendida');
  await expect(page.locator('tbody')).toContainText('Nenhuma sugestão pendente');
  await page.click('a.aba >> text=Concluídas');
  await expect(page.locator('tbody')).toContainText('✓ Atendida em');
  await expect(page.locator('tbody')).toContainText('Entrou na versão nova, valeu!');
  // O autor (aqui, o próprio gestor) vê a novidade ao voltar ao sistema
  await page.goto('/');
  await expect(page.locator('#nov_overlay')).toBeVisible();
  await expect(page.locator('#nov_corpo')).toContainText('Sua sugestão foi atendida');
  await expect(page.locator('#nov_corpo')).toContainText('Incluir o serviço de Cadastro de Irrigante');
  await expect(page.locator('#nov_corpo')).toContainText('Entrou na versão nova, valeu!');
  const visto = page.waitForResponse((r) => r.url().endsWith('/api/novidades/visto'));
  await page.getByRole('button', { name: 'Entendi' }).click();
  await visto;
  await expect(page.locator('#nov_overlay')).toBeHidden();
  // Visto uma vez: não reaparece
  await page.goto('/');
  await noSistema(page);
  await expect(page.locator('#nov_overlay')).toBeHidden();
  // Encerrar sem avisar e excluir continuam funcionando
  await page.goto('/admin/sugestoes');
  await page.click('a.aba >> text=Concluídas');
  await page.getByRole('button', { name: 'Reabrir' }).click();
  await expect(page.locator('.okmsg')).toHaveText('Sugestão reaberta.');
  await page.getByRole('button', { name: 'Não atender' }).click();
  await expect(page.locator('.okmsg')).toContainText('sem aviso ao autor');
  page.once('dialog', (d) => d.accept());
  await page.click('a.aba >> text=Concluídas');
  await page.getByRole('button', { name: 'Excluir' }).click();
  await expect(page.locator('.okmsg')).toHaveText('Sugestão excluída.');
  await page.goto('/admin/auditoria');
  await expect(page.locator('tbody')).toContainText('Atendeu a sugestão');
  await expect(page.locator('tbody')).toContainText('Encerrou a sugestão sem aviso ao autor');
  await expect(page.locator('tbody')).toContainText('Excluiu a sugestão');
});

test('avatar do perfil: salva um preset/foto, valida e remove', async ({ page }) => {
  const URL_BASE = 'http://localhost:8788';
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  const PNG =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  // salva
  let r = await page.request.post('/api/perfil/avatar', { data: { avatar: PNG }, headers: { origin: URL_BASE } });
  expect(r.status()).toBe(200);
  let s = await (await page.request.get('/api/sessao')).json();
  expect(s.avatar).toBe(PNG);
  // recusa quem não é imagem de verdade (diz png mas o conteúdo é texto)
  r = await page.request.post('/api/perfil/avatar', { data: { avatar: 'data:image/png;base64,aGVsbG8=' }, headers: { origin: URL_BASE } });
  expect(r.status()).toBe(400);
  // recusa formato fora de imagem
  r = await page.request.post('/api/perfil/avatar', { data: { avatar: 'data:text/html;base64,aGk=' }, headers: { origin: URL_BASE } });
  expect(r.status()).toBe(400);
  // remove (volta às iniciais)
  r = await page.request.post('/api/perfil/avatar', { data: { avatar: null }, headers: { origin: URL_BASE } });
  expect(r.status()).toBe(200);
  s = await (await page.request.get('/api/sessao')).json();
  expect(s.avatar).toBe(null);
  // POST de outra origem é barrado (CSRF)
  r = await page.request.post('/api/perfil/avatar', { data: { avatar: PNG }, headers: { origin: 'https://outro.site' } });
  expect(r.status()).toBe(403);
});

test('gestor geral é protegido e só ele vê as sugestões', async ({ page, browser }) => {
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await criar(page, 'outro.admin', 'senha-outro');
  // marca como admin pelo formulário de criação não é possível depois; cria um admin novo
  await page.goto('/admin');
  await page.fill('#nu', 'chefe.equipe');
  await page.fill('#ns', 'senha-chefe');
  await page.selectOption('#np', 'administrador');
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page.locator('tbody')).toContainText('(gestor geral)');

  const ctx = await browser.newContext({ baseURL: 'http://localhost:8788' });
  const outro = await ctx.newPage();
  await primeiroAcesso(outro, 'chefe.equipe', 'senha-chefe', 'chefe-nova');
  await outro.goto('/admin');
  const linhaGestor = outro.locator('tr', { has: outro.locator('td:first-child', { hasText: 'admin.teste' }) });
  await expect(linhaGestor).toContainText('protegido');
  await expect(linhaGestor.locator('button')).toHaveCount(0);
  // mesmo forçando o pedido, o servidor recusa
  const r = await outro.request.post('/admin', { form: { acao: 'remover', usuario: 'admin.teste' }, headers: { origin: 'http://localhost:8788' } });
  expect(await r.text()).toContain('não pode ser alterado por outros administradores');
  expect((await outro.request.get('/admin/sugestoes')).status()).toBe(403);
  await expect(outro.locator('a[href="/admin/sugestoes"]')).toHaveCount(0);
  await ctx.close();
});

test('auditoria: mostra quem criou cada acesso e quem enviou cada formulário', async ({ page, browser }) => {
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin');
  await expect(page.locator('tr', { hasText: 'chefe.equipe' })).toContainText('admin.teste');
  // um administrador comum cria um acesso e envia um formulário
  const ctx = await browser.newContext({ baseURL: 'http://localhost:8788' });
  const chefe = await ctx.newPage();
  await entrar(chefe, 'chefe.equipe', 'chefe-nova');
  await criar(chefe, 'ana.lima', '4321');
  await expect(chefe.locator('tr', { hasText: 'ana.lima' })).toContainText('chefe.equipe');
  await chefe.goto('/admin/formularios');
  await chefe.fill('#fn', 'Termo de Ciência');
  await chefe.setInputFiles('#fa', 'tests/support/formulario-exemplo.pdf');
  await chefe.click('form[data-carrega] button[type=submit]');
  await expect(chefe.locator('tr', { hasText: 'Termo de Ciência' })).toContainText('chefe.equipe');
  expect((await chefe.request.get('/admin/auditoria')).status()).toBe(403);
  await ctx.close();
  // o gestor vê tudo na auditoria, do mais recente para o mais antigo
  await page.goto('/admin/auditoria');
  const linhas = page.locator('tbody tr');
  await expect(linhas.nth(0)).toContainText('chefe.equipe');
  await expect(linhas.nth(0)).toContainText('Enviou o formulário');
  await expect(linhas.nth(0)).toContainText('Termo de Ciência');
  await expect(linhas.nth(1)).toContainText('Criou acesso de atendente');
  await expect(linhas.nth(1)).toContainText('ana.lima');
  await expect(page.locator('tbody')).toContainText('Redefiniu a senha');
});

test('perfis: supervisor, consulta e atendente respeitam as permissões', async ({ page, browser }) => {
  // o gestor cria um supervisor
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin');
  await page.fill('#nu', 'sara.supervisora');
  await page.fill('#ns', 'prov1');
  await page.selectOption('#np', 'supervisor');
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page.locator('tr', { has: page.locator('td:first-child', { hasText: 'sara.supervisora' }) })).toContainText('Supervisor');

  const nova = async (usuario, prov, nova) => {
    const ctx = await browser.newContext({ baseURL: 'http://localhost:8788' });
    const p = await ctx.newPage();
    await primeiroAcesso(p, usuario, prov, nova);
    return { ctx, p };
  };

  // supervisor: cria só atendente/consulta, não mexe em administradores
  const sup = await nova('sara.supervisora', 'prov1', 'sara-nova');
  await sup.p.goto('/admin');
  await expect(sup.p.locator('#np option')).toHaveText(['Atendente', 'Consulta']);
  await sup.p.fill('#nu', 'caio.consulta');
  await sup.p.fill('#ns', 'prov2');
  await sup.p.selectOption('#np', 'consulta');
  await sup.p.click('form[data-carrega] button[type=submit]');
  await expect(sup.p.locator('.okmsg')).toContainText('caio.consulta criado');
  const linhaChefe = sup.p.locator('tr', { has: sup.p.locator('td:first-child', { hasText: 'chefe.equipe' }) });
  await expect(linhaChefe.locator('button')).toHaveCount(0);
  const forcado = await sup.p.request.post('/admin', {
    form: { acao: 'criar', usuario: 'x.admin', senha: '1234', perfil: 'administrador' },
    headers: { origin: 'http://localhost:8788' },
  });
  expect(await forcado.text()).toContain('não pode criar usuários com esse perfil');
  const forcado2 = await sup.p.request.post('/admin', { form: { acao: 'desativar', usuario: 'chefe.equipe' }, headers: { origin: 'http://localhost:8788' } });
  expect(await forcado2.text()).toContain('não pode alterar usuários com perfil Administrador');
  expect((await sup.p.request.get('/admin/auditoria')).status()).toBe(403);
  await sup.p.goto('/admin/formularios');
  await expect(sup.p.locator('#fn')).toHaveCount(0);

  // consulta: gera textos, vê o painel, não altera nada
  const con = await nova('caio.consulta', 'prov2', 'caio-nova');
  await con.p.goto('/');
  await expect(con.p.locator('#service_nav')).toBeAttached();
  await con.p.goto('/admin/painel');
  await expect(con.p.locator('h1')).toHaveText('Dashboard');
  await con.p.goto('/admin');
  await expect(con.p.locator('#nu')).toHaveCount(0);
  await expect(con.p.locator('.aviso')).toContainText('consultar os usuários');
  const forcado3 = await con.p.request.post('/admin', { form: { acao: 'remover', usuario: 'ana.lima' }, headers: { origin: 'http://localhost:8788' } });
  expect(forcado3.status()).toBe(403);

  // atendente: sem painel
  const ate = await nova('ana.lima', '4321', 'ana-nova');
  expect((await ate.p.goto('/admin/painel')).status()).toBe(403);
  expect((await ate.p.goto('/admin')).status()).toBe(403);
  await ate.p.goto('/sair');

  // supervisor muda o perfil de um atendente para consulta
  await sup.p.goto('/admin');
  await sup.p
    .locator('tr', { has: sup.p.locator('td:first-child', { hasText: 'ana.lima' }) })
    .locator('select[name=perfil]')
    .selectOption('consulta');
  await expect(sup.p.locator('.okmsg')).toContainText('Perfil de ana.lima alterado para Consulta');
  for (const x of [sup, con, ate]) await x.ctx.close();

  // gestor vê o dashboard completo e a auditoria registra entradas, saídas e mudanças de perfil
  await page.goto('/admin/painel');
  await expect(page.locator('.kpi')).toHaveCount(5);
  await expect(page.locator('.lista-perfis')).toContainText('Supervisor');
  await page.goto('/admin/auditoria');
  const aud = page.locator('tbody');
  await expect(aud).toContainText('Entrou no sistema');
  await expect(aud).toContainText('Saiu do sistema');
  await expect(aud).toContainText('Criou a própria senha (primeiro acesso)');
  await expect(aud).toContainText('Criou acesso de consulta');
  await expect(aud).toContainText('Mudou o perfil: Atendente → Consulta');
});

test('modelos: rascunho, teste, publicação, versões, conflito, restauração e arquivamento', async ({ page, browser }) => {
  const URL_BASE = 'http://localhost:8788';
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/modelos');
  await page.fill('#mi', 'modelo-teste-painel');
  await page.fill('#mn', 'Modelo de Teste do Painel');
  await page.selectOption('#mc', 'Titularidade e Cadastro');
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page).toHaveURL(/\/admin\/modelos\/modelo-teste-painel$/);

  const campo = async (i, id, rotulo, tipo, obrig = 'nao', opcoes = '', mostrar = '') => {
    const l = page.locator('#campos tr').nth(i);
    await l.locator('[name=campo_id]').fill(id);
    await l.locator('[name=campo_rotulo]').fill(rotulo);
    await l.locator('[name=campo_tipo]').selectOption(tipo);
    await l.locator('[name=campo_obrigatorio]').selectOption(obrig);
    await l.locator('[name=campo_opcoes]').fill(opcoes);
    await l.locator('[name=campo_mostrar]').fill(mostrar);
  };
  await campo(0, 'tipo', 'Tipo', 'opcao', 'sim', 'Novo | Renovação');
  await campo(1, 'nome', 'Nome', 'texto', 'sim');
  await page.click('button:has-text("+ Campo")');
  await campo(2, 'tel', 'Telefone', 'telefone', 'sim');
  await page.fill('#etn', 'Gentileza cadastrar irrigante\nTipo: {{tipo}}\nNome: {{nome}}\nTelefone: {{tel}}\n{{#se obs}}\nObs: {{obs}}\n{{/se}}');
  // o teste automático pega o campo que não existe
  await page.click('button[value=testar]');
  await expect(page.locator('.erro')).toContainText('{{#se obs}} usa um campo que não existe');
  await page.fill('#etn', 'Gentileza cadastrar irrigante\nTipo: {{tipo}}\nNome: {{nome}}\nTelefone: {{tel}}');
  await page.click('button[value=testar]');
  await expect(page.locator('.resultado-teste')).toContainText('Teste automático: passou');
  await page.click('button[value=salvar]');
  await expect(page.locator('.okmsg')).toContainText('Rascunho salvo');

  // rascunho não aparece para os atendentes
  expect((await (await page.request.get('/api/modelos')).json()).modelos).toEqual([]);

  page.once('dialog', (d) => d.accept());
  await page.click('button[value=publicar]');
  await expect(page.locator('.okmsg')).toContainText('Publicado como versão 1');

  // atendente: aparece na categoria e gera o texto (sem enviar dados ao servidor)
  const ctx = await browser.newContext({ baseURL: URL_BASE });
  const at = await ctx.newPage();
  await entrar(at, 'chefe.equipe', 'chefe-nova');
  await at.click('#btn_alternar_servicos');
  const btn = at.locator('#service_nav .sub-btn[data-modelo="modelo-teste-painel"]');
  await expect(btn).toHaveText('Modelo de Teste do Painel');
  await expect(btn.locator('xpath=..').locator('.svc-grupo-titulo')).toHaveText('Titularidade e Cadastro');
  await btn.click();
  const pedidos = [];
  at.on('request', (r) => {
    if (r.method() !== 'GET') pedidos.push(r.url());
  });
  await at.click('#sf-md-modelo-teste-painel .actions .btn:not(.btn-clear)');
  await expect(at.locator('#toastAviso')).toContainText('Preencha o campo: Nome');
  await at.fill('#md_modelo_teste_painel__nome', 'Maria Teste');
  await at.fill('#md_modelo_teste_painel__tel', '71993501519');
  await at.selectOption('#md_modelo_teste_painel__tipo', 'Renovação');
  await at.click('#sf-md-modelo-teste-painel .actions .btn:not(.btn-clear)');
  await expect(at.locator('#out-nota')).toHaveValue('Gentileza cadastrar irrigante\nTipo: Renovação\nNome: Maria Teste\nTelefone: (71) 99350-1519');
  expect(pedidos).toEqual([]);

  // edição em rascunho não muda o que o atendente usa
  await page.fill('#etn', 'Gentileza cadastrar irrigante (v2)\nTipo: {{tipo}}\nNome: {{nome}}\nTelefone: {{tel}}');
  await page.click('button[value=salvar]');
  expect((await (await page.request.get('/api/modelos')).json()).modelos[0].nota).toContain('Gentileza cadastrar irrigante\n');

  // conflito: outro administrador salvou antes
  const outro = await browser.newContext({ baseURL: URL_BASE });
  const adm2 = await outro.newPage();
  await entrar(adm2, 'admin.teste', 'senha-admin-teste');
  await adm2.goto('/admin/modelos/modelo-teste-painel');
  await page.fill('#ed', 'alterado pelo primeiro');
  await page.click('button[value=salvar]');
  await adm2.fill('#ed', 'alterado pelo segundo');
  await adm2.click('button[value=salvar]');
  await expect(adm2.locator('.erro')).toContainText('Outro administrador alterou este modelo');
  await outro.close();

  // publica v2, compara e restaura a v1 para os atendentes
  await page.goto('/admin/modelos/modelo-teste-painel');
  page.once('dialog', (d) => d.accept());
  await page.click('button[value=publicar]');
  await expect(page.locator('.okmsg')).toContainText('versão 2');
  await page.goto('/admin/modelos/modelo-teste-painel/comparar?a=1&b=2');
  await expect(page.locator('.diff .removida')).toContainText('Gentileza cadastrar irrigante');
  await expect(page.locator('.diff .incluida').first()).toContainText('(v2)');
  await page.goto('/admin/modelos/modelo-teste-painel');
  page.once('dialog', (d) => d.accept());
  await page.locator('tr', { hasText: 'v1' }).getByRole('button', { name: 'Restaurar para os atendentes' }).click();
  await expect(page.locator('.okmsg')).toContainText('Versão 1 restaurada');
  const api = await (await page.request.get('/api/modelos')).json();
  expect(api.modelos[0].nota).not.toContain('(v2)');
  await expect(page.locator('tbody tr', { hasText: 'em uso' })).toContainText('v3');

  // arquivar tira do atendimento sem apagar
  page.once('dialog', (d) => d.accept());
  await page.click('button:has-text("Arquivar")');
  await expect(page.locator('.okmsg')).toContainText('Modelo arquivado');
  expect((await (await page.request.get('/api/modelos')).json()).modelos).toEqual([]);
  await at.reload();
  await expect(at.locator('#service_nav .sub-btn[data-modelo="modelo-teste-painel"]')).toHaveCount(0);
  page.once('dialog', (d) => d.accept());
  await page.click('button:has-text("Desarquivar")');
  expect((await (await page.request.get('/api/modelos')).json()).modelos).toHaveLength(1);
  await ctx.close();

  // supervisor edita rascunho mas não publica
  const sup = await browser.newContext({ baseURL: URL_BASE });
  const s = await sup.newPage();
  await entrar(s, 'sara.supervisora', 'sara-nova');
  await s.goto('/admin/modelos/modelo-teste-painel');
  await expect(s.locator('button[value=publicar]')).toHaveCount(0);
  await s.fill('#ed', 'sugestão do supervisor');
  await s.click('button[value=enviar]');
  await expect(s.locator('.okmsg')).toContainText('enviado para um administrador publicar');
  const forcado = await s.request.post('/admin/modelos/modelo-teste-painel', { form: { acao: 'publicar', revisao: '1' }, headers: { origin: URL_BASE } });
  expect(forcado.status()).toBe(403);
  await sup.close();
  await page.goto('/admin/modelos');
  await expect(page.locator('tr', { hasText: 'Modelo de Teste do Painel' })).toContainText('Aguardando publicação');

  // auditoria
  await page.goto('/admin/auditoria');
  for (const t of [
    'Criou o modelo (rascunho)',
    'Publicou o modelo (v1)',
    'Restaurou a versão v1 (publicada como v3)',
    'Arquivou o modelo',
    'Enviou o modelo para publicação',
  ])
    await expect(page.locator('tbody')).toContainText(t);
});

test('categorias e serviços: rascunho, validação, publicação, conflito e restauração', async ({ page, browser }) => {
  const URL_BASE = 'http://localhost:8788';
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/atendimento');
  await expect(page.locator('h1')).toHaveText('Categorias e serviços');
  // validação: categoria repetida
  await page.fill('textarea[name=categorias]', 'Mais pedidos\nmais pedidos');
  await page.click('button[value=salvar]');
  await expect(page.locator('.erro')).toContainText('Categoria "mais pedidos" repetida');
  await page.fill(
    'textarea[name=categorias]',
    'Mais pedidos\nLigação e Reativação\nTitularidade e Cadastro\nFaturamento e Débitos\nParcelamento\nRessarcimento\nMedição e Rede\nReclamações e Outros',
  );
  await page.click('button[value=salvar]');
  await expect(page.locator('.okmsg')).toContainText('Rascunho salvo');
  await page.selectOption('select[name="cat:sf-relig"]', 'Mais pedidos');
  await page.selectOption('select[name="vis:sf-afericao"]', 'oculto');
  await page.click('button[value=salvar]');
  // rascunho não chega ao atendente
  expect((await (await page.request.get('/api/atendimento')).json()).documento).toBeNull();
  page.once('dialog', (d) => d.accept());
  await page.click('button[value=publicar]');
  await expect(page.locator('.okmsg')).toContainText('Publicado como versão 1');
  const doc = (await (await page.request.get('/api/atendimento')).json()).documento;
  expect(doc.categorias[0].nome).toBe('Mais pedidos');
  expect(doc.servicos['sf-afericao']).toEqual({ oculto: true });
  expect(doc.servicos['sf-relig']).toEqual({ categoria: 'Mais pedidos' });

  // atendente vê a nova organização
  const ctx = await browser.newContext({ baseURL: URL_BASE });
  const at = await ctx.newPage();
  await entrar(at, 'chefe.equipe', 'chefe-nova');
  await expect(at.locator('#service_nav .svc-grupo-titulo').first()).toHaveText('Mais pedidos');
  await expect(at.locator('.svc-grupo').first().locator('.sub-btn')).toHaveText(['Religação']);
  await expect(at.locator('#service_nav .sub-btn', { hasText: 'Aferição' })).toHaveCount(0);
  // modelo de texto escolhe entre as categorias publicadas
  await page.goto('/admin/modelos');
  await expect(page.locator('#mc option').first()).toHaveText('Mais pedidos');

  // conflito entre administradores
  const outro = await browser.newContext({ baseURL: URL_BASE });
  const adm2 = await outro.newPage();
  await entrar(adm2, 'admin.teste', 'senha-admin-teste');
  await adm2.goto('/admin/atendimento');
  await page.goto('/admin/atendimento');
  await page.selectOption('select[name="vis:sf-afericao"]', 'visivel');
  page.once('dialog', (d) => d.accept());
  await page.click('button[value=publicar]');
  await expect(page.locator('.okmsg')).toContainText('versão 2');
  await adm2.click('button[value=salvar]');
  await expect(adm2.locator('.erro')).toContainText('Outro administrador alterou esta configuração');
  await outro.close();

  // comparar e restaurar a v1
  await page.goto('/admin/atendimento/comparar?a=1&b=2');
  await expect(page.locator('.diff .removida')).toContainText('Aferição: oculto');
  await page.goto('/admin/atendimento');
  page.once('dialog', (d) => d.accept());
  await page.locator('tr', { hasText: 'v1' }).getByRole('button', { name: 'Restaurar para os atendentes' }).click();
  await expect(page.locator('.okmsg')).toContainText('Versão 1 restaurada');
  expect((await (await page.request.get('/api/atendimento')).json()).documento.servicos['sf-afericao']).toEqual({ oculto: true });
  await ctx.close();

  // supervisor envia, não publica
  const sup = await browser.newContext({ baseURL: URL_BASE });
  const s = await sup.newPage();
  await entrar(s, 'sara.supervisora', 'sara-nova');
  await s.goto('/admin/atendimento');
  await expect(s.locator('button[value=publicar]')).toHaveCount(0);
  await s.click('button[value=enviar]');
  await expect(s.locator('.okmsg')).toContainText('enviado para um administrador');
  const forcado = await s.request.post('/admin/atendimento', { form: { acao: 'publicar', revisao: '1', categorias: 'X' }, headers: { origin: URL_BASE } });
  expect(forcado.status()).toBe(403);
  await sup.close();
  await page.goto('/admin/auditoria');
  for (const t of [
    'Publicou categorias e serviços (v1)',
    'Restaurou a configuração do atendimento v1 (publicada como v3)',
    'Enviou categorias e serviços para publicação',
  ])
    await expect(page.locator('tbody')).toContainText(t);
});

test('backups: automático, manual, validação, download, restauração e permissões', async ({ page, browser }) => {
  const URL_BASE = 'http://localhost:8788';
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/backups');
  // o primeiro acesso do dia já gerou o backup automático
  await expect(page.locator('tbody')).toContainText('Automático (diário)');
  page.on('dialog', (d) => d.accept());
  await page.click('button:has-text("Fazer backup agora")');
  await expect(page.locator('.okmsg')).toContainText('criado e validado');
  const numero = (await page.locator('.okmsg').textContent()).match(/#(\d+)/)[1];
  const linha = page.locator('tbody tr', { hasText: `#${numero}` });
  await expect(linha).toContainText('Manual');

  // validar e baixar (sem senhas)
  await linha.getByRole('button', { name: 'Validar' }).click();
  await expect(page.locator('.okmsg')).toContainText(`Backup #${numero} íntegro`);
  const baixado = await page.request.get(`/admin/backups/${numero}/baixar`);
  expect(baixado.headers()['content-disposition']).toContain(`textos-padroes-backup-${numero}.json`);
  const texto = await baixado.text();
  expect(texto).not.toMatch(/hash|sal|senha/i);
  expect(JSON.parse(texto).perfis['admin.teste']).toEqual({ perfil: 'administrador', ativo: true });

  // muda o estado: arquiva o modelo
  const antes = (await (await page.request.get('/api/modelos')).json()).modelos.length;
  expect(antes).toBe(1);
  await page.goto('/admin/modelos/modelo-teste-painel');
  await page.click('button:has-text("Arquivar")');
  expect((await (await page.request.get('/api/modelos')).json()).modelos).toHaveLength(0);

  // administrador comum não restaura
  const ctx = await browser.newContext({ baseURL: URL_BASE });
  const adm = await ctx.newPage();
  await entrar(adm, 'chefe.equipe', 'chefe-nova');
  await adm.goto('/admin/backups');
  await expect(adm.locator('button:has-text("Restaurar")')).toHaveCount(0);
  const forcado = await adm.request.post('/admin/backups', { form: { acao: 'restaurar', id: numero }, headers: { origin: URL_BASE } });
  expect(forcado.status()).toBe(403);
  await ctx.close();

  // gestor restaura: o modelo volta e o estado anterior fica guardado
  await page.goto('/admin/backups');
  await page
    .locator('tbody tr', { hasText: `#${numero}` })
    .getByRole('button', { name: 'Restaurar' })
    .click();
  await expect(page.locator('.okmsg')).toContainText(`Backup #${numero} restaurado`);
  await expect(page.locator('.okmsg')).not.toContainText('Perfis ajustados');
  await expect(page.locator('tbody')).toContainText('Antes de restaurar');
  expect((await (await page.request.get('/api/modelos')).json()).modelos).toHaveLength(1);
  await page.goto('/admin/modelos/modelo-teste-painel');
  await expect(page.locator('.sub')).toContainText('Publicado');

  // supervisor nem vê a área de backups
  const sup = await browser.newContext({ baseURL: URL_BASE });
  const s = await sup.newPage();
  await entrar(s, 'sara.supervisora', 'sara-nova');
  expect((await s.goto('/admin/backups')).status()).toBe(403);
  await sup.close();

  await page.goto('/admin/auditoria');
  for (const t of [
    `Fez o backup #${numero}`,
    `Validou o backup #${numero}: íntegro`,
    `Baixou o backup #${numero}`,
    `Restaurou o backup #${numero}`,
    'Backup automático',
  ])
    await expect(page.locator('tbody')).toContainText(t);
});

test('configurações gerais: aviso, sessão, sugestões, permissão e auditoria', async ({ page, browser }) => {
  const URL_BASE = 'http://localhost:8788';
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/configuracoes');
  // o campo já limita no navegador; o servidor confere de novo
  await expect(page.locator('#cfs')).toHaveAttribute('max', '24');
  const forcado = await page.request.post('/admin/configuracoes', {
    form: { revisao: '0', avisoTipo: 'info', sessaoHoras: '30', sugestoesDia: '10' },
    headers: { origin: URL_BASE },
  });
  expect(await forcado.text()).toContain('A sessão deve durar de 1 a 24 horas');
  await page.fill('#cfa', 'SAP fora do ar até 14h: anote em Pendências.');
  await page.selectOption('#cft', 'alerta');
  await page.fill('#cfs', '8');
  await page.fill('#cfg', '0');
  await page.click('button:has-text("Salvar configurações")');
  await expect(page.locator('.okmsg')).toContainText('Configurações salvas');

  // atendente vê o aviso; a sessão nova dura 8 h; sugestões desligadas
  const ctx = await browser.newContext({ baseURL: URL_BASE });
  const at = await ctx.newPage();
  const login = at.waitForResponse((r) => r.url().endsWith('/entrar') && r.request().method() === 'POST');
  await entrar(at, 'chefe.equipe', 'chefe-nova');
  expect(await (await login).headerValue('set-cookie')).toContain('Max-Age=28800');
  // comunicado aparece no modal de novidades do login
  await expect(at.locator('#nov_overlay')).toBeVisible();
  await expect(at.locator('#nov_corpo')).toContainText('SAP fora do ar até 14h');
  await expect(at.locator('.nov-sec-alerta')).toBeVisible();
  await at.getByRole('button', { name: 'Entendi' }).click();
  await expect(at.locator('#nov_overlay')).toBeHidden();
  const sug = await at.evaluate(() =>
    fetch('/api/sugestoes', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ tipo: 'Sugestão', texto: 'teste de limite' }),
    }).then((r) => r.status),
  );
  expect(sug).toBe(429);
  // administrador comum não acessa as configurações
  expect((await at.goto('/admin/configuracoes')).status()).toBe(403);
  await ctx.close();

  // desliga o aviso e volta o limite de sugestões
  await page.fill('#cfa', '');
  await page.fill('#cfg', '10');
  await page.click('button:has-text("Salvar configurações")');
  await expect(page.locator('.okmsg')).toContainText('Configurações salvas');
  await page.goto('/admin/auditoria');
  await expect(page.locator('tbody')).toContainText('Alterou as configurações gerais (sessão 8h; sugestões 0/dia; aviso ligado)');
});

test('modelos do sistema: personalizar, publicar com as configurações avançadas e voltar ao original', async ({ page, browser }) => {
  const URL_BASE = 'http://localhost:8788';
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/modelos');
  const linhaDe = (id) =>
    page
      .locator('tr')
      .filter({ has: page.locator('small', { hasText: new RegExp(`^${id}`) }) })
      .last();
  const linha = linhaDe('troca-titularidade');
  await expect(linha).toContainText('Original');
  await expect(linha).toContainText('botões: Troca de Titularidade sem Débitos · Troca de Titularidade com Assunção de Débitos');
  // não dá para criar um modelo novo com o id de um modelo do sistema
  await page.fill('#mi', 'troca-titularidade');
  await page.fill('#mn', 'Outro');
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page.locator('.erro')).toContainText('é um modelo do sistema');

  await linha.locator('button', { hasText: 'Personalizar' }).click();
  await expect(page).toHaveURL(/\/admin\/modelos\/troca-titularidade$/);
  await expect(page.locator('.sub')).toContainText('Modelo do sistema personalizado');
  // a regra combinada não é editável no formulário; o aviso formatado aparece como texto
  await expect(page.locator('#ea')).toContainText('Atenção: Em caso de reconhecimento de débito');
  const nota = await page.locator('#etn').inputValue();
  await page.fill('#etn', nota.replace('Solicitante (titular).: {{solic}}', 'Titular (personalizado): {{solic}}'));
  page.once('dialog', (d) => d.accept());
  await page.click('button[value=publicar]');
  await expect(page.locator('.okmsg')).toContainText('Publicado como versão 1');
  await page.goto('/admin/modelos');
  await expect(linhaDe('troca-titularidade')).toContainText('Personalizado (em uso)');

  // atendente: os 2 botões continuam, o texto personalizado sai e o aviso mantém o negrito
  const ctx = await browser.newContext({ baseURL: URL_BASE });
  const at = await ctx.newPage();
  await entrar(at, 'chefe.equipe', 'chefe-nova');
  await at.reload();
  const preencher = () =>
    at.evaluate(() => {
      window.trocarAba('sf-tt|sem_debito', document.querySelector(`#service_nav .sub-btn[data-click*="'sf-tt|sem_debito'"]`));
      const v = {
        tt_solic: 'Maria Teste',
        tt_rep: 'Não informado',
        tt_cpf: '12345678901',
        tt_tel: '71993501519',
        tt_email: 'm@e.com',
        tt_leitura: '1',
        tt_cca: '1',
        tt_ccn: '2',
        tt_ciente_fim: 'Sim',
        tt_neo: '9',
      };
      for (const [k, x] of Object.entries(v)) document.getElementById(k).value = x;
    });
  await expect(at.locator('#service_nav .sub-btn[data-modelo="troca-titularidade"]')).toHaveCount(2);
  await preencher();
  await at.click('#sf-tt .actions .btn:not(.btn-clear)');
  await expect(at.locator('#out-nota')).toHaveValue(/^Titular \(personalizado\): Maria Teste\n/);
  await at.evaluate(() => window.trocarAba('sf-tt|com_assuncao', document.querySelector(`#service_nav .sub-btn[data-click*="'sf-tt|com_assuncao'"]`)));
  await expect(at.locator('#pade_tt')).toBeVisible();
  await expect(at.locator('#pade_tt b')).toHaveText('Atenção:');

  // arquivar a personalização: os atendentes voltam ao original
  await page.goto('/admin/modelos/troca-titularidade');
  page.once('dialog', (d) => d.accept());
  await page.click('button:has-text("Arquivar")');
  await expect(page.locator('.okmsg')).toContainText('Modelo arquivado');
  await at.reload();
  await preencher();
  await at.click('#sf-tt .actions .btn:not(.btn-clear)');
  await expect(at.locator('#out-nota')).toHaveValue(/^Solicitante \(titular\)\.: Maria Teste\n/);
  await ctx.close();
});

test('modelo pronto (Cadastro de Irrigante): vira rascunho no painel e não aparece para os atendentes', async ({ page }) => {
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/modelos');
  const linha = page.locator('tr').filter({ has: page.locator('small', { hasText: /^cadastro-irrigante$/ }) });
  await expect(linha).toContainText('Aguardando revisão');
  await linha.locator('button', { hasText: 'Criar rascunho' }).click();
  await expect(page).toHaveURL(/\/admin\/modelos\/cadastro-irrigante$/);
  await expect(page.locator('h1')).toHaveText('Cadastro de Irrigante');
  await expect(page.locator('.sub')).toContainText('Rascunho');
  await expect(page.locator('#ea')).toContainText('Documentos necessários (anexar no SAP KM):');
  // rascunho: os atendentes não recebem
  const api = await (await page.request.get('/api/modelos')).json();
  expect(api.modelos.some((m) => m.id === 'cadastro-irrigante')).toBe(false);
  await page.goto('/admin/modelos');
  await expect(
    page
      .locator('tr')
      .filter({ has: page.locator('small', { hasText: /^cadastro-irrigante$/ }) })
      .first(),
  ).toContainText('Rascunho');
  // criar de novo é recusado (o rascunho já existe)
  const r = await page.request.post('/admin/modelos', { form: { acao: 'rascunho_pronto', id: 'cadastro-irrigante' } });
  expect(await r.text()).toContain('já existe');
});

test('excluir modelo: só após arquivar, administrador solicita e só o gestor geral exclui', async ({ page, browser }) => {
  const URL_BASE = 'http://localhost:8788';
  // gestor cria um rascunho e um administrador
  await entrar(page, 'admin.teste', 'senha-admin-teste');
  await page.goto('/admin/modelos');
  await page.fill('#mi', 'rascunho-para-excluir');
  await page.fill('#mn', 'Rascunho para excluir');
  await page.selectOption('#mc', 'Reclamações e Outros');
  await page.click('form[data-carrega] button[type=submit]');
  await expect(page).toHaveURL(/\/admin\/modelos\/rascunho-para-excluir$/);
  await page.goto('/admin');
  await page.fill('#nu', 'davi.admin');
  await page.fill('#ns', 'prov-adm');
  await page.selectOption('#np', 'administrador');
  await page.click('form[data-carrega] button[type=submit]');

  // antes de arquivar: ninguém consegue excluir (nem o gestor pelo POST direto)
  const cedo = await page.request.post('/admin/modelos/rascunho-para-excluir', {
    form: { acao: 'excluir', revisao: '1' },
    headers: { origin: URL_BASE },
  });
  expect(await cedo.text()).toContain('arquivado');

  // administrador arquiva e solicita a exclusão
  const ctx = await browser.newContext({ baseURL: URL_BASE });
  const adm = await ctx.newPage();
  await primeiroAcesso(adm, 'davi.admin', 'prov-adm', 'davi-nova');
  await adm.goto('/admin/modelos/rascunho-para-excluir');
  adm.once('dialog', (d) => d.accept());
  await adm.click('button:has-text("Arquivar")');
  await expect(adm.locator('.okmsg')).toContainText('Modelo arquivado');
  // o administrador vê "Solicitar exclusão", não "Excluir definitivamente"
  await expect(adm.locator('button:has-text("Solicitar exclusão")')).toBeVisible();
  await expect(adm.locator('button:has-text("Excluir definitivamente")')).toHaveCount(0);
  // e o POST direto de exclusão é barrado
  const tentativa = await adm.request.post('/admin/modelos/rascunho-para-excluir', {
    form: { acao: 'excluir', revisao: '2' },
    headers: { origin: URL_BASE },
  });
  expect(tentativa.status()).toBe(403);
  expect(await tentativa.text()).toContain('Só o gestor geral pode excluir');
  adm.once('dialog', (d) => d.accept());
  await adm.click('button:has-text("Solicitar exclusão")');
  await expect(adm.locator('.okmsg')).toContainText('Exclusão solicitada');
  await expect(adm.locator('.sub')).toContainText('Exclusão solicitada');

  // o gestor vê o pedido e exclui de vez
  await page.goto('/admin/modelos/rascunho-para-excluir');
  await expect(page.locator('.sub')).toContainText('Exclusão solicitada');
  page.once('dialog', (d) => d.accept());
  await page.click('button:has-text("Excluir definitivamente")');
  await expect(page).toHaveURL(/\/admin\/modelos$/);
  await expect(page.locator('tr').filter({ has: page.locator('small', { hasText: /^rascunho-para-excluir$/ }) })).toHaveCount(0);
  // some de vez: abrir de novo dá "não encontrado"
  expect((await page.request.get('/admin/modelos/rascunho-para-excluir')).status()).toBe(404);
  await ctx.close();
});
