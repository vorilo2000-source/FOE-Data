// ======================= INNOGAMES CAPTURE HISTORY =======================
function profileCaptures(dataset){return dataset.player_captures?.length?dataset.player_captures:dataset.player_capture?[{...dataset.player_capture,players:dataset.players}]:[];} // Alle beschikbare eigen meetdagen selecteren.
// ======================= PLAYER HISTORY HELPERS =======================
function profileDay(value){ // Meetdatum normaliseren.
 return typeof value==="string"&&/^\d{4}-\d{2}-\d{2}/.test(value)?value.slice(0,10):null; // Alleen bruikbare datums verwerken.
}
function profileShift(day,offset){ // Een kalenderdag verschuiven.
 return new Date(Date.parse(day+"T00:00:00Z")+offset*86400000).toISOString().slice(0,10); // UTC voorkomt tijdzoneverschillen.
}
function profileGuild(id,name){ // Gilde-identiteit normaliseren.
 const key=Number(id); // Unieke ID lezen.
 const valid=Number.isSafeInteger(key)&&key>0; // Gilde-ID valideren.
 return {key:valid?String(key):"none",name:valid?(name||("Gilde "+key)):"Zonder gilde"}; // Geen gilde afzonderlijk vastleggen.
}
// ======================= GUILD AND NAME HISTORY =======================
function buildPlayerIdentity(dataset,id){ // Werkelijke naam- en gildeobservaties verzamelen.
 const same=p=>Number(p.player_id)===Number(id)&&p.world==="nl2"; // Identiteit per wereld vastleggen.
 const player=dataset.players.find(same); // Actuele speler zoeken.
 const changes=(dataset.guild_changes||[]).filter(same).filter(c=>profileDay(c.change_date)).sort((a,b)=>a.change_date.localeCompare(b.change_date)||Number(a.change_id)-Number(b.change_id)); // Geregistreerde wissels chronologisch ordenen.
 const guilds=[]; // Gildelidmaatschappen verzamelen.
 const names=[]; // Gedateerde naamsobservaties verzamelen.
 const events=[]; // Historische en actuele observaties samenvoegen.
 function addGuild(g,day,source){ // Lidmaatschap zonder dubbele opeenvolgende segmenten bewaren.
 const last=guilds.at(-1); // Laatste segment selecteren.
 if(last&&last.key===g.key){if(g.name&&!g.name.startsWith("Gilde "))last.name=g.name;return;} // Doorlopend lidmaatschap behouden.
 guilds.push({...g,day,source}); // Nieuw of terugkerend lidmaatschap registreren.
 }
 function addName(p,day,source){ // Alleen werkelijk waargenomen namen registreren.
 if(day&&p.name)names.push({key:p.name,name:p.name,day,source}); // Gedateerde naamobservatie bewaren.
 }
 for(const p of dataset.historical_players||[]){if(same(p)){const day=profileDay(p.snapshot||dataset.snapshot);if(day)events.push({day,order:1,source:"ForgeDB",person:p});}} // Oude spelersmeting behouden.
 for(const p of dataset.scoredb_members||[]){if(same(p)){const day=profileDay(p.snapshot||dataset.scoredb_snapshot);if(day)events.push({day,order:1,source:"ScoreDB",person:p});}} // Oude ledenobservatie behouden.
 for(const c of changes)events.push({day:profileDay(c.change_date),order:0,source:"ForgeDB",change:c}); // Werkelijk geregistreerde wissels toevoegen.
 for(const capture of profileCaptures(dataset)){const person=capture.players.find(same);const day=profileDay(capture.snapshot);if(person&&day)events.push({day,order:2,source:"InnoGames",person});} // Alle eigen naam- en gildeobservaties toevoegen.
 events.sort((a,b)=>a.day.localeCompare(b.day)||a.order-b.order||(Number(a.change?.change_id||0)-Number(b.change?.change_id||0))); // Observaties chronologisch ordenen.
 for(const event of events){ // Iedere gedateerde observatie verwerken.
 if(event.change){ // Geregistreerde gildewissel verwerken.
 const c=event.change; // Wisselrecord lezen.
 addGuild(profileGuild(c.previous_guild_id,c.previous_guild_name),null,event.source); // Begin van eerder lidmaatschap is niet bekend.
 addGuild(profileGuild(c.current_guild_id,c.current_guild_name),event.day,event.source); // Eerste geregistreerde datum van nieuw lidmaatschap bewaren.
 addName({name:c.player_name},event.day,event.source); // Naam op wisseldatum bewaren.
 }else{ // Dagelijkse momentopname verwerken.
 addGuild(profileGuild(event.person.guild_id,event.person.guild_name),event.day,event.source); // Waargenomen gildelidmaatschap vastleggen.
 addName(event.person,event.day,event.source); // Waargenomen naam vastleggen.
 }
 }
 const nameRibbon=names.filter((name,index)=>index===0||name.key!==names[index-1].key); // Alleen veranderingen in waargenomen namen tonen.
 return {player,guilds,names:nameRibbon,aliases:[...new Set(names.map(n=>n.name))]}; // Historie en zoeknamen teruggeven.
}
// ======================= DAILY GROWTH =======================
function buildPlayerGrowth(dataset,id){ // Onafhankelijke dagelijkse groeicijfers berekenen.
 const same=p=>Number(p.player_id)===Number(id)&&p.world==="nl2"; // Dezelfde speler en wereld selecteren.
 const observations=new Map(); // Metingen op bron en datum bewaren.
 function put(source,day,key,value,sequence=0){ // Geldige meting toevoegen.
 if(!day||!Number.isFinite(value))return; // Onbekende waarden niet invullen.
 const id=source+"|"+day; // Bron-datumsleutel maken.
 const row=observations.get(id)||{source,day}; // Dagrecord selecteren.
 if(row[key]==null||sequence>=(row[key+"Sequence"]??0)){row[key]=value;row[key+"Sequence"]=sequence;} // Laatste meting per statistiek bewaren.
 observations.set(id,row); // Dagrecord opslaan.
 }
 for(const row of dataset.player_history||[]){if(same(row)&&["points","battles"].includes(row.metric))put("ForgeDB",profileDay(row.date),row.metric,row.value,row.sequence??0);} // Historische ForgeDB-metingen lezen.
 for(const row of dataset.scoredb_history||[]){if(same(row)){const day=profileDay(row.date);put("ScoreDB",day,"points",row.points);put("ScoreDB",day,"battles",row.battles);}} // Historische ScoreDB-metingen lezen.
 const player=dataset.players.find(same); // Actuele speler zoeken.
 for(const capture of activityCaptures(dataset)){const person=capture.players.find(p=>Number(p.player_id)===Number(id));if(person){const day=profileDay(capture.snapshot);put("InnoGames",day,"points",person.points);put("InnoGames",day,"battles",person.battles);}} // Alle eigen dagmetingen opnemen.
 const dates=[...new Set([...observations.values()].map(r=>r.day))].sort(); // Werkelijke meetdatums ordenen.
 const growth=new Map(); // Dagelijkse groeicijfers bewaren.
 const last=new Map(); // Laatste bekende waarde per bron en statistiek bewaren.
 for(const day of dates){ // Verwerk beschikbare meetdagen chronologisch.
 const record={day,points:null,battles:null}; // Ontbrekende vergelijkingen blijven onbekend.
 for(const key of ["points","battles"]){ // Vergelijk beide statistieken onafhankelijk.
 for(const source of ["InnoGames","ForgeDB","ScoreDB"]){ // Behoud bestaande bronvoorkeur zonder bronnen te mengen.
 const now=observations.get(source+"|"+day)?.[key]; // Lees alleen werkelijk ontvangen waarden.
 if(!Number.isFinite(now))continue; // Ontbrekende waarden worden niet als nul ingevuld.
 const tag=source+"|"+key;const before=last.get(tag); // Zoek de laatste beschikbare vergelijkbare datum.
 if(before&&record[key]===null){record[key]=now-before.value;record[key+"Source"]=source;record[key+"PreviousDay"]=before.day;} // Bewaar het verschil op de nieuwe meetdatum.
 last.set(tag,{day,value:now}); // Werk de referentiewaarde bij voor latere dagen.
 }
 }
 growth.set(day,record); // Bewaar het dagresultaat.
 }
 return {growth,first:dates[0]||null,last:dates.at(-1)||null}; // Bereik en daggroei teruggeven.
}

