// ======================= APPLICATION STATE =======================
let data = null; // Geladen websitegegevens.
const content = document.getElementById("content"); // Dynamische inhoud.
const status = document.getElementById("status"); // Statusmeldingen.
const fmt = value => value == null ? "-" : Number(value).toLocaleString("nl-NL"); // Nederlandse getalnotatie.
const dateFmt = value => value ? new Date(value).toLocaleDateString("nl-NL", {timeZone:"UTC"}) : "-"; // Datumweergave.

// ======================= DOM HELPERS =======================
function el(tag, className = "", text = "") { // Veilig HTML-element maken.
const node = document.createElement(tag); // Element aanmaken.
node.className = className; // CSS-klasse instellen.
node.textContent = text; // Tekst veilig invoegen.
return node; // Element retourneren.
}
function metric(label, value) { // Statistiekkaart maken.
const card = el("div", "metric"); // Kaartcontainer.
card.append(el("span","metric-label",label),el("strong","metric-value",fmt(value))); // Label en waarde.
return card; // Kaart retourneren.
}
function panel(title) { // Inhoudspaneel maken.
const node = el("section","panel"); // Paneelcontainer.
node.append(el("h3","",title)); // Paneeltitel.
return node; // Paneel retourneren.
}

// ======================= DATA TABLE COMPONENT =======================
function renderTable(records, columns, searchFields, heading = "", host = content, searchPlaceholder = "Zoeken...", filterOptions = null) { // Herbruikbare datatabel.
const box = panel(heading || "Overzicht"); // Tabelpaneel.
const toolbar = el("div","toolbar"); // Zoekbalk.
const search = el("input"); // Zoekveld.
search.type = "search"; // Zoekinvoer.
search.placeholder = searchPlaceholder; // Zoekinstructie.
search.setAttribute("aria-label",searchPlaceholder); // Toegankelijk label.
const size = el("select"); // Aantal rijen selecteren.
size.setAttribute("aria-label","Records per pagina"); // Toegankelijk label.
[10,25,50,100].forEach(n => { const option = el("option","",n+" per pagina"); option.value=n; size.append(option); }); // Paginaopties.
size.value = "25"; // Standaard paginagrootte.
const filterSelect=filterOptions?el("select"):null; // Optioneel filter voor de spelersranglijst.
if(filterSelect){filterSelect.setAttribute("aria-label","Spelersselectie");for(const [value,label] of filterOptions.choices){const option=el("option","",label);option.value=value;filterSelect.append(option);}filterSelect.value=filterOptions.initial;toolbar.append(search,filterSelect,size);}else toolbar.append(search,size); // Behoud de gewone zoekbalk in andere tabellen.
const wrap = el("div","table-wrap"); // Scrollcontainer.
const table = el("table"); // Tabel.
const thead = el("thead"); // Tabelkop.
const tbody = el("tbody"); // Tabelinhoud.
const head = el("tr"); // Kolomkoppen.
const pager = el("div","pager"); // Paginering.
const prev = el("button","","Vorige"); // Vorige pagina.
const next = el("button","","Volgende"); // Volgende pagina.
const count = el("span","muted"); // Recordaantal.
let page=0, sortKey=null, descending=false; // Tabelstatus.
function draw() { // Tabel opnieuw tekenen.
const query = search.value.toLocaleLowerCase("nl-NL").trim(); // Zoektekst normaliseren.
let results = records.filter(row => searchFields.some(key => String(row[key] ?? "").toLocaleLowerCase("nl-NL").includes(query))); // Records filteren.
if(filterSelect)results=results.filter(row=>filterOptions.matches(row,filterSelect.value)); // Filter de volledige resultaatlijst voor sortering en paginering.
if(sortKey) results.sort((a,b) => {const x=a[sortKey], y=b[sortKey]; if(x==null)return y==null?0:1; if(y==null)return -1; const c=typeof x==="number"&&typeof y==="number"?x-y:String(x).localeCompare(String(y),"nl",{numeric:true}); return descending?-c:c;}); // Sortering uitvoeren.
const limit=Number(size.value); // Gekozen paginagrootte.
const pages=Math.max(1,Math.ceil(results.length/limit)); // Aantal pagina's.
page=Math.min(page,pages-1); // Geldige pagina bewaken.
tbody.replaceChildren(); // Oude rijen verwijderen.
results.slice(page*limit,(page+1)*limit).forEach(row => { // Zichtbare rijen verwerken.
const tr=el("tr"); // Nieuwe tabelrij.
columns.forEach(col => {const value=row[col.key];const td=el("td",[col.numeric?"num":"",col.className||""].join(" ").trim(),col.format?col.format(value):String(value??"-"));if(col.render){td.replaceChildren(col.render(row));}else if(col.action){const link=el("button","guild-link",String(value??"-"));link.type="button";link.addEventListener("click",()=>col.action(row,link));td.replaceChildren(link);}tr.append(td);}); // Klikbare waarden of gewone cellen tonen.
tbody.append(tr); // Rij toevoegen.
}); // Einde zichtbare rijen.
if(!results.length){const tr=el("tr");const td=el("td","","Geen gegevens gevonden");td.colSpan=columns.length;tr.append(td);tbody.append(tr);} // Lege resultaten tonen.
count.textContent=results.length+" records | Pagina "+(page+1)+" van "+pages; // Paginastatus.
prev.disabled=page===0; // Eerste pagina controleren.
next.disabled=page>=pages-1; // Laatste pagina controleren.
}
columns.forEach(col=>{const th=el("th",[col.numeric?"num":"",col.className||""].join(" ").trim(),col.label);if(col.noSort){th.setAttribute("aria-label",col.accessibleLabel||col.label);head.append(th);return;}th.tabIndex=0;th.style.cursor="pointer";const sort=()=>{descending=sortKey===col.key?!descending:!!col.numeric;sortKey=col.key;page=0;draw();};th.addEventListener("click",sort);th.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();sort();}});head.append(th);}); // Sorteerbare kolomkoppen.
search.addEventListener("input",()=>{page=0;draw();}); // Live zoeken.
if(filterSelect)filterSelect.addEventListener("change",()=>{page=0;filterOptions.onChange?.(filterSelect.value);draw();}); // Behoud zoektekst en sortering bij filterwijziging.
size.addEventListener("change",()=>{page=0;draw();}); // Paginagrootte veranderen.
prev.addEventListener("click",()=>{page--;draw();}); // Vorige pagina.
next.addEventListener("click",()=>{page++;draw();}); // Volgende pagina.
thead.append(head); // Tabelkop toevoegen.
table.append(thead,tbody); // Tabel samenstellen.
wrap.append(table); // Scrollcontainer vullen.
pager.append(prev,count,next); // Paginering samenstellen.
box.append(toolbar,wrap,pager); // Paneel samenstellen.
host.append(box); // Paneel in de gekozen container tonen.
draw(); // Eerste weergave.
return filterSelect?{setFilter(value){filterSelect.value=value;page=0;filterOptions.onChange?.(value);draw();}}:null; // Laat externe dashboardknoppen dezelfde tabelselectie wijzigen.
}

// ======================= COLUMN DEFINITIONS =======================
const textCol=(key,label)=>({key,label}); // Tekstkolom.
const numCol=(key,label)=>({key,label,numeric:true,format:fmt}); // Numerieke kolom.
const playerCols=[numCol("rank","Positie"),playerActivityColumn(),{...textCol("name","Speler"),action:openPlayerProfile},textCol("guild_name","Gilde"),numCol("points","Punten"),numCol("battles","Gevechten")]; // Toon uitsluitend de afgesproken ranglijstkolommen en activiteitsindicator.

