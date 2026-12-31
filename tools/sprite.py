from PIL import Image
P={'k':'#2b1a1f','r':'#b5502c','d':'#8a3726','p':'#eba97f','n':'#dd8a63','m':'#9c4b3a','o':'#f6c39c','c':'#f3dfbd','g':'#a99a95','h':'#7d6f70','w':'#fbf5e6','t':'#9b8b84','a':'#2f6f73',
'u':'#6d3f8c','U':'#563070','y':'#f0b93a','b':'#e57f73','l':'#6fa04a','L':'#4d7a35','j':'#8c5a35','J':'#6b4128','i':'#d8ad6a','I':'#b98a4a','v':'#7fb9bd','V':'#d3e8e6','e':'#d9463c','E':'#a8322c','B':'#4a78bd','D':'#345a94','W':'#d9d2c4','Y':'#c98f22','N':'#3d3654','M':'#5d5480','q':'#ea8a33','Q':'#c4651d'}
RGB={k:tuple(int(v[i:i+2],16) for i in(1,3,5))+(255,) for k,v in P.items()}
W,H,OX,OY=44,40,6,8
HEAD=[
"....kkkkkkkk....",
"..kkrrrrrrrrkk..",
".krrrrrrrrrrrrk.",
"krrrddddddddrrrk",
"krrdppppppppdrrk",
"krrdppppppppdrrk",
"krdpEppppppEpdrk",
"krdpEpnoonpEpdrk",
"kccpppnoonpppcck",
"kcccpmnoonmpccck",
".kccpmnnnnmpcck.",
"..kccmnnnnmcck..",
"...kkmnnnnmkk...",
".....kmnnmk.....",
"......kkkk......",
]
BODY=[
"..kkkkkkkk..",
".krrccccrrk.",
"krrccccccrrk",
"krrccccccrrk",
"krrccccccrrk",
"krrccccccrrk",
".krccccccrk.",
".kddccccddk.",
]
SASIRANGAN=[
"..kkkkkkkk..",
".kuuypppuyk.",
"kuyuuypuuyuk",
"kyuuyuuyuuyk",
"kuywuyuwyuuk",
"kuuyuuyuuyuk",
".kyuuywuuyk.",
".kUUUUUUUUk.",
]
ULTAH=(-7,[
"......yyyy......",
"......yyyy......",
"......kaak......",
"......kyyk......",
".....kaaaak.....",
".....kyyyyk.....",
"....kaaaaaak....",
"....kyyyyyyk....",
])
TANGGUI=(-4,[
".......kkkk........",
"....kkkiiiikkk.....",
"..kkiiiIiiIiiikk...",
".kiiIiiIiiIiiIiik..",
"kIIIIIIIIIIIIIIIIk.",
".kkkkkkkkkkkkkkkk..",
])
MAHKOTA=(-5,[
"...k...kk...k...",
"..kyk.kyyk.kyk..",
"..kyykyyyykyyk..",
"..kyyyyeeyyyyk..",
"..kYYYYYYYYYYk..",
"..kkkkkkkkkkkk..",
])
AKHIRTAHUN=(-7,[
".....kkkkkk.....",
"....kNMNNNNk....",
"....kNMNNNNk....",
"....kNMNNNNk....",
"....kyyyyyyk....",
"....kYYYYYYk....",
"..kkNNNNNNNNkk..",
"..kkkkkkkkkkkk..",
])
TAHUNBARU=(-10,[
"...k............k...",
"..kyk..........kyk..",
"kkyyykk......kkyyykk",
"kyyyyyk......kyyyyyk",
".kyyyk........kyyyk.",
".kYkYk........kYkYk.",
".kk.kk........kk.kk.",
"....k..........k....",
".....k........k.....",
"......eyByeyBy......",
"....kyBeyBeyByek....",
])
VALENTINE=(-7,[
"...kkk....kkk...",
"..kbeek..keeek..",
".kbeeeekkeeeeEk.",
".kbeeeeeeeeeeEk.",
"..keeeeeeeeeEk..",
"...keeeeeeeEk...",
"....kkeeeEkk....",
"......keEk......",
])
PEREMPUAN=(-4,[
"..kkk......kkk..",
".kuuukk..kkuuuk.",
".kuUuuukkuuuUuk.",
".kuuuUuyyuUuuuk.",
".kuUuukkkkuuUuk.",
"..kkkk....kkkk..",
])
BUMI=(-7,[
"..kkkk....kkkk..",
".kllllk..kllllk.",
".kllLllkkllLllk.",
"..kllLLkkLLllk..",
"...kkkLLLLkkk...",
"......kLLk......",
"......kLLk......",
".....kJJJJk.....",
])
HALLOWEEN=(-8,[
".......kkk......",
"......kLLk......",
"...kkkkLLkkkk...",
"..kqqQqqqqQqqk..",
".kqqkkqqqqkkqqk.",
".kqqkkqqqqkkqqk.",
".kqQqqqqqqqqQqk.",
".kqQkkqkkqkkQqk.",
"..kqQqkqqkqQqk..",
"...kkkkkkkkkk...",
])
MONYET=(-6,[
"............kk..",
"..kk.......kJk..",
".kJyk.....kyyk..",
".kyyyk...kyyYk..",
"..kyyykkkyyYk...",
"..kYyyyyyyyYk...",
"...kYYyyyYYk....",
"....kkkkkkk.....",
])
MERDEKA=(0,[
"................kkk.",
"...............keeek",
"keeeeeeeeeeeeeekeek.",
"keeeeeeeeeeeeeekkkk.",
"kwwwwwwwwwwwwwwkwwwk",
"kWwwwwwwwwwwwWWkkwwk",
"................kkk.",
])
SYAL={'syal-putih':('w','W','y'),'syal-merah':('e','E','y'),'syal-biru':('B','D','w')}
HATI=[".bb.bb.","beebeeb","beeeeeb",".beeeb.","..beb..","...b..."]
KOSTUM='polos'
BAJU=False
def new(): return Image.new('RGBA',(W,H),(0,0,0,0))
def px(im,x,y,c):
    x+=OX;y+=OY
    if 0<=x<W and 0<=y<H: im.putpixel((x,y),RGB[c])
