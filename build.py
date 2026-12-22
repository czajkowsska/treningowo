"""Buduje stronę: app/index.html + src/fb.js -> docs/ (GitHub Pages). `python3 build.py test` -> site-test/ z emulatorem."""
import sys,subprocess,os
R=os.path.dirname(os.path.abspath(__file__));os.chdir(R)
test=len(sys.argv)>1 and sys.argv[1]=='test'
out='site-test' if test else 'docs';os.makedirs(out,exist_ok=True)
open('src/_cfg.js','w').write(open('src/config.test.js' if test else 'src/config.js').read())
open('src/_fb.js','w').write(open('src/fb.js').read().replace("from './config.js'","from './_cfg.js'"))
subprocess.run(['npx','esbuild','src/_fb.js','--bundle','--minify','--format=iife','--target=es2020','--outfile='+out+'/fb.js','--log-level=warning'],check=True)
s=open('app/index.html',encoding='utf-8').read()
i=s.find('<script>');assert 0<i<s.find('</head>')
s=s[:i]+'<script src="fb.js"></script>'+s[i:]
s=s.replace('Rezerwacje działają w aplikacji otwartej w Claude, po zalogowaniu. Tutaj nie ma połączenia ze wspólną bazą terminów.','Rezerwacje działają po zalogowaniu. Tutaj nie ma połączenia ze wspólną bazą terminów.')
s=s.replace('Prototyp. Plan i wyniki zapisują się w tej przeglądarce, a rezerwacje we wspólnej bazie terminów.','Plan, wyniki i notatki zapisują się na Twoim koncie.')
open(out+'/index.html','w',encoding='utf-8').write(s);print('built',out)