// ======================= DASHBOARD =======================
// ======================= WORLD ACTIVITY SUMMARY =======================
// ======================= SHARED PLAYER ACTIVITY =======================
const playerActivityCache=new WeakMap(); // Bewaar een gedeelde classificatie per geladen dataset.
function getPlayerActivityContext(dataset){ // Hergebruik de dagvergelijking en statusresultaten.
 const day=latestActivityDay(dataset); // Gebruik de laatste activiteitmeetdag.
 let entry=playerActivityCache.get(dataset); // Zoek de bestaande berekeningscontext.
 if(!entry||entry.day!==day){entry={day,classify:makeGuildActivityClassifier(dataset),states:new Map()};playerActivityCache.set(dataset,entry);} // Maak alleen bij nieuwe gegevens een nieuwe context.
 return entry; // Geef de gedeelde context terug.
} // Einde contextfunctie.
function getPlayerActivity(dataset,id){ // Bepaal dezelfde spelersstatus voor alle weergaven.
 const context=getPlayerActivityContext(dataset),key=String(id); // Gebruik de unieke speler-ID.
 if(!context.states.has(key)){const state=context.day?guildMemberActivity(context.classify,id,context.day):{color:"unknown",label:"Onvoldoende actuele vergelijkbare gegevens"};context.states.set(key,{...state,day:context.day});} // Bereken iedere status slechts eenmaal.
 return context.states.get(key); // Geef de gedeelde kleur en toelichting terug.
} // Einde statusfunctie.
function makePlayerActivityDot(dataset,id,name,onInfo=null){ // Maak overal dezelfde aanklikbare statusstip.
 const state=getPlayerActivity(dataset,id); // Gebruik de gedeelde kleurstatus.
 const dot=el("button","guild-state-dot guild-state--"+state.color); // Hergebruik de bestaande kleuren.
 dot.type="button"; // Voorkom ongewenste formulieracties.
 const label=name+": "+state.label+(state.day?" (peildatum "+dateFmt(state.day)+")":""); // Toon de status en peildatum.
 dot.title=label;dot.setAttribute("aria-label",label); // Maak de betekenis ook toegankelijk.
 dot.addEventListener("click",()=>{if(onInfo)onInfo(label);else status.textContent=label;}); // Toon details bij selectie.
 return dot; // Retourneer de compacte indicator.
} // Einde indicatorfunctie.
function playerActivityColumn(info=null){ // Maak de indicatorkolom direct voor de spelersnaam.
 return {key:"activity_status",label:"",accessibleLabel:"Activiteitsindicatie",className:"guild-state-col",noSort:true,render:row=>makePlayerActivityDot(data,row.player_id,row.name,info?label=>{info.textContent=label;info.hidden=false;}:null)}; // Hergebruik dezelfde indicator in iedere ranglijst.
} // Einde kolomfunctie.

// ======================= WORLD ACTIVITY SUMMARY =======================
function summarizeWorldActivity(dataset){ // Tel de bestaande kleurstatussen van alle gerangschikte spelers.
 const players=dataset.player_capture?.players; // Gebruik de laatste volledige ranglijst als populatie.
 const day=latestActivityDay(dataset); // Gebruik ook gedeeltelijke activiteitmetingen.
 if(!Array.isArray(players)||!day)return null; // Verzin geen wereldtotalen bij ontbrekende gegevens.
 const ids=new Set(players.map(p=>String(p.player_id))); // Tel elke speler eenmaal.
 const counts={total:ids.size,green:0,yellow:0,red:0,unknown:0,day}; // Bewaar de drie kleuren en ontbrekende dekking.
 for(const id of ids){const state=getPlayerActivity(dataset,id);counts[state.color]++;} // Tel exact dezelfde status als bij de spelersnaam.
 return counts; // Geef wereldtotalen en peildatum terug.
} // Einde wereldstatistieken.

// ======================= DASHBOARD =======================
// ======================= PLAYER FILTERS =======================
const playerFilterChoices=[["all","Alle spelers"],["top10","Top 10"],["green","Actief"],["yellow","Sporadisch actief"],["red","Niet-actief"],["unknown","Onvoldoende gegevens"]]; // Toegestane spelersselecties.
function normalizePlayerFilter(value){return playerFilterChoices.some(([key])=>key===value)?value:"all";} // Onbekende selecties vallen terug op alle spelers.
function playerFilterHash(value){return "#players"+(value==="all"?"":"?filter="+encodeURIComponent(value));} // Maak een directe link naar de selectie.
function renderPlayers(selection="all",host=content,onChange=choice=>history.replaceState(history.state,"",playerFilterHash(choice))){ // Gebruik een gedeelde spelerslijst met een optioneel filter.
 const initial=normalizePlayerFilter(selection); // Valideer de geselecteerde categorie.
 const ranked=data.player_capture?data.players.filter(p=>Number.isInteger(p.rank)&&p.rank>0).slice().sort((a,b)=>a.rank-b.rank):[]; // Gebruik uitsluitend de volledige ranglijst voor de Top 10.
 const topIds=new Set(ranked.slice(0,10).map(p=>String(p.player_id))); // Leg de tien hoogste wereldposities vast.
 const options={choices:playerFilterChoices,initial,matches:(row,choice)=>choice==="all"||(choice==="top10"?topIds.has(String(row.player_id)):getPlayerActivity(data,row.player_id).color===choice),onChange}; // Combineer selectie, gedeelde activiteit en URL.
 return renderTable(data.players,playerCols,["name","guild_name","aliases"],"Spelers",host,"Zoek speler...",options); // Behoud de bestaande tabel en profielkoppelingen.
} // Einde spelersweergave.

