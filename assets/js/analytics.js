// ======================= VISITOR ANALYTICS =======================
(()=>{ // Bezoekersregistratie gescheiden houden van de applicatie.
const labels=Object.freeze({dashboard:"Dashboard",players:"Spelers",guilds:"Gilden",activity:"Activiteit"}); // Alleen vaste hoofdonderdelen registreren.
let last=""; // Dubbele metingen voorkomen.
function track(){ // Huidige pagina registreren.
let view=location.hash.slice(1).split("?")[0]||"dashboard"; // Registreer uitsluitend het hoofdonderdeel, nooit de gekozen filterwaarde. // Actuele navigatie bepalen.
if(view==="members")view="guilds";if(view==="changes")view="players"; // Oude navigatielinks normaliseren.
if(!Object.prototype.hasOwnProperty.call(labels,view)||view===last||typeof window.goatcounter?.count!=="function")return; // Onbekende paginas en geblokkeerde tracker negeren.
try{const referrer=document.referrer?new URL(document.referrer).origin:"";window.goatcounter.count({path:"/FOE-Data/"+view,title:labels[view],referrer:last?"":referrer});last=view;}catch{} // Alleen vaste paginanaam en herkomstsite doorgeven.
}
document.addEventListener("DOMContentLoaded",track,{once:true}); // Eerste pagina registreren.
window.addEventListener("hashchange",track); // Navigatiewijzigingen registreren.
})(); // Onafhankelijke module afsluiten.