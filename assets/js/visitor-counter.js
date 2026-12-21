// ======================= PUBLIC VISITOR TOTAL =======================
(()=>{ // Bezoekersteller onafhankelijk van de spelstatistieken houden.
const counter=document.getElementById("visitor-total"); // Footer-element selecteren.
const dashboard=()=>!location.hash||location.hash==="#dashboard"; // Alleen dashboard toestaan.
let pending=null; // Een succesvolle meting per paginalading hergebruiken.
async function update(){ // Zichtbaarheid en totaal actualiseren.
counter.hidden=true; // Op andere paginas geen teller tonen.
if(!dashboard())return; // Overige onderdelen overslaan.
try{ // Netwerkfouten afvangen zonder fictieve telling.
if(!pending)pending=fetch("./data/visitor-total.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("Counter unavailable");return r.json();}); // Uitsluitend het openbare JSON-bestand lezen.
const value=await pending; // Totaal ophalen.
if(!Number.isSafeInteger(value.visits)||value.visits<0)throw Error("Invalid counter"); // Gegevens valideren.
if(dashboard()){counter.textContent="Totaal aantal bezoeken: "+value.visits.toLocaleString("nl-NL");counter.hidden=false;} // Alleen het werkelijke totaal tonen.
}catch{pending=null;} // Bij een volgende dashboardweergave opnieuw proberen.
}
window.addEventListener("hashchange",update); // Paginawisselingen volgen.
void update(); // Teller bij eerste dashboardbezoek laden.
})(); // Onafhankelijke module afsluiten.