// ======================= DASHBOARD CARD NAVIGATION =======================
function dashboardPlayerCard(label,value,selection,color,onSelect){ // Maak een toegankelijke aanklikbare statistiekkaart.
 const card=el("button","metric dashboard-player-card");card.type="button"; // Gebruik een echte knop met toetsenbordbediening.
 card.append(el("span","metric-label",label),el("strong","metric-value",typeof value==="string"?value:fmt(value))); // Behoud de bestaande kaartopmaak en getalnotatie.
 // ======================= DASHBOARD CARD EXPLANATIONS =======================
 const explanations={ // Korte toelichting per bestaande dashboardkaart.
 all:"Alle spelers in de actuele wereldranglijst.", // Totale spelers.
 top10:"De tien hoogst gerangschikte spelers.", // Beste spelers.
 green:"Twee opeenvolgende meetdagen met gemeten activiteit.", // Actieve spelers.
 yellow:"2-7 meetdagen zonder gemeten activiteit, of na inactiviteit nog geen twee opeenvolgende actieve meetdagen.", // Sporadisch actieve spelers.
 red:"8 of meer opeenvolgende meetdagen zonder gemeten activiteit.", // Niet-actieve spelers.
 unknown:"Onvoldoende opeenvolgende vergelijkbare meetgegevens." // Onvoldoende gegevens.
 }; // Einde toelichtingen.
 if(explanations[selection]){ // Voeg alleen bij bekende dashboardkaarten een toelichting toe.
 const explanation=el("small","muted",explanations[selection]); // Maak de beschrijving.
 explanation.style.cssText="display:block;font-size:11px;line-height:1.4;font-weight:400;margin-top:4px;"; // Behoud dezelfde tekststijl.
 card.append(explanation); // Plaats de tekst direct onder het getal.
 } // Einde toelichting.
 if(color)card.classList.add("activity-metric--"+color); // Hergebruik de drie activiteitskleuren.
 card.setAttribute("aria-pressed","false"); // Geef de actieve selectie toegankelijk aan.
 card.addEventListener("click",()=>onSelect(selection)); // Wissel de tabelselectie zonder paginanavigatie.
 return card; // Geef de kaart terug.
} // Einde kaartfunctie.
function renderDashboard(){ // Toon de zes aanklikbare wereldstatistieken.
 const stats=summarizeWorldActivity(data); // Gebruik de bestaande gedeelde statusberekening.
 const grid=el("div","metrics dashboard-player-metrics"); // Behoud de twee kolommen.
 const results=el("div","dashboard-player-results"); // Reserveer ruimte onder de kaarten voor precies een spelerslijst.
 const cards=new Map();let playerTable=null; // Bewaar de selectie en tabel binnen dit dashboard.
 function markSelection(choice){for(const [key,card] of cards){card.classList.toggle("dashboard-player-card--active",key===choice);card.setAttribute("aria-pressed",String(key===choice));}} // Synchroniseer de kaartmarkering met het tabelfilter.
 function selectPlayers(choice){if(playerTable){playerTable.setFilter(choice);}else{playerTable=renderPlayers(choice,results,markSelection);markSelection(choice);}} // Bouw de tabel eenmaal en behoud zoeken en sorteren bij volgende selecties.
 function addCard(label,value,selection,color=null){const card=dashboardPlayerCard(label,value,selection,color,selectPlayers);cards.set(selection,card);grid.append(card);} // Koppel iedere kaart aan dezelfde tabel.
 addCard("Totale spelers",stats?.total??null,"all");addCard("Beste spelers","Top 10","top10"); // Plaats de Top 10 direct naast het totaal.
 for(const [color,label] of [["green","Actieve spelers"],["yellow","Sporadisch actieve spelers"],["red","Niet-actieve spelers"],["unknown","Onvoldoende gegevens"]])addCard(label,stats?.[color]??null,color,color); // Behoud de vier activiteitselecties.
 content.append(grid); // Laat alle kaarten permanent boven de lijst staan.
 const note=stats?"Geel: sporadisch actief of tijdelijk geen gemeten activiteit. Peildatum activiteit: "+dateFmt(stats.day)+".":"Onvoldoende volledige meetgegevens voor wereldstatistieken."; // Behoud de betekenis en peildatum.
 content.append(el("p","muted",note),results); // Plaats de gedeelde spelerslijst direct onder de kaarten.
 selectPlayers("top10"); // Toon en markeer standaard de tien hoogst gerangschikte spelers.
} // Einde dashboard.

// ======================= NAVIGATION =======================
const descriptions={dashboard:"Wereldstatistieken",players:"Geimporteerde spelersranglijst",guilds:"Gilden en leden op basis van de spelersranglijst",members:"Leden per geselecteerd gilde",activity:"Historische punten- en gevechtsontwikkeling"}; // Paginabeschrijvingen.
// ======================= CAPTURE INFORMATION =======================
function formatCaptureLabel(capture){ const day=latestActivityDay(data);return "Laatste meting: "+dateFmt(capture.snapshot)+(day&&day!==capture.snapshot?" | Activiteit: "+dateFmt(day):""); } // Alleen de openbare meetdatum tonen.

function navigate(view) { // Geselecteerde pagina openen.
const [route,query=""]=view.split("?");view=route;const playerFilter=normalizePlayerFilter(new URLSearchParams(query).get("filter")); // Lees alleen de toegestane spelersselectie uit de URL.
disposePlayerProfile(); // Grafiekwaarnemers bij paginawisseling opruimen.
if(view==="members")view="guilds"; // Oude ledenlink blijft werken.
if(view==="changes")view="players"; // Oude gildewissellink verwijst naar de spelerslijst.
if(!data)return; // Wachten op gegevens.
const button=document.querySelector('[data-view="'+view+'"]'); // Navigatieknop zoeken.
if(!button)return; // Ongeldige pagina negeren.
document.querySelectorAll(".nav-button").forEach(b=>b.classList.toggle("active",b===button)); // Actieve pagina markeren.
document.getElementById("view-title").textContent=button.textContent; // Paginatitel bijwerken.
document.getElementById("view-description").textContent=descriptions[view]; // Omschrijving bijwerken.
content.replaceChildren(); // Oude inhoud verwijderen.
const currentPlayers=Boolean(data.player_capture)&&["dashboard","players","guilds","activity"].includes(view); // Bron per pagina onderscheiden.
  const snapshot=currentPlayers?data.player_capture.snapshot:(["guilds","members","activity"].includes(view)?data.scoredb_snapshot||data.snapshot:data.snapshot); // Juiste meetdatum kiezen.
document.getElementById("snapshot").textContent=data.player_capture?formatCaptureLabel(data.player_capture):"Peildatum "+dateFmt(snapshot); // Laatste volledige spelersmeting tonen.
  status.textContent=data.activity_load_error?"Activiteitsgegevens laden mislukt: "+data.activity_load_error:(data.player_capture?"":"Geen actuele spelersmeting beschikbaar."); // Bronnen en beperkingen zichtbaar maken.
if(view==="dashboard")renderDashboard(); // Dashboard.
if(view==="players")renderPlayers(playerFilter); // Open de spelerslijst met de gekozen selectie.
if(view==="guilds")renderGuildOverview(); // Gecombineerd gildenoverzicht.
// Gildeleden zijn onderdeel van het gildenoverzicht.
if(view==="activity")renderGuildActivity(); // Activiteitskalender.
}
document.querySelectorAll(".nav-button").forEach(b=>b.addEventListener("click",()=>{location.hash=b.dataset.view;})); // Navigatie via URL-fragment.
window.addEventListener("hashchange",()=>navigate(location.hash.slice(1)||"dashboard")); // Navigatiewijzigingen verwerken.