// ======================= PLAYER ALIASES =======================
function makePlayerAliasIndex(dataset){ // Zoekindex voor waargenomen namen maken.
 const index=new Map(); // Unieke namen per speler bewaren.
 function add(row,name){if(row.world!=="nl2"||!name)return; const id=Number(row.player_id); if(!index.has(id))index.set(id,new Set()); index.get(id).add(name);} // Naam aan hetzelfde speler-ID koppelen.
 for(const row of dataset.historical_players||[])add(row,row.name); // Oudere spelersnamen toevoegen.
 for(const row of dataset.scoredb_members||[])add(row,row.name); // Namen uit ledenobservaties toevoegen.
 for(const row of dataset.guild_changes||[])add(row,row.player_name); // Namen op wisseldatums toevoegen.
 for(const capture of profileCaptures(dataset))for(const row of capture.players)add(row,row.name); // Eerdere in eigen metingen waargenomen namen toevoegen.
return index; // Zoekindex beschikbaar maken.
}
// ======================= HISTORY RIBBONS =======================
function renderProfileRibbon(host,title,entries){ // Horizontaal historielint aanmaken.
 const section=panel(title); // Bestaande paneelopmaak gebruiken.
 host.append(section); // Historiepaneel plaatsen.
 if(!entries.length){section.append(el("p","muted","Geen eerdere waarnemingen beschikbaar."));return;} // Ontbrekende historie verduidelijken.
 const ribbon=el("div","profile-ribbon"); // Horizontaal verschuifbare tijdlijn maken.
 const details=el("p","muted profile-ribbon-details","Tik op een segment of beweeg erover voor details."); // Detailregel voor muis en touchscreen.
 const palette=["#395b85","#725536","#466c60","#725280","#58677a","#80584e"]; // Herkenbare vaste kleuren gebruiken.
 entries.forEach((entry,index)=>{ // Elke waargenomen periode afzonderlijk tonen.
 const item=el("div","profile-ribbon-item"); // Segmentcontainer maken.
 const label=el("span","muted",entry.day?dateFmt(entry.day):"Onbekend"); // Alleen begindatum tonen.
 const button=el("button","profile-ribbon-segment",entry.name); // Klikbaar en toetsenbordbedienbaar segment maken.
 button.type="button"; // Geen formulieractie uitvoeren.
 const hash=Array.from(entry.key).reduce((n,c)=>(n*31+c.codePointAt(0))>>>0,0); // Dezelfde identiteit dezelfde kleur geven.
 button.style.backgroundColor=palette[hash%palette.length]; // Segmentkleur toepassen.
 const next=entries[index+1]; // Volgende waargenomen periode zoeken.
 const first=entry.day?dateFmt(entry.day):"onbekend"; // Begindatum voor details opmaken.
 const interval=entry.day&&next?.day?" | Tussen waarnemingen: "+Math.round((Date.parse(next.day)-Date.parse(entry.day))/86400000)+" dagen":""; // Waargenomen interval onderscheiden van exacte verblijfsduur.
const text=entry.name+" | Eerste waarneming: "+first+" | "+(next?(next.day?"Volgende waarneming: "+dateFmt(next.day):"Volgende datum onbekend"):"Laatste bekende status")+interval+" | Bron: "+entry.source; // Alleen vastgestelde informatie opnemen.
 button.title=text;button.setAttribute("aria-label",text); // Native hover en toegankelijk label instellen.
 const show=()=>{details.textContent=text;}; // Details zichtbaar maken.
 button.addEventListener("mouseenter",show);button.addEventListener("focus",show);button.addEventListener("click",show); // Muis, toetsenbord en tik ondersteunen.
 item.append(label,button);ribbon.append(item); // Datum en segment toevoegen.
 });
 section.append(ribbon,details); // Lint en detailregel tonen.
 requestAnimationFrame(()=>{ribbon.scrollLeft=ribbon.scrollWidth;}); // Bij meest recente waarneming openen.
}
// ======================= RESPONSIVE LINE CHART =======================
function createProfileChart(host,title,key){ // Zelfstandige groeigrafiek maken.
 const section=panel(title); // Grafiekpaneel maken.
 const canvas=el("canvas","profile-chart"); // Canvas zonder externe bibliotheek gebruiken.
 canvas.setAttribute("role","img");canvas.setAttribute("aria-label",title); // Grafiek toegankelijk benoemen.
 const detail=el("p","muted profile-chart-detail","Beweeg over de grafiek of tik op een datum."); // Dagdetails weergeven.
 section.append(canvas,detail);host.append(section); // Grafiek plaatsen.
 let rows=[];let selected=-1;let plot=null; // Grafiekstatus bewaren.
 function draw(){ // Lijngrafiek tekenen op de beschikbare schermbreedte.
 const width=Math.max(280,canvas.clientWidth||280);const height=235;const dpr=Math.min(window.devicePixelRatio||1,2); // Responsieve resolutie bepalen.
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr); // Scherp tekenoppervlak instellen.
 const ctx=canvas.getContext("2d");if(!ctx)return;ctx.setTransform(dpr,0,0,dpr,0,0); // Schaal en tekencontext instellen.
 const style=getComputedStyle(canvas);const muted=style.getPropertyValue("--muted").trim()||"#b4bfcc"; // Websitekleuren overnemen.
 const color=key==="points"?"#e89148":"#64b5d8"; // Punten en gevechten herkenbaar onderscheiden.
 const values=rows.map(r=>r[key]).filter(Number.isFinite); // Alleen bekende groeicijfers gebruiken.
 ctx.font="11px system-ui";ctx.fillStyle=muted; // Leesbare aslabels instellen.
 if(!values.length){plot=null;ctx.textAlign="center";ctx.fillText("Geen vergelijkbare dagmetingen in deze periode.",width/2,height/2);return;} // Geen fictieve lijn tekenen.
 const left=64,right=width-16,top=14,bottom=height-34; // Plotruimte vrijhouden.
 let min=Math.min(0,...values),max=Math.max(0,...values);if(min===max)max=min+1; // Nulniveau en negatieve groei opnemen.
 const x=i=>rows.length===1?(left+right)/2:left+i*(right-left)/(rows.length-1); // Datums gelijkmatig schalen.
 const y=v=>bottom-(v-min)*(bottom-top)/(max-min); // Groeicijfers verticaal schalen.
 plot={left,right}; // Pointerselectie voorbereiden.
 const short=new Intl.NumberFormat("nl-NL",{notation:"compact",maximumFractionDigits:1}); // Compacte labels maken.
 ctx.strokeStyle="#65718055";ctx.lineWidth=1;ctx.textAlign="right"; // Rasterstijl instellen.
 for(let i=0;i<=4;i++){const value=min+(max-min)*i/4;const yy=y(value);ctx.beginPath();ctx.moveTo(left,yy);ctx.lineTo(right,yy);ctx.stroke();ctx.fillText(short.format(value),left-7,yy+4);} // Horizontale rasterlijnen tekenen.
 ctx.textAlign="center"; // Datumlabels centreren.
 const ticks=[...new Set(Array.from({length:Math.min(rows.length,width<440?3:5)},(_,i)=>Math.round(i*(rows.length-1)/Math.max(1,Math.min(rows.length,width<440?3:5)-1))))]; // Beperkt aantal leesbare datums kiezen.
 for(const i of ticks)ctx.fillText(dateFmt(rows[i].day),x(i),bottom+18); // Datumas tekenen.
 ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2;ctx.beginPath(); // Lijnstijl instellen.
 let previous=null; // Vorig bekend punt onthouden.
 rows.forEach((row,i)=>{const value=row[key];if(!Number.isFinite(value)){previous=null;return;}if(previous&&previous.source===row[key+"Source"]){ctx.lineTo(x(i),y(value));}else ctx.moveTo(x(i),y(value));previous={source:row[key+"Source"]};}); // Onderbreken bij ontbrekende waarden of bronwissel.
 ctx.stroke(); // Lijn tekenen.
 rows.forEach((row,i)=>{if(Number.isFinite(row[key])){ctx.beginPath();ctx.arc(x(i),y(row[key]),rows.length>90?1.5:2.5,0,Math.PI*2);ctx.fill();}}); // Werkelijke meetpunten tonen.
 if(selected>=0&&rows[selected]){ctx.strokeStyle=muted;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x(selected),top);ctx.lineTo(x(selected),bottom);ctx.stroke();} // Geselecteerde datum markeren.
 }
 function select(event){ // Hover of tik naar datum vertalen.
 if(!plot||!rows.length)return; // Lege grafiek overslaan.
 const rect=canvas.getBoundingClientRect();const relative=event.clientX-rect.left; // Pointerpositie bepalen.
 selected=Math.max(0,Math.min(rows.length-1,Math.round((relative-plot.left)/(plot.right-plot.left)*(rows.length-1)))); // Dichtstbijzijnde datum vinden.
 const row=rows[selected];detail.textContent=dateFmt(row.day)+": "+(Number.isFinite(row[key])?fmt(row[key])+" | Bron: "+row[key+"Source"]:"Geen vergelijkbare meting");draw(); // Exacte waarde of ontbrekende meting tonen.
 }
 canvas.addEventListener("pointermove",select);canvas.addEventListener("pointerdown",select); // Hover en tik ondersteunen.
 const observer=typeof ResizeObserver==="function"?new ResizeObserver(draw):null;observer?.observe(canvas); // Schermbreedte automatisch volgen.
 return {update(next){rows=next;selected=-1;detail.textContent=rows.some(r=>Number.isFinite(r[key]))?"Beweeg over de grafiek of tik op een datum.":"Geen vergelijkbare dagmetingen in deze periode.";draw();},dispose(){observer?.disconnect();}}; // Periodewijziging en opruimen ondersteunen.
}
// ======================= PLAYER PROFILE =======================
let activeProfileCleanup=null; // Actieve grafiekwaarnemers bewaren.
function disposePlayerProfile(){activeProfileCleanup?.();activeProfileCleanup=null;} // Grafieken bij navigatie opruimen.
function openPlayerProfile(row,trigger){ // Spelersprofiel openen vanuit een tabel.
 disposePlayerProfile(); // Eerder profiel opruimen.
 const id=Number(row.player_id);const identity=buildPlayerIdentity(data,id); // Historie per speler laden.
 const current=data.player_capture?identity.player:null; // Alleen actuele InnoGames-waarden als actueel tonen.
 const name=current?.name||identity.names.at(-1)?.name||row.player_name||row.name||("Speler "+id); // Beste beschikbare naam bepalen.
 const title=document.getElementById("view-title"),description=document.getElementById("view-description"),snapshot=document.getElementById("snapshot"); // Bestaande koptekst selecteren.
 const previousTitle=title.textContent,previousDescription=description.textContent,previousStatus=status.textContent,previousSnapshot=snapshot.textContent; // Vorige weergavestatus bewaren.
 const previous=[...content.children].map(node=>({node,hidden:node.hidden})); // Overzicht en verborgen onderdelen onthouden.
 previous.forEach(item=>{item.node.hidden=true;}); // Vorige weergave tijdelijk verbergen.
 const profile=el("div","player-profile");content.append(profile); // Profielcontainer plaatsen.
 title.textContent=name;description.textContent="Spelersprofiel - Brisgard"; // Spelersnaam bovenaan tonen.
status.textContent=current?"":"Geen actuele spelersmeting beschikbaar; alleen bekende historische gegevens."; // Alleen ontbrekende actuele gegevens melden.
snapshot.textContent=current?formatCaptureLabel(data.player_capture):"Actuele meting onbekend"; // Meetinformatie bij het profiel tonen.
 const activityClassifier=makeGuildActivityClassifier(data,new Set([String(id)])); // Dezelfde dagvergelijking gebruiken.
 const activityDay=latestActivityDay(data); // Laatste volledige meetdatum bepalen.
 const activityState=current&&activityDay?guildMemberActivity(activityClassifier,id,activityDay):{color:"unknown",label:"Onvoldoende actuele vergelijkbare gegevens"}; // Bestaande kleurstatus toepassen.
 const activityDot=el("button","guild-state-dot guild-state--"+activityState.color); // Bestaande ronde indicator hergebruiken.
 activityDot.type="button"; // Geen formulieractie uitvoeren.
 const activityLabel=activityState.label+(activityDay?" (peildatum "+dateFmt(activityDay)+")":""); // Toelichting maken.
 activityDot.title=activityLabel;activityDot.setAttribute("aria-label",activityLabel); // Details toegankelijk maken.
 activityDot.addEventListener("click",()=>{status.textContent=activityLabel;}); // Statusdetails na aantikken tonen.
 title.replaceChildren(activityDot,document.createTextNode(" "+name)); // Indicator voor de spelersnaam plaatsen.

 const back=el("button","profile-back","Terug naar overzicht");back.type="button";profile.append(back); // Terugknop plaatsen.
 const stats=el("div","metrics guild-metrics"); // Responsieve statistiekkaarten maken.
 stats.append(metric("Wereldrang",current?.rank),metric("Punten",current?.points),metric("Gewonnen gevechten",current?.battles)); // Alleen werkelijke actuele waarden tonen.
 const guild=el("div","metric");guild.append(el("span","metric-label","Huidig gilde"),el("strong","metric-value",current?profileGuild(current.guild_id,current.guild_name).name:"Onbekend"));stats.append(guild);profile.append(stats); // Huidig gilde tonen.
 renderGuildActivity({player_id:id,name},profile,activityClassifier); // Individuele kalender met een spelersrij.
 renderProfileRibbon(profile,"Gildehistorie",identity.guilds);renderProfileRibbon(profile,"Naamhistorie",identity.names); // Beide historielinten maken.
 const series=buildPlayerGrowth(data,id); // Dagelijkse groeicijfers laden.
 const controls=panel("Dagelijkse ontwikkeling");const select=el("select");select.setAttribute("aria-label","Periode"); // Gezamenlijke periodekeuze maken.
 for(const [value,label] of [["7","7 dagen"],["30","30 dagen"],["90","90 dagen"],["365","365 dagen"],["all","Volledige historie"]]){const option=el("option","",label);option.value=value;select.append(option);} // Beschikbare perioden toevoegen.
 select.value="30";controls.append(select,el("p","muted","Groei wordt vergeleken met de laatste beschikbare meetdatum uit dezelfde bron."));profile.append(controls); // Periodebediening plaatsen.
 const points=createProfileChart(profile,"Puntengroei per dag","points");const battles=createProfileChart(profile,"Gevechtsgroei per dag","battles"); // Twee afzonderlijke lijngrafieken maken.
 function update(){ // Beide grafieken gelijktijdig vernieuwen.
 const end=[latestActivityDay(data),series.last].filter(Boolean).sort().at(-1);if(!end){points.update([]);battles.update([]);return;} // Einddatum bepalen.
 const start=select.value==="all"?(series.first||end):profileShift(end,1-Number(select.value)); // Gekozen periode berekenen.
 const rows=[];for(let day=start;day<=end;day=profileShift(day,1))rows.push(series.growth.get(day)||{day,points:null,battles:null}); // Ontbrekende kalenderdagen behouden.
 points.update(rows);battles.update(rows); // Beide grafieken dezelfde periode geven.
 }
 select.addEventListener("change",update);update(); // Periode instellen en eerste grafieken tekenen.
 activeProfileCleanup=()=>{points.dispose();battles.dispose();}; // Resize-waarnemers registreren.
 back.addEventListener("click",()=>{disposePlayerProfile();profile.remove();previous.forEach(item=>{item.node.hidden=item.hidden;});title.textContent=previousTitle;description.textContent=previousDescription;status.textContent=previousStatus;snapshot.textContent=previousSnapshot;trigger?.focus();}); // Eerdere zoek- en gildeweergave herstellen.
 back.focus(); // Toetsenbordfocus naar het profiel verplaatsen.
}
