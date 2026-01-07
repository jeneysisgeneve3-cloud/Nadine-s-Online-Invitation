/* ===================== PARTICIPANTS DATA (exact names) ===================== */
const data = {
  roses: [
    "Gabriel Sumalinog","Christian Sumalinog","Papa Eugene","Jason Bascon","Cris Manubag","Adrian Silva",
    "Patrick Tik-ing","Anrino Antipuesto","Jimdale Dayanan","Clifford Morados","Christian Mendoza",
    "Nicole Eric Sumalinog","Terrence Escobido","Joshua Quinez","Stephen Gammaru","Charles Signe",
    "Kelly James Claros","Clyde Fontanosa"
  ],
  candles: [
    "Trisha Sumalinog","Charlene Sumalinog","Cathy Sumalinog","Rhea Jean Libradilla","Jerileen Beligano",
    "Jamaica Escuna","Andrei Semblante","Natalie Torres","Trixie Bardago","Jea Marie Alivio","Jean Dacoylo",
    "Xyza Ardines","Kylie Quines","Ma. Lucia Sanchez","Edna Sumalinog","Lorily Flores","Akisha Gamboa",
    "Marjorie Unayan","Erica Flores"
  ],
  treasures: [
    "Natalie","Rhea","Jerileen","Mariel","Jean","Lorily","Erica","Hazel","Ville","Akisha","Jane","Kath",
    "Mariel","Marjorie",".",".",".",".","."
  ],
  yellow: [
    "Kuya Jim","Hazel Monggaya","Charles Signe","Kuya Phen","Charlene Sumalinog"
  ]
};

/* ===================== GOOGLE SHEETS WEB APP URL =====================
   Paste your deployed Google Apps Script Web App URL here (must end with /exec)
*/
const SHEETS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxoSlhcgh6HomFzMCtaHpstFi4vcdzGSWLYyOJ4Gp4NGDNl16or7GeTG61UZA8tu9OUJA/exec";

/* ===================== UI ELEMENTS ===================== */
let active = "roses";
let selectedName = "";
let selectedSegment = "18 Roses";

const list = document.getElementById("list");
const search = document.getElementById("search");
const countLine = document.getElementById("countLine");

const rsvpForm = document.getElementById("rsvpForm");
const rsvpName = document.getElementById("rsvpName");
const rsvpContact = document.getElementById("rsvpContact");
const rsvpGuests = document.getElementById("rsvpGuests");
const rsvpMessage = document.getElementById("rsvpMessage");
const submitBtn = document.getElementById("submitBtn");
const statusBox = document.getElementById("statusBox");

function tabLabel(key){
  if(key==="roses") return "Roses";
  if(key==="candles") return "Candles";
  if(key==="treasures") return "Treasures";
  return "Yellow Bills";
}

function setStatus(type, msg){
  statusBox.className = "status " + (type === "ok" ? "ok" : "err");
  statusBox.textContent = msg;
  statusBox.style.display = "block";
}
function clearStatus(){
  statusBox.style.display = "none";
  statusBox.textContent = "";
  statusBox.className = "status";
}

function enableSubmitIfReady(){
  submitBtn.disabled = selectedName.trim() === "";
}

function render(){
  list.innerHTML = "";
  const q = search.value.trim().toLowerCase();
  const items = data[active] || [];
  const filtered = items.filter(n => n.toLowerCase().includes(q));

  filtered.forEach(n => {
    const isDot = (n.trim() === ".");
    const pill = document.createElement("div");
    pill.className = "name" + (isDot ? " muted" : "") + (n === selectedName ? " selected" : "");
    pill.textContent = n;

    if(!isDot){
      pill.addEventListener("click", () => {
        selectedName = n;
        selectedSegment = "18 " + tabLabel(active);

        rsvpName.value = n;
        enableSubmitIfReady();

        document.getElementById("rsvp").scrollIntoView({behavior:"smooth"});
        rsvpName.classList.add("highlight");
        setTimeout(()=> rsvpName.classList.remove("highlight"), 1100);

        render();
      });
    }
    list.appendChild(pill);
  });

  countLine.textContent = `${filtered.length} shown in ${tabLabel(active)}. Tap your name to auto-fill RSVP.`;
}

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    active = btn.dataset.tab;
    search.value = "";
    render();
  });
});

search.addEventListener("input", render);
render();
enableSubmitIfReady();

/* ===================== RSVP SUBMIT -> SAVE TO GOOGLE SHEETS ===================== */
rsvpForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearStatus();

  if(selectedName.trim() === ""){
    setStatus("err", "Please find and tap your name first (from the Participants list).");
    document.getElementById("participants").scrollIntoView({behavior:"smooth"});
    return;
  }

  if(!SHEETS_WEBAPP_URL || SHEETS_WEBAPP_URL.includes("PASTE_YOUR")){
    setStatus("err", "Database not connected yet. Paste your Google Apps Script Web App URL (ends with /exec).");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Saving...";

  const payload = {
    name: rsvpName.value.trim(),
    contact: rsvpContact.value.trim(),
    guests: rsvpGuests.value,
    message: rsvpMessage.value.trim(),
    segment: selectedSegment
  };

  try{
    // IMPORTANT FIX: no-cors prevents browser CORS blocking for Google Apps Script
    await fetch(SHEETS_WEBAPP_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    setStatus("ok", "RSVP submitted! Thank you — see you at the debut 💜");
    rsvpContact.value = "";
    rsvpGuests.value = "1";
    rsvpMessage.value = "";

  }catch(err){
    setStatus("err",
      "Still not saving. Check: (1) Web App access = Anyone, (2) URL ends with /exec, (3) Redeploy after edits."
    );
  }finally{
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit RSVP";
    enableSubmitIfReady();
  }
});
