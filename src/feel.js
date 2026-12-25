const less = matchMedia('(prefers-reduced-motion: reduce)');
/** Menos movimiento: porque lo pide el sistema o porque se ha elegido el modo tranquilo. */
export const reduced = () => less.matches || document.body.classList.contains('gentle');
/** Un empujón a algo de la página. */
export function pulse(el, size = 1.13) { if (el && !reduced()) el.animate([{ scale: 1 }, { scale: size, offset: .36 }, { scale: .975, offset: .77 }, { scale: 1 }], { duration: 270, easing: 'ease-out' }); }
