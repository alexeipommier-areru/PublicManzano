import os
d=os.path.dirname(os.path.abspath(__file__))
s=open(d+'/src.html',encoding='utf8').read()
parts=''
def rd(p):
    p=d+'/'+p
    return open(p,encoding='utf8').read() if os.path.exists(p) else None
pj=rd('photos/portraits.json'); cj=rd('photos/credits.json')
if pj: parts+='<script>window.__PHOTOS='+pj+';window.__CREDITS='+(cj or '{}')+';</script>\n'
for f in ['parts/extra.js','parts/art.js','parts/traits.js','parts/ski.js','parts/quiz.js','parts/combos.js','parts/solitaire.js']:
    c=rd(f)
    if c: parts+='<script>\n'+c+'\n</script>\n'
out=s.replace('<!--PARTS-->',parts)
if not out.lstrip().lower().startswith('<!doctype'):
    # page autonome (GitHub Pages) : doctype, encodage et viewport, comme le squelette ajouté aux artifacts
    out='<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'+out
open(d+'/index.html','w',encoding='utf8').write(out)
print('ok',len(parts))
