// Adds silky-smooth 3D perspective tilt on hover to marked cards.
export function enableTilt3D(selector = '.tilt-3d') {
  const els = document.querySelectorAll(selector);
  els.forEach((el) => {
    el.style.transition = 'transform 0.16s ease, border-color 0.2s ease, box-shadow 0.2s ease';
    el.style.transformStyle = 'preserve-3d';
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}