def tempel(im,rows,x,y):
    for j,row in enumerate(rows):
        for i,ch in enumerate(row):
            if ch!='.': px(im,x+i,y+j,ch)
def syal(im,x,y):
    a,b,c=SYAL[KOSTUM]
    box(im,x+1,y,14,4,a); rect(im,x+2,y+2,12,1,b)
    box(im,x+10,y+2,4,8,a); rect(im,x+11,y+7,2,1,c); px(im,x+12,y+4,b); px(im,x+12,y+5,b)
def kepala(im,x,y,eye='open',topi=None,leher=13):
    if KOSTUM in SYAL: syal(im,x,y+leher)
    for j,row in enumerate(HEAD):
        for i,ch in enumerate(row):
            if ch=='.': continue
            if eye=='shut' and j==7 and i in(3,5,10,12): ch='k'
            if eye=='senang' and j==7 and i in(3,5,10,12): ch='k'
            if eye=='senang' and j==8 and i in(3,4,11,12): ch='b'
            if ch=='E':
                if eye=='open': ch='k'
                elif eye=='shut': ch='k' if j==7 else 'p'
                else: ch='k' if j==6 else 'p'
            px(im,x+i,y+j,ch)
    t={'ultah':ULTAH,'mahkota':MAHKOTA,'akhir-tahun':AKHIRTAHUN,'tahun-baru':TAHUNBARU,'valentine':VALENTINE,'perempuan':PEREMPUAN,'bumi':BUMI,'halloween':HALLOWEEN,'monyet':MONYET,'merdeka':MERDEKA}.get(KOSTUM) or topi
    if t: tempel(im,t[1],x-(1 if t is TANGGUI else 2 if t is TAHUNBARU else 0),y+t[0])
def rect(im,x,y,w,h,c):
    for j in range(h):
        for i in range(w): px(im,x+i,y+j,c)
def box(im,x,y,w,h,c):
    rect(im,x,y,w,h,'k'); rect(im,x+1,y+1,w-2,h-2,c)
def tail(im,s,dy=0):
    pts={0:[(23,28),(24,28),(25,28),(26,27),(27,26),(28,25),(28,24),(28,23),(28,22),(27,21),(26,21)],
         1:[(23,28),(24,28),(25,28),(26,28),(27,27),(28,26),(29,25),(29,24),(29,23),(29,22),(28,21)],
         2:[(23,27),(24,27),(25,26),(26,25),(26,24),(26,23),(26,22),(26,21),(26,20),(25,19)]}[s]
    for x,y in pts:
        for ax,ay in((1,0),(-1,0),(0,1),(0,-1)): px(im,x+ax,y+ay+dy,'k')
    for x,y in pts: px(im,x,y+dy,'c')
def badan(im,x,y): tempel(im,SASIRANGAN if BAJU else BODY,x,y)
def lengan(im,x,y,h):
    if BAJU:
        rect(im,x,y,2,h,'u'); px(im,x,y+1,'y')
    else: rect(im,x,y,2,h,'r')
def legs(im,l=0,r=0,dy=0):
    for x,u in((10,l),(17,r)):
        box(im,x,27-u+dy,5,5,'g'); rect(im,x+1,30-u+dy,3,1,'h')
def arm(im,side,pose,dy=0):
    if pose=='down':
        x=7 if side=='l' else 21
        box(im,x,19+dy,4,8,'g'); lengan(im,x+1,20+dy,3 if BAJU else 2)
    if pose=='up':
        x=6 if side=='l' else 22
        box(im,x,12+dy,4,11,'g'); lengan(im,x+1,19+dy,3)
def paper(im,dy=0):
    box(im,9,18+dy,14,9,'w')
    rect(im,11,20+dy,10,1,'a'); rect(im,11,22+dy,4,3,'t')
    rect(im,16,22+dy,5,1,'t'); rect(im,16,24+dy,5,1,'t')
    for x in(8,21): box(im,x,21+dy,3,4,'g')
