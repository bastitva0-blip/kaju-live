import base64,os,re,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
png='data:image/png;base64,'+base64.b64encode(open('../kaju.png','rb').read()).decode()
def live(h):
    h=h.replace('Kaju · Flight booking · C · Conversation','Kaju · Live').replace('<script src="core.js"></script>','<script src="live0.js"></script>\n<script src="core.js"></script>').replace('<script src="c.js"></script>','<script src="c.js"></script>\n<script src="live.js"></script>')
    return h
for src,out in [('a.src.html','../prototypes/kaju-flight-A-chat.html'),('b.src.html','../prototypes/kaju-flight-B-stages.html'),('c.src.html','../prototypes/kaju-flight-C-conversation.html'),('c.src.html','../public/index.html')]:
    h=open(src,encoding='utf-8').read()
    if out.endswith('public/index.html'): h=live(h)
    h=h.replace('<link rel="stylesheet" href="base.css">','<style>\n'+open('base.css',encoding='utf-8').read()+'</style>')
    h=re.sub(r'<script src="([\w.]+)"></script>',lambda m:'<script>\n'+open(m.group(1),encoding='utf-8').read()+'\n</script>',h)
    h=h.replace('url(kaju.png)','url('+png+')')
    assert 'src="' not in h.split('<body>')[1] and 'kaju.png' not in h
    open(out,'w',encoding='utf-8').write(h);print(out,len(h))