// ======================= DATA LOADER =======================
function fetchJson(path){ // JSON-bestanden met HTTP-controle ophalen.
  return fetch(path).then(response=>{if(!response.ok)throw new Error("HTTP "+response.status);return response.json();}); // Alleen geldige antwoorden verwerken.
}
function validatePlayerCapture(capture){ // Eigen spelersdataset controleren.
  if(capture.source!=="InnoGames"||capture.world!=="nl2"||capture.partial_dataset!==false||!Array.isArray(capture.players)||capture.players.length===0||capture.players.length!==capture.statistics?.players_count||capture.players.some((p,i)=>p.rank!==i+1))throw new Error("Ongeldige spelersmeting"); // Onvolledige of verkeerde datasets weigeren.
  return capture; // Gevalideerde dataset teruggeven.
}
// ======================= DAILY CAPTURE INDEX =======================
async function loadPlayerCaptures(){ // Gevalideerde historische meetdagen laden.
try{const index=await fetchJson("./data/player-captures.json"); // Beschikbare meetdagen ophalen.
if(index.world!=="nl2"||index.version!==1||!Array.isArray(index.captures)||!index.captures.length)throw new Error("Ongeldige meetdagenindex"); // Index controleren.
if(new Set(index.captures.map(e=>e.day)).size!==index.captures.length)throw new Error("Dubbele meetdag"); // Unieke datums vereisen.
const captures=await Promise.all(index.captures.map(async e=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(e.day)||!(e.file==="players-"+e.day+".json"||(e.day==="2026-12-18"&&e.file==="players-baseline.json")))throw new Error("Ongeldig meetbestand");const c=validatePlayerCapture(await fetchJson("./data/"+e.file));if(c.snapshot!==e.day||new Set(c.players.map(p=>p.player_id)).size!==c.players.length)throw new Error("Ongeldige meetdekking");return c;})); // Iedere meting afzonderlijk controleren.
return captures.sort((a,b)=>a.snapshot.localeCompare(b.snapshot)); // Chronologisch bewaren.
}catch(error){console.warn("Meetdagenindex niet beschikbaar:",error.message);const fallback=await fetchJson("./data/players-baseline.json").then(validatePlayerCapture).catch(()=>null);return fallback?[fallback]:[];} // Nulmeting behouden bij laadfout.
}
// ======================= DAILY ACTIVITY OBSERVATIONS =======================
async function loadPlayerActivityCaptures(){ // Volledige en gedeeltelijke dagwaarnemingen ophalen.
const response=await fetch("./data/players-activity-index.json",{cache:"no-cache"}); // Controleer de recentste activiteitindex.
if(response.status===404)return null; // Oudere publicaties zonder activiteitindex blijven ondersteund.
if(!response.ok)throw Error("Activiteitindex niet beschikbaar"); // Verberg geen andere laadfouten.
const index=await response.json(); // Lees de beschikbare meetdagen.
if(index.world!=="nl2"||index.version!==1||!Array.isArray(index.captures)||!index.captures.length||new Set(index.captures.map(e=>e.day)).size!==index.captures.length)throw Error("Ongeldige activiteitindex"); // Controleer wereld en unieke datums.
const captures=await Promise.all(index.captures.map(async e=>{ // Laad de afzonderlijke dagelijkse waarnemingen.
if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(e.day)||e.file!=="players-activity-"+e.day+".json")throw Error("Ongeldig activiteitbestand"); // Gebruik uitsluitend verwachte bestanden.
const r=await fetch("./data/"+e.file,{cache:"no-cache"});if(!r.ok)throw Error("Activiteitbestand niet beschikbaar");const c=await r.json(); // Laad de recentste daggegevens.
if(c.version!==1||c.world!=="nl2"||c.source!=="InnoGames"||c.snapshot!==e.day||!Array.isArray(c.players)||!c.players.length||new Set(c.players.map(p=>p.player_id)).size!==c.players.length||c.players.some(p=>!Number.isSafeInteger(p.player_id)||p.player_id<=0||!Number.isSafeInteger(p.points)||p.points<0||(p.battles!==null&&(!Number.isSafeInteger(p.battles)||p.battles<0))))throw Error("Ongeldige activiteitwaarneming"); // Valideer iedere speler en bekende meetwaarde.
return c; // Bewaar de gevalideerde dag.
})); // Alle dagbestanden zijn gecontroleerd.
return captures.sort((a,b)=>a.snapshot.localeCompare(b.snapshot)); // Bewaar chronologische meetdagen.
}
function activityCaptures(dataset){return dataset.player_activity_captures??profileCaptures(dataset);} // Gebruik merged historie of de bestaande volledige metingen als terugval.
function latestActivityDay(dataset){return activityCaptures(dataset).at(-1)?.snapshot??dataset.player_capture?.snapshot??null;} // Bepaal de recentste activiteitsmeting onafhankelijk van de ranglijst.
Promise.all([fetchJson("./data/foe-data.json"),loadPlayerCaptures(),loadPlayerActivityCaptures().catch(error=>({error:error.message}))]) // Historische bronnen en eigen meetdagen laden.
.then(([result,captures,activity])=>{const capture=captures.at(-1)||null; // Beide gegevenssets verwerken.
  result.historical_players=(result.players||[]).slice(); // Historische namen en gildes behouden.
 data=prepareDemoData(result); // Bestaande historische gegevens behouden.
  data.player_captures=captures; data.player_capture=capture; data.player_activity_captures=Array.isArray(activity)?activity:captures; data.activity_load_error=activity?.error??null; // Bronmetadata beschikbaar maken.
  if(capture)data.players=capture.players; // Alleen de spelersranglijst vervangen.
 const aliases=makePlayerAliasIndex(data); // Zoekindex voor waargenomen namen maken.
 data.players=data.players.map(p=>({...p,aliases:[...(aliases.get(Number(p.player_id))||[])]})); // Zoeken op eerdere namen mogelijk maken.
  navigate(location.hash.slice(1)||"dashboard"); // Applicatie starten.
}) // Gegevensverwerking afsluiten.
.catch(error=>{status.textContent="Gegevens laden mislukt: "+error.message;}); // Foutmelding tonen.

