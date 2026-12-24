// What an Apple graphics card is allowed to do, played by the software renderer. In GLSL pow(x, y) has no value for x < 0. The renderer of the tests gives the
// square of a negative number all the same, Metal gives "not a number": a black hole in the picture, and loops that never end early because no comparison is
// true any more. On a presenter's MacBook a third of the sky was black in a deck that had passed every test. So every test runs with the strict rule.
// Usage: await page.addInitScript(metal) before the deck is opened. The deck's own guard (runtime.mjs, `steady maths`) has to keep the pictures whole.
export function metal() {
  const P = WebGL2RenderingContext.prototype, old = P.shaderSource, parts = n => ['x', 'y', 'z', 'w'].slice(0, n).map(c => `strictPow(a.${c},b.${c})`).join(',');
  const F = 'precision highp float; precision highp int; float strictPow(float a,float b){ return a<0.?uintBitsToFloat(0x7fc00000u):pow(a,b); } ' + [2, 3, 4].map(n => `vec${n} strictPow(vec${n} a,vec${n} b){ return vec${n}(${parts(n)}); }`).join(' ') + '\n';
  P.shaderSource = function (shader, source) {
    if (!/\bpow\s*\(/.test(source)) return old.call(this, shader, source);
    let version = '', extensions = ''; const rest = source.replace(/^\s*#version[^\n]*\n/, m => { version = m.trimStart(); return ''; }).replace(/^[ \t]*#extension[^\n]*\n/gm, m => { extensions += m; return ''; });
    return old.call(this, shader, version + extensions + (/300 es/.test(version) ? F + rest.replace(/\bpow\b(?=\s*\()/g, 'strictPow') : rest)); };
}
