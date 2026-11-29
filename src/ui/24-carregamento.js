  // === CARREGAMENTO (esqueleto some quando a tela já está montada) ===
  // O conteúdo (caixas e textos) já vem no HTML, cada um no seu lugar; o
  // esqueleto só cobre a montagem inicial para não aparecer a "tela preta".
  (function revelarApp() {
    var ov = document.getElementById('app_carregando');
    if (!ov) return;
    var revelado = false;
    function revelar() {
      if (revelado) return;
      revelado = true;
      document.body.classList.add('app-pronto');
      setTimeout(function() { if (ov.parentNode) ov.parentNode.removeChild(ov); }, 460);
    }
    // mostra o esqueleto por um instante e revela a interface já posicionada
    if (window.requestAnimationFrame) requestAnimationFrame(function() { setTimeout(revelar, 340); });
    else setTimeout(revelar, 340);
  })();