def stand(bob=0,eye='open',t=0,l=0,r=0,arms=('down','down'),pap=False,lift=0,hx=0):
    im=new(); d=-lift
    tail(im,t,d); legs(im,l,r,d)
    badan(im,10,20+d+bob//2)
    if not pap:
        for s,a in zip('lr',arms): arm(im,s,a,d+bob)
    kepala(im,8+hx,(7 if arms[0]=='up' else 6)+d+bob,eye)
    if arms[0]=='up':
        for s,a in zip('lr',arms): arm(im,s,a,d+bob)
    if pap: paper(im,d+bob)
    return im
def sleep(b):
    im=new(); s=BAJU
    tail(im,0,1)
    box(im,7,24,18,8,'u' if s else 'r'); rect(im,10,28,12,3,'u' if s else 'c')
    if s:
        for x in range(8,24): px(im,x,29+(x//2)%2,'y')
    box(im,6,28,6,4,'g'); box(im,20,28,6,4,'g')
    kepala(im,8,14+b,'shut',leher=9)
    return im
def elus(hx,hy,t):
    im=stand(eye='senang',hx=hx,t=t,bob=1 if hx else 0)
    tempel(im,HATI,26,hy)
    return im
def daun(im,x,y,sisa):
    rows=["...L...","..Lll..",".LllLl.",".LlLll.","..Lll..","...L..."]
    for j,row in enumerate(rows):
        if j<len(rows)-sisa: continue
        for i,ch in enumerate(row):
            if ch!='.': px(im,x+i,y+j,ch)
def makan(sisa,eye,bob=0):
    im=stand(eye=eye,bob=bob,arms=('tidak','tidak'))
    daun(im,13,17+bob,sisa)
    for x in(9,19): box(im,x,21+bob,4,4,'g')
    for x in(8,21): box(im,x,20+bob,3,5,'g')
    return im
def jukung(f):
    im=new(); b=[0,1,1,0][f]
    badan(im,10,17+b)
    box(im,7,17+b,4,7,'g'); lengan(im,8,18+b,2)
    kepala(im,8,3+b,topi=TANGGUI)
    for x,y,c in((26,23,'e'),(28,22,'y'),(30,23,'l'),(27,21,'l'),(29,20,'e'),(31,22,'y'),(25,24,'y')):
        rect(im,x,y+b,2,2,c)
    hull=["kk....................................kk","kjkk................................kkjk","kjjjkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkjjjk",".kjjjiiiiiiiiiiiiiiiiiiiiiiiiiiiiiijjjk.","..kjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjk..","...kJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJk...","....kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk...."]
    tempel(im,hull,-4,23+b)
    ox=[21,20,18,20][f]
    for k in range(13):
        x=ox-1+(k*[2,0,-3,-1][f])//8; px(im,x,16+b+k,'I'); px(im,x+1,16+b+k,'k')
    x=ox-1+(12*[2,0,-3,-1][f])//8; box(im,x-1,27+b,4,4,'i')
    box(im,ox-2,19+b,4,4,'g')
    for i in range(-5,37):
        g=(i+f*2)%8
        px(im,i,30 if g<4 else 31,'v')
        if g in(1,2): px(im,i,31,'V')
    return im
def semua():
    return {
 'idle':[stand(),stand(),stand(bob=1,t=0),stand(bob=1,t=1),stand(t=1),stand(eye='shut',t=1)],
 'news':[stand(pap=True),stand(pap=True,bob=1),stand(pap=True,t=1),stand(pap=True,bob=1,t=1),stand(pap=True),stand(pap=True,eye='shut')],
 'walk':[stand(l=2,t=0),stand(bob=1,t=1),stand(r=2,t=1),stand(bob=1,t=0)],
 'jump':[stand(bob=2,eye='shut'),stand(lift=3,arms=('up','up'),t=2),stand(lift=5,arms=('up','up'),t=2),stand(lift=3,arms=('up','up'),t=2),stand(bob=2,eye='shut'),stand()],
 'sleep':[sleep(0),sleep(0),sleep(1),sleep(1)],
 'held':[stand(arms=('up','up'),t=2,l=0,r=1),stand(arms=('up','up'),t=2,l=1,r=0)],
 'elus':[elus(0,4,0),elus(1,2,1),elus(0,0,1),elus(-1,-2,0)],
 'jukung':[jukung(i) for i in range(4)],
 'makan':[makan(6,'senang'),makan(5,'shut',1),makan(4,'senang'),makan(3,'shut',1),makan(2,'senang'),makan(0,'senang',1)],
}
N=6; R=len(semua())
for k in('polos','ultah','mahkota','syal-putih','syal-merah','syal-biru','akhir-tahun','tahun-baru','valentine','perempuan','bumi','halloween','monyet','merdeka'):
    for BAJU in(False,True):
        KOSTUM=k; rows=semua()
        s=Image.new('RGBA',(W*N,H*R),(0,0,0,0))
        for j,fr in enumerate(rows.values()):
            for i,f in enumerate(fr): s.paste(f,(i*W,j*H))
        nama='sasirangan' if BAJU and k=='polos' else k+('-sasirangan' if BAJU else '')
        s.save(f'assets/bekantan-{nama}.png')
