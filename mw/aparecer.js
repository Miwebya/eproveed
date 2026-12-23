if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !new URLSearchParams(location.search).has('captura')) {
  const observador = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) continue;
      target.classList.add('mw-aparecio');
      observador.unobserve(target);
    }
  }, { threshold: 0 });
  for (const el of document.querySelectorAll('[data-mw-aparecer]')) observador.observe(el);
}
