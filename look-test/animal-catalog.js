export const SP={
caballo:{hab:'granja',file:'m/HorseH.glb',name:'Caballo',pl:'caballos',art:'un',size:4.2,walk:1.5,run:5,price:250,area:{group:2,min:150,extra:75,src:'Pferdehaltung'},terr:{pasto:.6},food:3,heat:3,graze:true,prey:true,d:'Come pasto. Mucho espacio.'},
burro:{hab:'granja',file:'m/Donkey.glb',name:'Burro',pl:'burros',art:'un',size:3.3,walk:1.2,run:4,price:150,area:{group:2,min:150,extra:75,src:'Pferdehaltung',proxy:'caballo'},terr:{pasto:.3,tierra:.2},food:3,heat:3,graze:true,prey:true,d:'Pasto y un poco de tierra.'},
alpaca:{hab:'granja',file:'m/Alpaca.glb',name:'Alpaca',pl:'alpacas',art:'una',size:3,walk:1.1,run:3.8,price:200,area:{group:6,min:300,extra:25,src:'§23.3'},terr:{pasto:.4,roca:.3},food:3,heat:2,graze:true,prey:true,d:'De montaña: pasto y roca.'},
ciervo:{hab:'bosque',file:'m/Deer.glb',name:'Ciervo',pl:'ciervos',art:'un',size:3.3,walk:1.3,run:5,price:220,area:{group:5,min:200,extra:10,src:'§23.6'},terr:{pasto:.5},food:3,heat:3,graze:true,prey:true,shy:true,d:'Pasto y árboles. Asustadizo.'},
zorro:{hab:'zorro',file:'m/Fox.glb',name:'Zorro',pl:'zorros',art:'un',size:2.4,walk:1.1,run:4,price:180,area:{group:2,min:40,extra:15,src:'§21.5'},terr:{pasto:.4,roca:.15},drink:0.5,food:3,heat:2,d:'Pasto y roca. Sufre el calor.'},
real:{hab:'bosque',file:'m/Stag.glb',name:'Ciervo real',pl:'ciervos reales',art:'un',size:4.6,walk:1.3,run:5,price:0,area:{group:5,min:400,extra:20,src:'§23.6'},terr:{pasto:.6},food:2,heat:2,graze:true,prey:true,shy:true,star:true,d:'La estrella del zoo. Exigente.'},
lobo:{hab:'lobo',file:'m/Wolf.glb',name:'Lobo',pl:'lobos',art:'un',size:3,walk:1.3,run:5,price:320,area:{group:2,min:300,extra:20,src:'§21.5'},terr:{pasto:.3,roca:.2},food:2,heat:3,predator:true,d:'Cazador: lejos de los demás.'},
vaca:{hab:'granja',gen:'vaca',name:'Vaca',pl:'vacas',art:'una',size:3.6,walk:1,run:3.5,price:180,area:{group:5,min:400,extra:30,src:'§23.7',proxy:'bovinos de zoológico'},terr:{pasto:.5},food:3,heat:3,graze:true,prey:true,tier:0,d:'Pasto y agua. Tranquila.'},
oveja:{hab:'granja',gen:'oveja',name:'Oveja',pl:'ovejas',art:'una',size:2.3,walk:1,run:3.5,price:110,area:{group:5,min:250,extra:20,src:'§23.7',proxy:'oveja salvaje'},terr:{pasto:.5},food:4,heat:2,graze:true,prey:true,tier:0,d:'Pasto. Con la lana sufre el calor.'},
cerdo:{hab:'granja',gen:'cerdo',name:'Cerdo',pl:'cerdos',art:'un',size:2.2,walk:.9,run:3,price:120,area:{group:3,min:100,extra:10,src:'§23.1',proxy:'jabalí'},terr:{tierra:.4},food:2,heat:2,prey:true,tier:0,d:'Le encanta el barro: tierra y sombra.'},
cabra:{hab:'granja',gen:'cabra',name:'Cabra',pl:'cabras',art:'una',size:2.2,walk:1.1,run:4,price:130,area:{group:5,min:250,extra:20,src:'§23.7',proxy:'cabra montés'},terr:{roca:.3,pasto:.2},drink:0.5,food:3,heat:3,graze:true,prey:true,tier:0,d:'Trepadora: roca y pasto.'},
camello:{hab:'desierto',gen:'camello',name:'Camello',pl:'camellos',art:'un',size:4.4,walk:1,run:4,price:420,area:{group:3,min:300,extra:50,src:'§23.3'},terr:{arena:.6},drink:0.25,food:4,heat:0,graze:true,prey:true,tier:1,d:'Del desierto: arena. El calor no le molesta.'},
cebra:{hab:'sabana',file:'m/Zebra.glb',name:'Cebra',pl:'cebras',art:'una',size:3.4,walk:1.3,run:5.5,price:380,area:{group:4,min:500,extra:80,src:'§22.1'},terr:{pasto:.4,arena:.2},food:3,heat:4,graze:true,prey:true,herd:3,tier:1,d:'De la sabana. Va en manada: mejor de a 3.'},
mono:{hab:'mono',gen:'mono',name:'Babuino',pl:'babuinos',art:'un',size:2.2,walk:1.2,run:5,price:300,area:{group:5,min:40,extra:3,src:'§14.16'},terr:{roca:.3,arena:.2},food:3,heat:3,toy:true,tier:1,d:'Inquietos: rocas y un juguete.'},
oso:{hab:'bosque',gen:'oso',name:'Oso pardo',pl:'osos',art:'un',size:3.8,walk:.9,run:5,price:700,area:{group:3,min:1500,extra:150,src:'§21.6',half:true},terr:{pasto:.3,roca:.2},food:2,heat:2,predator:true,swim:true,sink:.24,tier:2,d:'Bosque y rocas. Nada. No convive con nadie.'},
jirafa:{hab:'sabana',gen:'jirafa',name:'Jirafa',pl:'jirafas',art:'una',size:6,walk:1.1,run:4,price:650,area:{group:4,min:1000,extra:100,src:'§23.8',half:true},terr:{pasto:.3,arena:.2},food:3,heat:4,prey:true,browse:true,tier:2,d:'Come hojas altas: quiere árboles en el corral.'},
rinoceronte:{hab:'sabana',gen:'rinoceronte',name:'Rinoceronte',pl:'rinocerontes',art:'un',size:4.6,walk:.8,run:4,price:800,area:{group:2,min:1000,extra:150,src:'§22.3',half:true},terr:{tierra:.4,pasto:.2},food:3,heat:2,tier:2,d:'Tierra para revolcarse y pasto.'},
hipopotamo:{hab:'rio',gen:'hipopotamo',name:'Hipopótamo',pl:'hipopótamos',art:'un',size:4.2,walk:.7,run:3,price:800,area:{group:2,min:200,extra:50,src:'§23.2'},terr:{agua:.4,pasto:.2},food:3,heat:2,swim:true,sink:.3,tier:2,d:'Pasa el día en el agua: laguna grande.'},
leon:{hab:'sabana',gen:'leon',name:'León',pl:'leones',art:'un',size:3.8,walk:1,run:6,price:900,area:{group:2,min:200,extra:100,src:'§21.2'},terr:{arena:.4,pasto:.2},food:2,heat:2,predator:true,tier:3,d:'Cazador: corral propio, arena y pasto.'},
tigre:{hab:'selva',gen:'tigre',name:'Tigre',pl:'tigres',art:'un',size:4,walk:1,run:6,price:950,area:{group:2,min:200,extra:100,src:'§21.2'},terr:{pasto:.5,agua:.1},food:2,heat:2,predator:true,swim:true,sink:.22,tier:3,d:'Le gusta nadar: pasto y agua. Solo.'},
elefante:{hab:'sabana',gen:'elefante',name:'Elefante',pl:'elefantes',art:'un',size:5.6,walk:.8,run:3,price:1100,area:{group:4,min:2000,extra:500,src:'§9',half:true},terr:{tierra:.3,agua:.1},food:2,heat:2,tier:3,d:'Mucho espacio y agua para bañarse.'},
panda:{hab:'bambu',gen:'panda',name:'Panda',pl:'pandas',art:'un',size:3,walk:.7,run:2.5,price:1400,area:{group:1,min:200,extra:200,src:'§21.6'},terr:{pasto:.5},food:1,heat:2,shy:true,tier:3,d:'Come muchísimo y quiere árboles cerca.'},
guepardo:{hab:'sabana',gen:'guepardo',name:'Guepardo',pl:'guepardos',art:'un',size:3.4,walk:1.2,run:8,price:850,area:{group:2,min:300,extra:100,src:'§21.2',proxy:'felinos grandes'},terr:{pasto:.4,arena:.2},food:2,heat:3,predator:true,tier:2,from:3,d:'El más rápido: mucho espacio para correr.'},
osopolar:{hab:'polar',gen:'osopolar',name:'Oso polar',pl:'osos polares',art:'un',size:4,walk:.8,run:4.5,price:1200,area:{group:2,min:1500,extra:150,src:'§21.6',half:true},terr:{agua:.3,roca:.3},food:2,heat:1,predator:true,swim:true,sink:.26,tier:3,from:4,d:'Del hielo: agua fría y rocas. Sufre mucho el calor.'},
bisonte:{hab:'bosque',gen:'bisonte',name:'Bisonte',pl:'bisontes',art:'un',size:4.2,walk:.9,run:5,price:450,area:{group:5,min:500,extra:50,src:'§23.7',proxy:'bovinos de zoológico'},terr:{pasto:.6},food:3,heat:3,graze:true,prey:true,tier:1,from:2,d:'Pastizal grande: vive en manada.'},
gacela:{hab:'sabana',gen:'gacela',name:'Gacela',pl:'gacelas',art:'una',size:2.4,walk:1.4,run:7,price:260,area:{group:5,min:300,extra:20,src:'§23.6',proxy:'antílopes'},terr:{pasto:.4,arena:.3},food:3,heat:4,graze:true,prey:true,shy:true,herd:3,tier:1,from:3,d:'Asustadiza y en manada: mejor de a 3.'},
nu:{hab:'sabana',gen:'nu',name:'Ñu',pl:'ñus',art:'un',size:3.6,walk:1.2,run:6,price:400,area:{group:4,min:500,extra:80,src:'§22.1',proxy:'cebra'},terr:{pasto:.5,arena:.1},food:3,heat:4,graze:true,prey:true,herd:3,tier:1,from:3,d:'Viaja en manada con cebras y gacelas.'},
carpincho:{hab:'pantano',gen:'carpincho',name:'Carpincho',pl:'carpinchos',art:'un',size:2.4,walk:.9,run:4,price:240,area:{group:4,min:200,extra:30,src:'§23.1',proxy:'roedores grandes'},terr:{agua:.3,pasto:.4},food:3,heat:3,graze:true,prey:true,swim:true,sink:.25,tier:1,from:6,d:'Tranquilo y en grupo: pasa medio día en el agua.'},
tapir:{hab:'pantano',gen:'tapir',name:'Tapir',pl:'tapires',art:'un',size:3.4,walk:.8,run:4,price:520,area:{group:2,min:300,extra:100,src:'§22.3',proxy:'rinocerontes'},terr:{agua:.3,tierra:.3},food:2,heat:2,swim:true,sink:.3,shy:true,tier:2,from:6,d:'Tímido y nadador: laguna, barro y árboles.'},
ciervopantano:{hab:'pantano',file:'m/Stag.glb',name:'Ciervo de los pantanos',pl:'ciervos de los pantanos',art:'un',size:3.8,walk:1.2,run:5,price:380,area:{group:4,min:300,extra:20,src:'§23.6'},terr:{agua:.3,pasto:.4},food:3,heat:3,graze:true,prey:true,shy:true,tier:1,from:6,d:'Vive con las patas en el agua: laguna y pasto.'},
reno:{hab:'polar',file:'m/Stag.glb',name:'Reno',pl:'renos',art:'un',size:4,walk:1.1,run:5,price:420,area:{group:4,min:400,extra:30,src:'§23.6'},terr:{pasto:.4,roca:.3},food:3,heat:1,graze:true,prey:true,tier:1,from:7,d:'Del frío y en manada: pasto y roca. Sufre el calor.'},
jaguar:{hab:'selva',gen:'jaguar',name:'Jaguar',pl:'jaguares',art:'un',size:3.8,walk:1,run:6,price:1000,area:{group:2,min:250,extra:100,src:'§21.2'},terr:{pasto:.4,agua:.2},food:2,heat:2,predator:true,swim:true,sink:.22,tier:3,from:8,d:'Nada y acecha entre los árboles. Solo.'},
gorila:{hab:'gorila',gen:'gorila',name:'Gorila',pl:'gorilas',art:'un',size:3.2,walk:.8,run:4,price:1300,area:{group:3,min:250,extra:25,src:'§14.16',proxy:'grandes simios'},terr:{pasto:.4,tierra:.2},food:2,heat:2,shy:true,toy:true,tier:3,from:3,d:'Tranquilo y tímido: árboles y un juguete.'}};
export const GROUP_MIN={caballo:2,burro:2,alpaca:2,ciervo:2,lobo:2,vaca:2,oveja:2,cerdo:2,cabra:2,camello:2,cebra:3,mono:2,jirafa:2,hipopotamo:2,leon:2,elefante:2,guepardo:2,osopolar:2,bisonte:2,gacela:2,nu:2,gorila:2,carpincho:3,tapir:1,ciervopantano:2,reno:3,jaguar:1};
export const SOLO=new Set(['real','oso','tigre','panda']);
export const GIANT_SHARE=.5;
export const AREA_SOURCES={
'Pferdehaltung':'BMEL (2009), Leitlinien zur Beurteilung von Pferdehaltungen unter Tierschutzgesichtspunkten: 150 m² de corral para 2 caballos. El extra por animal se deriva de ese valor.',
'§9':'BMEL (2014), Gutachten über Mindestanforderungen an die Haltung von Säugetieren, §9 Elefantes: 2000 m² y 500 m² por animal.',
'§14.16':'BMEL (2014), Gutachten Säugetiere, §14.16 Papiones: 40 m² para hasta 5, 3 m² por animal extra.',
'§21.2':'BMEL (2014), Gutachten Säugetiere, §21.2 León y tigre: 200 m² para 1 o una pareja, 100 m² por animal extra.',
'§21.5':'BMEL (2014), Gutachten Säugetiere, §21.5 Cánidos: lobo 300 m² por pareja (+20), zorro colorado 40 m² por pareja (+15).',
'§21.6':'BMEL (2014), Gutachten Säugetiere, §21.6 Osos: 1500 m² para 2 o 3 en suelo natural (+150). Panda gigante: 200 m² por animal.',
'§22.1':'BMEL (2014), Gutachten Säugetiere, §22.1 Équidos: cebra de llanura 500 m² para hasta 4 (+80).',
'§22.3':'BMEL (2014), Gutachten Säugetiere, §22.3 Rinocerontes: 1000 m² para hasta 2 (+150).',
'§23.1':'BMEL (2014), Gutachten Säugetiere, §23.1 Jabalí: 100 m² para hasta 3 (+10).',
'§23.2':'BMEL (2014), Gutachten Säugetiere, §23.2 Hipopótamo: 200 m² de tierra para hasta 2 (+50), más 50 m² de pileta.',
'§23.3':'BMEL (2014), Gutachten Säugetiere, §23.3 Camélidos: camello 300 m² para hasta 3 (+50), alpaca 300 m² para hasta 6 (+25).',
'§23.6':'BMEL (2014), Gutachten Säugetiere, §23.6 Ciervos: medianos 200 m² para hasta 5 (+10), grandes 400 m² para hasta 5 (+20).',
'§23.7':'BMEL (2014), Gutachten Säugetiere, §23.7 Bóvidos: bovinos 400 m² para hasta 5 (+30), ovejas y cabras salvajes 250 m² para hasta 5 (+20).',
'§23.8':'BMEL (2014), Gutachten Säugetiere, §23.8 Jirafa: 1000 m² para hasta 4, 10% más por animal.'
};
export const realMinM2=(id,count=1)=>{const a=SP[id].area;return a.min+Math.max(0,count-a.group)*a.extra;};
export const minAreaM2=(id,count=1)=>Math.round(realMinM2(id,count)*(SP[id].area.half?GIANT_SHARE:1));
export const goodAreaM2=(id,count=1)=>Math.round(minAreaM2(id,count)*1.5);
export const bestAreaM2=(id,count=1)=>minAreaM2(id,count)*2;
export const needM2=(counts)=>Object.entries(counts).reduce((t,[id,n])=>t+minAreaM2(id,n),0);