// ======================= ACTIVITY DATA =======================
function renderActivity() { // Activiteitskalender openen.
const playerId=1451014; // Buddy00: beschikbare historische gegevens.
const history=data.player_history.filter(row=>Number(row.player_id)===playerId); // Metingen selecteren.
const daily=new Map(); // Dagmetingen verzamelen.
history.forEach(row=>{const key=row.date.slice(0,10);const item=daily.get(key)||{};const old=item[row.metric];if(!old||row.sequence>old.sequence)item[row.metric]=row;daily.set(key,item);}); // Laatste geregistreerde meting per datum en statistiek.
const dates=[...daily.keys()].sort(); // Beschikbare datums sorteren.
if(!dates.length){content.append(el("p","","Geen historische gegevens beschikbaar."));return;} // Ontbrekende historie afhandelen.
const months=[...new Set(dates.map(date=>date.slice(0,7)))]; // Beschikbare maanden bepalen.
const last=daily.get(dates.at(-1)); // Laatste meting bepalen.
const first=daily.get(dates[0]); // Eerste meting bepalen.
const grid=el("div","metrics"); // Profielstatistieken.
grid.append(metric("Punten",last.points?.value),metric("Gevechten",last.battles?.value),metric("Puntengroei in meetperiode",last.points&&first.points?last.points.value-first.points.value:null),metric("Gevechtengroei in meetperiode",last.battles&&first.battles?last.battles.value-first.battles.value:null)); // Metingen weergeven.
const heading=panel("Buddy00"); // Spelersprofiel.
heading.append(el("p","muted","Meetperiode: "+dateFmt(dates[0])+" tot "+dateFmt(dates.at(-1)))); // Beschikbare historie.
content.append(heading,grid); // Profiel toevoegen.

// ======================= CALENDAR CONTROLS =======================
const box=panel("Activiteitskalender"); // Kalenderpaneel.
const toolbar=el("div","toolbar"); // Maandkeuze.
const monthSelect=el("select"); // Selectievak.
monthSelect.setAttribute("aria-label","Kalendermaand"); // Toegankelijk label.
months.forEach(month=>{const option=el("option","",new Date(month+"-01T00:00:00Z").toLocaleDateString("nl-NL",{month:"long",year:"numeric",timeZone:"UTC"}));option.value=month;monthSelect.append(option);}); // Maanden toevoegen.
monthSelect.value=months.at(-1); // Recentste maand openen.
toolbar.append(monthSelect); // Maandkeuze toevoegen.
const calendar=el("div","calendar"); // Kalendergrid.
const summary=el("p","muted"); // Maandoverzicht.
const details=el("p","muted","Selecteer een dag voor de gemeten verandering."); // Dagdetails.
details.setAttribute("aria-live","polite"); // Toegankelijke detailmelding.
const legend=el("p","muted","Groen: meer gevechten | Oranje: alleen puntengroei | Grijs: geen gemeten groei | Gestippeld: geen vergelijkbare gegevens."); // Legenda.
box.append(toolbar,calendar,summary,details,legend); // Kalenderpaneel samenstellen.
content.append(box); // Kalender tonen.

// ======================= CALENDAR CALCULATION =======================
function drawCalendar() { // Maandkalender vernieuwen.
calendar.replaceChildren(); // Vorige maand verwijderen.
const month=monthSelect.value; // Geselecteerde maand.
const start=new Date(month+"-01T00:00:00Z"); // Eerste dag.
const days=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate(); // Aantal dagen.
const offset=(start.getUTCDay()+6)%7; // Week begint op maandag.
const totals={fight:0,growth:0,unchanged:0,unknown:0}; // Dagcategorieen tellen.
["Ma","Di","Wo","Do","Vr","Za","Zo"].forEach(day=>calendar.append(el("span","muted",day))); // Weekdaglabels.
for(let i=0;i<offset;i++)calendar.append(el("span")); // Lege posities.
for(let day=1;day<=days;day++) { // Alle dagen verwerken.
const date=month+"-"+String(day).padStart(2,"0"); // ISO-datum maken.
const previous=new Date(date+"T00:00:00Z"); // Vorige datum voorbereiden.
previous.setUTCDate(previous.getUTCDate()-1); // Exact voorgaande kalenderdag.
const now=daily.get(date); // Huidige metingen.
const before=daily.get(previous.toISOString().slice(0,10)); // Voorgaande metingen.
const points=now?.points&&before?.points?now.points.value-before.points.value:null; // Dagelijkse puntengroei.
const battles=now?.battles&&before?.battles?now.battles.value-before.battles.value:null; // Dagelijkse gevechtsgroei.
const type=points==null||battles==null||points<0||battles<0?"unknown":battles>0?"fight":points>0?"growth":"unchanged"; // Classificeren zonder loginactiviteit te veronderstellen.
totals[type]++; // Dagcategorie tellen.
const cell=el("button","day "+type,String(day)); // Klikbare kalenderdag.
const label=dateFmt(date)+": punten "+fmt(points)+", gevechten "+fmt(battles); // Dagdetails.
cell.title=label; // Detail bij aanwijzen.
cell.setAttribute("aria-label",label); // Toegankelijkheidslabel.
cell.addEventListener("click",()=>details.textContent=label); // Detalweergave bij selectie.
calendar.append(cell); // Dag toevoegen.
}
summary.textContent=totals.fight+" dagen met meer gevechten, "+totals.growth+" met alleen puntengroei, "+totals.unchanged+" zonder gemeten groei, "+totals.unknown+" zonder vergelijkbare gegevens."; // Maandsamenvatting.
details.textContent="Selecteer een dag voor de gemeten verandering."; // Selectie resetten.
}
monthSelect.addEventListener("change",drawCalendar); // Maand veranderen.
drawCalendar(); // Kalender voor het eerst tekenen.
content.append(el("p","muted","De kalender toont verschillen in geregistreerde statistieken. Dit is geen bewijs van aan- of afwezigheid in het spel.")); // Grens van interpretatie toelichten.
}

// ======================= GUILD ACTIVITY MATRIX =======================
// ======================= SHARED DAILY ACTIVITY =======================
function makeGuildActivityClassifier(dataset,memberIds=null){ // Gildekalender en spelerskalender gebruiken dezelfde waarnemingen.
const histories=[{source:"InnoGames",players:new Map(),cache:new Map()},{source:"ScoreDB",players:new Map(),cache:new Map()}]; // Houd de bronnen gescheiden.
function put(history,id,day,row){ // Registreer een daadwerkelijk ontvangen speler.
const key=String(id);if(memberIds&&!memberIds.has(key))return; // Gebruik desgewenst alleen geselecteerde spelers.
if(!Number.isFinite(row.points)&&!Number.isFinite(row.battles))return; // Een leeg record is geen ontvangen meting.
if(!history.players.has(key))history.players.set(key,new Map()); // Maak een dagindex per speler.
history.players.get(key).set(day,row); // Bewaar de waarneming op haar eigen datum.
}
for(const capture of activityCaptures(dataset))for(const p of capture.players)put(histories[0],p.player_id,capture.snapshot,p); // Gebruik volledige en partial-daggegevens.
for(const row of dataset.scoredb_history||[])put(histories[1],row.player_id,row.date.slice(0,10),row); // Behoud oudere ScoreDB-waarnemingen.
function results(history,id){ // Bereken verschillen eenmalig per speler en bron.
const key=String(id);if(history.cache.has(key))return history.cache.get(key); // Hergebruik eerdere berekeningen.
const days=history.players.get(key)||new Map();const output=new Map();const last={points:null,battles:null}; // Bewaar per statistiek de vorige bekende meting.
for(const [day,row] of [...days].sort((a,b)=>a[0].localeCompare(b[0]))){ // Vergelijk uitsluitend chronologisch opeenvolgende beschikbare gegevens.
const r={hasData:true,dataSource:history.source,points:null,battles:null,pointsPreviousDay:null,battlesPreviousDay:null,pointsSource:null,battlesSource:null}; // Maak een resultaat voor de ontvangen dag.
for(const metric of ["points","battles"]){ // Vergelijk punten en gevechten onafhankelijk.
if(!Number.isFinite(row[metric]))continue; // Ontbrekende metingen zijn geen nulwaarden.
if(last[metric]){r[metric]=row[metric]-last[metric].value;r[metric+"PreviousDay"]=last[metric].day;r[metric+"Source"]=history.source;} // Gebruik de laatste beschikbare datum met dezelfde bron.
last[metric]={day,value:row[metric]}; // Bewaar de nieuwste bekende meting.
}
r.hasComparison=Number.isFinite(r.points)&&Number.isFinite(r.battles)&&r.battles>=0; // Beide verschillen moeten betrouwbaar en classificeerbaar zijn.
r.pointState=!r.hasComparison?"unknown":r.points>0?"point-up":r.points<0?"point-down":"same"; // Grijs uitsluitend bij nulverschil.
r.battleState=!r.hasComparison?"unknown":r.battles>0?"battle-up":"same"; // Volledig gestippeld bij onvoldoende vergelijking.
output.set(day,r); // Bewaar het verschil op de nieuwe meetdatum.
}
history.cache.set(key,output);return output; // Maak de berekening opnieuw bruikbaar.
}
function classify(id,day){ // Zoek de waarneming op de gevraagde dag.
for(const history of histories){const result=results(history,id).get(day);if(result)return result;} // Geef eigen metingen voorrang en meng nooit bronnen.
return {hasData:false,hasComparison:false,dataSource:null,pointState:"unknown",battleState:"unknown",points:null,battles:null,pointsPreviousDay:null,battlesPreviousDay:null,pointsSource:null,battlesSource:null}; // Een ontbrekende dag krijgt een volledig gestippelde cirkel.
}
classify.activityDays=id=>[...new Set(histories.flatMap(history=>[...(history.players.get(String(id))?.keys()||[])]))].sort().reverse(); // Gebruik alle ontvangen meetdagen per speler.
return classify; // Deel de classificatie met alle activiteitweergaven.
}

