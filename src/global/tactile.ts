/** Safari on an iPhone only shows `:active` when something on the page listens for touches. */
export default () => document.addEventListener('touchstart', () => {}, { passive: true });
