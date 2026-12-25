# The ear of listen.mjs: runs inside the Python that has earshot (MIT, github.com/Leonxlnx/earshot) with its listening models.
# stdin: { "make": { "asks": [words, ...], "folder", "takes" } } or { "sounds": [{ "name", "file", "start", "say" }], "crowd": [sentence, ...] }   stdout: JSON
# For every sound: how well its own sentence fits (z, calibrated by earshot), the rank of that sentence among the crowd, what else it sounds like.
import contextlib, io, json, os, sys

job = json.load(sys.stdin); real = sys.stdout; sys.stdout = sys.stderr   # nothing a library prints may land in the answer
if 'make' in job:
    import soundfile
    from earshot.make import make
    m = job['make']; out = []
    for k, words in enumerate(m['asks']):
        file = os.path.join(m['folder'], f'ask{k + 1}.wav')
        with contextlib.redirect_stdout(io.StringIO()):
            r = make(words, out=file, n=m['takes'], mono=True); names = lambda r: [f if isinstance(f, str) else f.get('path') or f.get('file') for f in r['files']]
            if any(soundfile.info(f).duration > 7.5 for f in names(r)): r = make(words, out=file, n=m['takes'], mono=True, dur=5)   # effects are short
        out.append({'words': words, 'design': r['sound'], 'also': [a if isinstance(a, str) else a.get('sound') or str(a) for a in r.get('also') or []], 'missing': r.get('unknown') or [], 'files': names(r)})
    json.dump(out, real)
else:
    import numpy as np
    from earshot import vocab
    v = vocab.get(); rows = []
    for s in job['sounds']:
        say = s['say']; crowd = [c for c in job['crowd'] if c != say]; a = vocab.embed_file(s['file'], s.get('start'), None)
        z = [r['z'] for r in v.scores(a[None], [say] + crowd)[0]]; order = np.argsort([-x for x in z[1:]])[:3]
        rows.append({'name': s['name'], 'file': s['file'], 'say': say, 'z': round(float(z[0]), 2), 'rank': 1 + sum(x > z[0] for x in z[1:]), 'of': len(z),
                     'rather': [crowd[i] for i in order], 'like': [t[0] for t in v.top_terms(a, k=3, exclude=('quality', 'production'))]})
    json.dump(rows, real)