// ======================= GUILD MEMBER ACTIVITY STATUS =======================
function guildMemberActivity(classify,id,day){ // Activiteitsstatus uit opeenvolgende dagen bepalen.
 const dates=classify.activityDays(id).filter(d=>d<=day); // Sla ontbrekende meetdagen over.
 function dayState(age){ // Classificeer een beschikbare meetdag.
 const currentDay=dates[age];if(!currentDay)return "unknown";const result=classify(id,currentDay); // Gebruik de werkelijke meetdatum.
 if((Number.isFinite(result.points)&&result.points!==0&&result.pointsPreviousDay&&result.pointsPreviousDay<currentDay)||(result.battles>0&&result.battlesPreviousDay&&result.battlesPreviousDay<currentDay))return "active"; // Een geldige puntenverandering of toename van gevechten bewijst activiteit.
 if(result.points===0&&result.battles===0&&result.pointsPreviousDay&&result.pointsPreviousDay<currentDay&&result.battlesPreviousDay&&result.battlesPreviousDay<currentDay)return "inactive"; // Beide statistieken moeten ongewijzigd zijn.
 return "unknown"; // Ontbrekende of niet-vergelijkbare metingen blijven onbekend.
 } // Dagclassificatie afsluiten.
 let previous=null; // Status van de recentere dag bewaren.
 for(let age=0;;age++){ // Zoek terug naar de laatste betrouwbare statusovergang.
 const state=dayState(age); // Dagstatus ophalen.
 if(state==="unknown")return {color:"unknown",label:"Onvoldoende opeenvolgende vergelijkbare gegevens"}; // Een meetonderbreking niet overbruggen.
 if(state===previous){ // Twee opeenvolgende gelijke dagstatussen gevonden.
 if(state==="active")return {color:"green",label:age===1?"Actief: twee opeenvolgende actieve meetdagen":"Actief: groene status behouden"}; // Twee actieve dagen herstellen groen.
 if(age===1){ // De laatste twee dagen waren ongewijzigd.
 let days=2; // Bevestigde inactieve dagen tellen.
 while(days<8&&dayState(days)==="inactive")days++; // Alleen aaneengesloten bevestigde dagen meetellen.
 if(days===8)return {color:"red",label:"Meer dan 7 opeenvolgende meetdagen zonder gemeten activiteit"}; // Acht bevestigde dagen geven rood.
 return {color:"yellow",label:"Minimaal "+days+" opeenvolgende meetdagen zonder gemeten activiteit"}; // Twee tot zeven bevestigde dagen geven geel.
 } // Actuele inactiviteitsreeks afsluiten.
 return {color:"yellow",label:"Sporadisch actief: nog geen twee opeenvolgende actieve meetdagen"}; // Na inactiviteit eerst geel behouden.
 } // Vastgestelde overgang afsluiten.
 previous=state; // Opeenvolgende dagstatus bewaren.
 } // Eerdere dagen beoordelen totdat de status vaststaat.
}

function renderGuildActivity(member=null,host=content,memberClassifier=null) { // Gildekalender of individuele spelerskalender tonen.
const individual=member!==null; // Een profiel bevat precies een speler.
const box=panel(individual?"Speleractiviteit":"Gildeactiviteit"); // Hoofdpaneel.
const toolbar=el("div","toolbar activity-toolbar"); // Selectiebalk.
const guild=el("select"); // Gildeselectie.
guild.setAttribute("aria-label","Gilde"); // Toegankelijk label.
const activityGuilds=individual?[]:(data.player_capture?buildGuildOverview(data.players).guilds:data.guilds).slice().sort((a,b)=>a.name.localeCompare(b.name,"nl")); // Alle actuele gilden alfabetisch ordenen.
const guildSearch=el("input");guildSearch.type="search";guildSearch.placeholder="Zoek gilde...";guildSearch.setAttribute("aria-label","Zoek gilde"); // Gilden doorzoekbaar maken.
function fillGuilds(){const previous=guild.value;const query=guildSearch.value.toLocaleLowerCase("nl-NL").trim();const matches=activityGuilds.filter(g=>g.name.toLocaleLowerCase("nl-NL").includes(query)||String(g.guild_id).includes(query));guild.replaceChildren();const placeholder=el("option","","Selecteer gilde...");placeholder.value="";guild.append(placeholder);for(const g of matches){const option=el("option","",g.name);option.value=g.guild_id;guild.append(option);}if(matches.some(g=>String(g.guild_id)===previous))guild.value=previous;else guild.value="";guild.disabled=!matches.length;} // Zoekresultaten vullen en selectie behouden.
if(!individual)fillGuilds(); // Alleen bij de gildekalender een gildeselectie vullen. // Beschikbare gilden.
const from={value:""}; // Interne begindatum.
const to={value:""}; // Interne einddatum.
const today=new Date(); // Huidige lokale kalenderdag.
const lastDay=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())); // Vandaag in UTC voor datumberekeningen.
const datesAvailable=[...(data.scoredb_history||[]).map(r=>r.date.slice(0,10)),...activityCaptures(data).map(c=>c.snapshot)].sort(); // Beschikbare meetdatums.
const firstAvailable=new Date((datesAvailable[0]||data.snapshot)+"T00:00:00Z"); // Oudste beschikbare meting.
let endDate=new Date(lastDay); // Overzicht eindigt standaard vandaag.
const previousWeek=el("button","","-"); // Zeven dagen terug.
const nextWeek=el("button","","+"); // Zeven dagen vooruit.
previousWeek.setAttribute("aria-label","Zeven dagen terug"); // Toegankelijk label.
nextWeek.setAttribute("aria-label","Zeven dagen vooruit"); // Toegankelijk label.
const periodLabel=el("strong"); // Geselecteerde periode tonen.
function updateWindow() { // Periode van dertig dagen berekenen.
from.value=new Date(endDate.getTime()-29*86400000).toISOString().slice(0,10); // Eerste dag.
to.value=endDate.toISOString().slice(0,10); // Laatste dag.
periodLabel.textContent=dateFmt(from.value)+" - "+dateFmt(to.value); // Datumbereik tonen.
previousWeek.disabled=endDate.getTime()-7*86400000<firstAvailable.getTime(); // Oudste meting begrenzen.
nextWeek.disabled=endDate>=lastDay; // Niet voorbij vandaag navigeren.
}
previousWeek.addEventListener("click",()=>{endDate.setUTCDate(endDate.getUTCDate()-7);updateWindow();draw();}); // Periode zeven dagen terugschuiven.
nextWeek.addEventListener("click",()=>{endDate=new Date(Math.min(endDate.getTime()+7*86400000,lastDay.getTime()));updateWindow();draw();}); // Periode zeven dagen vooruit schuiven.
if(!individual)toolbar.append(el("span","","Gilde"),guildSearch,guild); // Gildeselectie alleen in gildeweergave.
toolbar.append(previousWeek,periodLabel,nextWeek); // Navigatie toevoegen.
const summary=el("p","muted");summary.style.whiteSpace="pre-line"; // Regelovergang in de samenvatting behouden. // Samenvatting van gegevensdekking.
const wrap=el("div","table-wrap activity-matrix"); // Horizontaal scrollbare matrix.
const details=el("p","muted","Selecteer een dagindicator voor details."); // Dagdetails.
details.setAttribute("aria-live","polite"); // Toegankelijke detailweergave.
const legend=el("div","activity-legend"); // Legenda.
[["point-up","same","Puntengroei"],["point-down","same","Puntenverlies"],["same","battle-up","Meer gevechten"],["same","same","Geen gemeten verandering"],["unknown","unknown","Geen gegevens beschikbaar voor vergelijking"]].forEach(([p,b,label])=>{const item=el("span","legend-item");item.append(makeActivityDot("span",p,b),el("span","",label));legend.append(item);}); // Onafhankelijke indicatorhelften toelichten.
box.append(toolbar,summary,legend,wrap,details); // Paneel samenstellen.
host.append(box); // Paneel in de gekozen container tonen.
const classify=memberClassifier||makeGuildActivityClassifier(data,individual?new Set([String(member.player_id)]):null); // Gedeelde dagvergelijking gebruiken.

