// Inhalte: Ligen, Sticker, Gegner, Ereignisse. Alle Namen sind erfunden bzw. Wortspiele.
const DATA={
ligen:['Hinterhofliga','Bolzplatzliga','Dorfliga','Kreisklasse','Kreisliga','Bezirksliga','Landesliga','Verbandsliga','Oberliga','Regionalliga','Dritte Profiliga','Zweite Profiliga','Erste Profiliga','Weltliga'],
orte:['Hinterhof','Dorfplatz','Sportanlage','Kleinstadt','Stadt','Großstadt','Weltstadt'],
sticker:[
['Kalle Kiosk','Manni Maurer','Opa Heinz','Schorsch Schubkarre','Nachbar Udo','Jupp Jogginghose','Onkel Ralle','Bierbauch-Bernd'],
['Ümit Umschalt','Bogdan Brett','Traktor-Toni','Hacki Hacke','Bäcker Björn','Dachdecker Dirk','Postbote Pit','Grätschen-Günni'],
['Timo Tunnel','Enzo Eckfahne','Malte Meckerer','Fiete Flanke','Lupfer-Luca','Kopfball-Kemal','Abseits-Achim','Doppelpack-Dennis'],
['Rico Rakete','Sven Sense','Paolo Pfosten','Juri Joker','Nils Nachspielzeit','Ali Außenrist','Viktor Volley','Fallrückzieher-Fred'],
['Niclas Fülltrug','Kevin Großkreuzung','Mario Götterspeise','Lukas Poldolski','Mats Hummeln','Miroslav Klöße','Thomas Müsli','Basti Schweinsteigbügel'],
['Joshua Kimmichmal','Jamal Musikalia','Florian Wirtshaus','Manuel Neuerdings','Leroy Sahne','Serge Gnabbery','Harry Krähn','Michael B. Oliese'],
['Kylian Mbapperlapapp','Erling Haarlang','Mo Salat','Kevin de Bräune','Jude Bellinghaus','Vini Senior','Cristiano Ronaldoni','Lionel Messing']],
gegner:[
['FC Garagentor','TuS Mülltonne','SpVgg Wäscheleine','Kellerkinder 04','SC Regenrinne','Hof Nord','FC Fahrradkeller'],
['TuS Maulwurf','Eintracht Gartenzaun','SV Güllegrube','FC Misthaufen','SpVgg Schieflage','TSV Heuballen','1. FC Dorfkrug'],
['1. FC Grätsche','VfL Pfostenbruch','SG Spielabbruch','SC Kunstrasen','TuS Wadenkrampf','FC Dritte Halbzeit','SV Nachtreten'],
['Fortuna Fußgängerzone','SV Umgehungsstraße','VfB Kreisverkehr','FC Freibad','TSG Rathaus','SpVgg Sperrmüll','Union Wochenmarkt'],
['FC Parkhaus','Sportfreunde Stau','VfR Baustelle','Alemannia Döner','1. FC Hochhaus','SC Straßenbahn','Viktoria Feierabend'],
['Werder Bremsen','Hamburger SVau','Schlacke 04','VfB Stuttgurt','1. FC Köllsch','Union Bärlin','Hertha BSCheiden'],
['FC Bauern München','Borussia Dortwund','Real Mandrill','FC Barzelona','Manchester Sitty','FC Liverpudel','Paris Saint-Schermäng']],
farben:['#d8432f','#1f6fd6','#1f8a4c','#f2b705','#6b3fb5','#22252b','#e8702a','#2aa6a0','#d94f8c','#ffffff'],
perks:[
{id:'kult',n:'Kultklub',t:'25 % mehr Herzblut',k:'heart',v:1.25},{id:'geld',n:'Geldklub',t:'20 % mehr Einnahmen',k:'inc',v:1.2},{id:'talent',n:'Talentschmiede',t:'10 % mehr Teamstärke',k:'str',v:1.1},
{id:'bau',n:'Schwager vom Bau',t:'Ausbau 10 % billiger',k:'cost',v:.9},{id:'sammler',n:'Sammlerstübchen',t:'Stickertüten 12 % billiger',k:'pack',v:.88},{id:'dauer',n:'Dauerkarten',t:'Offline-Kasse läuft 2 Stunden länger',k:'off',v:2}],
events:[
{t:'Der Metzger will Trikotsponsor werden. Mit einer Wurst mitten auf der Brust.',a:['Her mit der Wurst','money',90],b:['Nur auf den Ärmel','heart',30]},
{t:'Ein Maulwurf hat den Strafraum umgegraben.',a:['Als Talisman behalten','heart',35],b:['Hügel als Blumenerde verkaufen','money',70]},
{t:'Opa Heinz hat 40 Liter Erbsensuppe gekocht.',a:['An alle verschenken','heart',40],b:['Teller für 3 Euro','money',80]},
{t:'Der Schiri hat seine Pfeife vergessen.',a:['Vereinspfeife verkaufen','money',60],b:['Kurve pfeift mit','heart',30]},
{t:'Die Blaskapelle möchte beim nächsten Heimspiel auftreten.',a:['Volle Lautstärke','heart',45],b:['Nur mit Eintritt','money',85]},
{t:'Ein Ball ist beim Nachbarn im Teich gelandet.',a:['Reinspringen','heart',30],b:['Ball versteigern','money',65]},
{t:'Eine Influencerin will ein Video am Grill drehen.',a:['Werbung kassieren','money',100],b:['Mit allen Fans drehen','heart',35]},
{t:'Die Waschmaschine hat alle Trikots rosa gefärbt.',a:['Als Sondertrikot verkaufen','money',110],b:['Stolz tragen','heart',40]},
{t:'Der Bürgermeister will den Anstoß ausführen.',a:['Aber nur mit Spende','money',95],b:['Kinder dürfen auch','heart',45]},
{t:'Euer Maskottchen steckt im Drehkreuz fest.',a:['Selfies verkaufen','money',75],b:['Gemeinsam befreien','heart',35]}],
reisen:[
{n:'Nachbardorf',t:'Freundschaftsspiel mit Kuchen',min:5,h:25,p:0,m:120,ab:0},
{n:'Trainingslager an der Ostsee',t:'Sand in den Schuhen inklusive',min:30,h:90,p:1,m:700,ab:2},
{n:'Fanreise nach Mallorca',t:'Der Bus singt durch',min:120,h:260,p:2,m:2400,ab:4},
{n:'Welttournee',t:'Tokio, Rio, New York',min:480,h:700,p:5,m:8000,ab:8}]
};
if(typeof module!=='undefined')module.exports=DATA;
