import { test as base, expect } from '@playwright/test';

// Abre a página sem internet externa (fontes etc.) e falha o teste em qualquer erro de JavaScript.
export const test = base.extend({
  page: async ({ page }, use) => {
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.route(/^https:\/\//, (r) => r.abort());
    await page.goto('./');
    await page.waitForFunction(() => typeof window.trocarAba === 'function');
    // espera o esqueleto de carregamento sair (interface revelada), como um usuário real
    await page.waitForFunction(() => !document.getElementById('app_carregando'));
    await use(page);
    expect(erros, 'erros de JavaScript na página').toEqual([]);
  },
});
export { expect };

export const abrirServico = (page, id) => page.evaluate((i) => window.trocarAba(i, document.querySelector(`#service_nav .sub-btn[data-click*="'${i}'"]`)), id);

// Preenche todos os campos obrigatórios visíveis com valores fictícios coerentes com o tipo do campo.
export async function preencherObrigatorios(page, sf) {
  await page.evaluate((sf) => {
    for (const el of document.querySelectorAll(`#${sf} input[required], #${sf} textarea[required]`)) {
      if (el.offsetParent === null || el.disabled) continue;
      const id = el.id || '';
      let v = 'Teste';
      if (/tel/.test(id)) v = '71993501519';
      else if (/email/.test(id)) v = 'teste@email.com';
      else if (/cpf|_doc$|cnpj/.test(id)) v = '12345678901';
      else if (/hora/.test(id)) v = '10/11/2026 14:30';
      else if (/dt_|data|venc|_de$|_ate$|inicio|_fim$/.test(id) || /dd\/mm\/aaaa/.test(el.placeholder)) v = '10/11/2026';
      else if (/valor|deb_total|carga|leitura|medidor|numero|qtd|_cc|contrato|nota/.test(id)) v = '123';
      el.value = v;
    }
    // listas de "marque pelo menos um" (ex.: motivos do indeferimento): marca o primeiro
    for (const g of document.querySelectorAll(`#${sf} [data-um-obrigatorio]`)) {
      const c = g.querySelector('input[type="checkbox"]');
      if (g.offsetParent !== null && c && !g.querySelector('input:checked')) {
        c.checked = true;
        c.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
  }, sf);
}

// Abre uma área do sistema. No celular, Tensão, Calculadora e Declaração ficam em "Mais".
export async function abrirArea(page, aba) {
  const mais = page.locator('#btn_mais');
  if (['tensao', 'calc', 'decl'].includes(aba) && (await mais.isVisible())) await mais.click();
  await page.click(`[data-aba="${aba}"]`);
}

// No celular o texto gerado abre numa folha por cima da tela; fecha para seguir usando o formulário.
export async function fecharTextoGerado(page) {
  const folha = page.locator('#folha_saida');
  if (await folha.isVisible()) await folha.locator('.folha-fechar').click();
}