// ======================= MATRIX RENDERING =======================
function draw() { // Geselecteerd gilde en periode weergeven.
wrap.replaceChildren(); // Vorige tabel verwijderen.
if(!individual&&!guild.value){summary.textContent="Selecteer een gilde.";details.textContent="";return;} // Kalender pas na een bewuste gildeselectie tonen.
details.textContent="Selecteer een dagindicator voor details."; // Dagdetails resetten.
const first=new Date(from.value+"T00:00:00Z"); // Beginnende datum.
const last=new Date(to.value+"T00:00:00Z"); // Einddatum.
const length=Math.round((last-first)/86400000)+1; // Aantal kalenderdagen.
if(!Number.isFinite(length)||length<1||length>92){summary.textContent="Kies een geldige periode van maximaal 92 dagen.";return;} // Periode valideren.
const dates=Array.from({length},(_,i)=>new Date(first.getTime()+i*86400000).toISOString().slice(0,10)); // Kalenderdagen opbouwen.
const selected=individual?null:activityGuilds.find(g=>String(g.guild_id)===guild.value);const members=individual?[member]:(selected?.members??data.guild_members.filter(p=>String(p.guild_id)===guild.value)).slice().sort((a,b)=>a.name.localeCompare(b.name,"nl")); // Leden alfabetisch selecteren.
const table=el("table","activity-table"); // Activiteitentabel.
const thead=el("thead"); // Tabelkop.
const head=el("tr"); // Kopregel.
head.append(el("th","member-name",individual?"Speler":"Gildelid")); // Vaste naamkolom.
dates.forEach(date=>{const th=el("th","activity-date",date.slice(8,10)+"/"+date.slice(5,7));th.title=dateFmt(date);head.append(th);}); // Een kolom per dag.
thead.append(head); // Kopregel toevoegen.
const tbody=el("tbody"); // Tabelinhoud.
let covered=0,coveredDays=0; // Leden en vergelijkbare dagen tellen.
members.forEach(member=>{ // Elke speler verwerken.
const tr=el("tr"); // Spelersrij.
tr.append(el("th","member-name",member.name)); // Spelersnaam.
let hasData=false; // Gegevensdekking per lid.
dates.forEach(date=>{ // Elke kalenderdag verwerken.
const result=classify(member.player_id,date); // Dagstatus bepalen.
if(result.hasData){hasData=true;coveredDays++;} // Vergelijkbare gegevens vaststellen.
const td=el("td","activity-cell"); // Kalendercel.
const dot=makeActivityDot("button",result.pointState,result.battleState); // Gekleurde indicator.
const label=member.name+" | "+dateFmt(date)+(result.hasData?" | Punten: "+fmt(result.points)+(result.pointsPreviousDay?" sinds "+dateFmt(result.pointsPreviousDay):" (geen vergelijkingswaarde)")+" | Gevechten: "+fmt(result.battles)+(result.battlesPreviousDay?" sinds "+dateFmt(result.battlesPreviousDay):" (geen vergelijkingswaarde)")+" | "+result.dataSource+(result.hasComparison?"":" | Geen volledige vergelijkingsgegevens beschikbaar"):" | Geen gegevens beschikbaar"); // Toon het werkelijke vergelijkingsinterval van elke statistiek.
dot.title=label; // Tooltip.
dot.setAttribute("aria-label",label); // Toegankelijk label.
dot.addEventListener("click",()=>details.textContent=label); // Details bij selectie.
td.append(dot); // Indicator toevoegen.
tr.append(td); // Kalendercel toevoegen.
}); // Einde kalenderdagen.
if(hasData)covered++; // Gildelid met historie tellen.
tbody.append(tr); // Spelersrij toevoegen.
}); // Einde gildeleden.
table.append(thead,tbody); // Tabel samenstellen.
wrap.append(table); // Activiteitenmatrix tonen.
summary.textContent=individual?length+" dagen | "+coveredDays+" dagen met gegevens.\nLinks: punten. Rechts: gevechten.":members.length+" gerangschikte of geregistreerde leden | "+length+" dagen | "+covered+" leden met gegevens in deze periode.\nVergelijking met de laatste beschikbare meetdatum uit dezelfde bron. Links: punten. Rechts: gevechten."; // Gegevensdekking tonen.
if(data.activity_load_error)summary.textContent+=" Activiteitsgegevens laden mislukt; volledige metingen worden getoond."; // Toon de terugval expliciet.
}
updateWindow(); // Gekozen periode toepassen.
if(!individual)guildSearch.addEventListener("input",()=>{fillGuilds();draw();}); // Gildezoekopdracht toepassen.
if(!individual)guild.addEventListener("change",draw); // Ander gilde selecteren.
draw(); // Eerste activiteitenmatrix tonen.
}


// ======================= DEMONSTRATION DATA =======================
function prepareDemoData(result) { // Gevalideerde ScoreDB-gegevens verwerken.
const originalMembers=result.guild_members; // Oorspronkelijke spelersgegevens bewaren.
const originalGuilds=result.guilds; // Oorspronkelijke gildestatistieken bewaren.
const latest=new Map(); // Recentste beschikbare meting per speler verzamelen.
(result.scoredb_history||[]).forEach(r=>{const old=latest.get(Number(r.player_id));if(r.points!=null&&r.battles!=null&&(!old||r.date>old.date))latest.set(Number(r.player_id),r);}); // Laatste volledige punten- en gevechtsmeting bepalen.
result.guilds=(result.scoredb_guilds||[]).map(g=>{const base=originalGuilds.find(x=>Number(x.guild_id)===Number(g.guild_id));return {...g,level:base?.snapshot===g.snapshot?base.level:null,points:base?.snapshot===g.snapshot?base.points:null};}); // Gildestatistieken samenstellen met behoud van ontbrekende waarden.
result.guild_members=(result.scoredb_members||[]).map(m=>{const old=originalMembers.find(p=>Number(p.player_id)===Number(m.player_id));const ranked=result.players.find(p=>Number(p.player_id)===Number(m.player_id));const sample=latest.get(Number(m.player_id));return {...m,era:old?.era??ranked?.era??null,points:sample?.points??null,battles:sample?.battles??null,measurement_date:sample?.date??null};}); // Volledige beschikbare ledenlijsten met gedateerde metingen opbouwen.
return result; // Websitegegevens retourneren.
}

// ======================= GUILD AGGREGATION =======================
function buildGuildOverview(players){ // Gilden samenstellen uit de spelersmeting.
 const groups=new Map(); // Unieke gildes per ID bijhouden.
 const seen=new Set(); // Dubbele spelers herkennen.
 let withoutGuild=0; // Spelers zonder gilde tellen.
 for(const player of players){ // Iedere speler eenmaal verwerken.
 const playerId=Number(player.player_id); // Unieke speleridentificatie lezen.
 if(!Number.isSafeInteger(playerId)||playerId<=0||seen.has(playerId))throw new Error("Ongeldige of dubbele speler-ID"); // Dubbele optellingen voorkomen.
 seen.add(playerId); // Speler als verwerkt markeren.
 const id=Number(player.guild_id); // Gilde identificeren.
 if(!Number.isSafeInteger(id)||id<=0){withoutGuild++;continue;} // Spelers zonder gilde uitsluiten.
 if(!groups.has(id))groups.set(id,{guild_id:id,name:player.guild_name||("Gilde "+id),members:[],members_count:0,points:0,battles:0,missing_battles:0,missing_points:0}); // Nieuw gilde registreren.
 const group=groups.get(id); // Bestaand gilde selecteren.
 if(player.guild_name)group.name=player.guild_name; // Beschikbare gildenaam bewaren.
 group.members.push(player); // Speler aan de ledenlijst toevoegen.
 group.members_count++; // Aantal gerangschikte leden optellen.
 if(Number.isFinite(player.points))group.points+=player.points;else group.missing_points++; // Alleen bekende punten optellen.
 if(Number.isFinite(player.battles))group.battles+=player.battles;else group.missing_battles++; // Ontbrekende gevechten niet als nul behandelen.
 }
 const guilds=[...groups.values()]; // Gilden als lijst retourneren.
 for(const group of guilds){ // Volledig onbekende totalen herkenbaar maken.
 if(group.missing_battles===group.members_count)group.battles=null; // Geen bekende gevechtswaarde.
 if(group.missing_points===group.members_count)group.points=null; // Geen bekende puntenwaarde.
 }
 guilds.sort((a,b)=>(b.points??-1)-(a.points??-1)||a.name.localeCompare(b.name,"nl")); // Standaard sorteren op spelerspunten.
 return {guilds,withoutGuild}; // Gilden en spelers zonder gilde teruggeven.
}
// ======================= GUILD OVERVIEW AND MEMBERS =======================
function renderGuildOverview(){ // Gilden en leden op dezelfde pagina tonen.
 if(!data.player_capture){content.append(el("p","","Volledige spelersmeting niet beschikbaar."));return;} // Geen historische gegevens vermengen.
 const {guilds,withoutGuild}=buildGuildOverview(data.players); // Statistieken uit de huidige bron berekenen.
 const overview=el("div"); // Gildenlijst met eigen zoekstatus.
 const detail=el("div","guild-detail"); // Geselecteerde ledenlijst met responsieve kaarten.
 detail.hidden=true; // Ledenlijst eerst verbergen.
 content.append(overview,detail); // Beide weergaven opbouwen.
 const grid=el("div","metrics"); // Samenvattende gegevens tonen.
 grid.append(metric("Gilden",guilds.length),metric("Spelers met gilde",data.players.length-withoutGuild),metric("Zonder gilde",withoutGuild)); // Dekkingscijfers tonen.
 overview.append(grid); // Samenvatting boven de tabel plaatsen.
 overview.append(el("p","muted","Totalen van gerangschikte leden. Spelerspunten zijn geen officiële gildepunten. Gevechten omvatten alleen bekende waarden; onbekende waarden staan afzonderlijk vermeld.")); // Berekening verduidelijken.
 function openGuild(group,trigger){ // Gekozen gildedetails openen.
 document.getElementById("view-title").textContent=group.name; // Gildenaam bovenaan de pagina tonen.
 document.getElementById("view-description").textContent="Gildeleden en statistieken"; // Gekozen detailweergave beschrijven.
 overview.hidden=true; // Overzicht met zoekopdracht bewaren.
 detail.hidden=false; // Ledenlijst zichtbaar maken.
 detail.replaceChildren(); // Vorige gildedetails verwijderen.
 const back=el("button","","Terug naar gilden"); // Terugnavigatie maken.
 back.type="button"; // Geen formulieractie uitvoeren.
 back.addEventListener("click",()=>{detail.hidden=true;overview.hidden=false;document.getElementById("view-title").textContent="Gilden";document.getElementById("view-description").textContent=descriptions.guilds;trigger.focus();}); // Zoekopdracht, sortering en pagina behouden.
 detail.append(back); // Terugknop plaatsen.
 const totals=el("div","metrics guild-metrics"); // Responsieve gildetotalen weergeven.
 totals.append(metric("Gerangschikte leden",group.members_count),metric("Spelerspunten",group.points),metric("Bekende gevechten",group.battles),metric("Onbekende gevechtswaarden",group.missing_battles)); // Totalen en dekking tonen.
 detail.append(totals); // Gildestatistieken plaatsen.
 // Gebruik de gedeelde spelersstatus voor alle ranglijsten.
 // De peildatum wordt door de gedeelde statusfunctie bepaald.
 const info=el("p","muted");info.hidden=true;info.setAttribute("aria-live","polite");detail.append(info); // Detail alleen na aantikken tonen.
 const members=group.members.slice().sort((a,b)=>a.rank-b.rank).map((player,index)=>({...player,guild_rank:index+1})); // Vaste positie binnen het gilde berekenen volgens de wereldranglijst.
 renderTable(members,[{...numCol("guild_rank","Gilde"),className:"guild-rank-col"},{...numCol("rank","Wereld"),className:"guild-rank-col"},playerActivityColumn(info),{...textCol("name","Speler"),action:openPlayerProfile},textCol("era","Tijdperk"),numCol("points","Punten"),numCol("battles","Gevechten"),numCol("points_change","Puntengroei"),numCol("battles_change","Gevechtsgroei")],["name","era","aliases"],"Gildeleden",detail,"Zoek gildelid..."); // Doorzoekbare ledenlijst tonen.
 back.focus(); // Toetsenbordfocus naar detailpagina verplaatsen.
 }
 renderTable(guilds,[{...textCol("name","Gilde"),action:openGuild},numCol("members_count","Leden"),numCol("points","Spelerspunten"),numCol("battles","Bekende gevechten"),numCol("missing_battles","Gevechten onbekend")],["name","guild_id"],"Gilden",overview,"Zoek gilde..."); // Doorzoekbaar en sorteerbaar overzicht tonen.
}

// ======================= TWO-SEGMENT ACTIVITY INDICATOR =======================
function makeActivityDot(tag,points,battles) { // Indicator met twee onafhankelijke helften maken.
const dot=el(tag,"activity-dot activity-split"); // Ronde indicator.
const left=el("span","activity-half activity-half--"+points); // Puntenstatus links.
const right=el("span","activity-half activity-half--"+battles); // Gevechtsstatus rechts.
left.setAttribute("aria-hidden","true"); // Detailtekst op de hoofdindicator gebruiken.
right.setAttribute("aria-hidden","true"); // Detailtekst op de hoofdindicator gebruiken.
dot.append(left,right); // Beide helften samenvoegen.
return dot; // Indicator retourneren.
}