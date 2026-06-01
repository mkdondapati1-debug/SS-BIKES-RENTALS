/* ==========================================
   SS BIKES RENTALS
   BLACKLIST ENGINE
========================================== */

let blacklistRecords = [];
let selectedBlacklist = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeBlacklist
);

async function initializeBlacklist(){

await loadBlacklist();

attachEvents();

}

/* ==========================================
   LOAD BLACKLIST
========================================== */

async function loadBlacklist(){

blacklistRecords =
await DB.getAllRecords(
"blacklist"
);

renderStatistics();

renderBlacklistTable(
blacklistRecords
);

}

/* ==========================================
   STATISTICS
========================================== */

function renderStatistics(){

document.getElementById(
"blacklistedCustomers"
).innerHTML =
blacklistRecords.length;

document.getElementById(
"blockedMobiles"
).innerHTML =
blacklistRecords.filter(
x=>x.mobileNumber
).length;

document.getElementById(
"blockedAadhaar"
).innerHTML =
blacklistRecords.filter(
x=>x.aadhaarNumber
).length;

const today =
new Date().toDateString();

const todayCount =
blacklistRecords.filter(
x=>

new Date(
x.createdAt
).toDateString()
=== today

).length;

document.getElementById(
"todayBlacklistCount"
).innerHTML =
todayCount;

const month =
new Date().getMonth();

const monthCount =
blacklistRecords.filter(
x=>

new Date(
x.createdAt
).getMonth()
=== month

).length;

document.getElementById(
"monthBlacklistCount"
).innerHTML =
monthCount;

document.getElementById(
"reasonCount"
).innerHTML =
blacklistRecords.length;

}

/* ==========================================
   ADD BLACKLIST
========================================== */

async function addBlacklist(
e
){

e.preventDefault();

const customerName =
document.getElementById(
"customerName"
).value.trim();

const mobileNumber =
document.getElementById(
"mobileNumber"
).value.trim();

const aadhaarNumber =
document.getElementById(
"aadhaarNumber"
).value.trim();

const reason =
document.getElementById(
"reason"
).value.trim();

const duplicateMobile =
blacklistRecords.find(
x=>

x.mobileNumber ===
mobileNumber

);

if(duplicateMobile){

App.showNotification(
"Mobile Already Blacklisted",
"error"
);

return;

}

const duplicateAadhaar =
blacklistRecords.find(
x=>

aadhaarNumber

&&

x.aadhaarNumber ===
aadhaarNumber

);

if(duplicateAadhaar){

App.showNotification(
"Aadhaar Already Blacklisted",
"error"
);

return;

}

await DB.addRecord(
"blacklist",
{

customerName,

mobileNumber,

aadhaarNumber,

reason,

createdAt:
new Date()
.toISOString()

}
);

App.showNotification(
"Customer Blacklisted",
"success"
);

document.getElementById(
"blacklistForm"
).reset();

await loadBlacklist();

}

/* ==========================================
   TABLE
========================================== */

function renderBlacklistTable(
records
){

const tbody =
document.getElementById(
"blacklistTableBody"
);

if(!tbody) return;

if(records.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="6">
No Blacklisted Customers
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

records.forEach(record=>{

tbody.innerHTML +=

`<tr>

<td>
${record.customerName}
</td>

<td>
${record.mobileNumber}
</td>

<td>
${record.aadhaarNumber || "-"}
</td>

<td>
${record.reason}
</td>

<td>
${App.formatDate(
record.createdAt
)}
</td>

<td>

<button
class="secondary-btn"
onclick="viewReason(${record.id})">

View

</button>

</td>

</tr>`;

});

}

/* ==========================================
   SEARCH EVENTS
========================================== */

function attachEvents(){

const form =
document.getElementById(
"blacklistForm"
);

if(form){

form.addEventListener(
"submit",
addBlacklist
);

}

const searchName =
document.getElementById(
"searchName"
);

const searchMobile =
document.getElementById(
"searchMobile"
);

const searchAadhaar =
document.getElementById(
"searchAadhaar"
);

[
searchName,
searchMobile,
searchAadhaar
].forEach(input=>{

if(!input) return;

input.addEventListener(
"keyup",
filterBlacklist
);

});

}

/* ==========================================
   SEARCH FILTER
========================================== */

function filterBlacklist(){

const nameText =

document.getElementById(
"searchName"
)?.value
.toLowerCase()

||

"";

const mobileText =

document.getElementById(
"searchMobile"
)?.value
.toLowerCase()

||

"";

const aadhaarText =

document.getElementById(
"searchAadhaar"
)?.value
.toLowerCase()

||

"";

const filtered =
blacklistRecords.filter(
record=>{

const nameMatch =

(record.customerName || "")
.toLowerCase()
.includes(nameText);

const mobileMatch =

(record.mobileNumber || "")
.toLowerCase()
.includes(mobileText);

const aadhaarMatch =

(record.aadhaarNumber || "")
.toLowerCase()
.includes(aadhaarText);

return

nameMatch

&&

mobileMatch

&&

aadhaarMatch;

}
);

renderBlacklistTable(
filtered
);

}

/* ==========================================
   VIEW REASON
========================================== */

function viewReason(
id
){

selectedBlacklist =
blacklistRecords.find(
record=>

record.id === id

);

if(!selectedBlacklist)
return;

const content =
document.getElementById(
"reasonContent"
);

content.innerHTML =

`<div class="history-card">

<p>

<b>Name:</b>

${selectedBlacklist.customerName}

</p>

<p>

<b>Mobile:</b>

${selectedBlacklist.mobileNumber}

</p>

<p>

<b>Aadhaar:</b>

${selectedBlacklist.aadhaarNumber || "-"}

</p>

<p>

<b>Reason:</b>

${selectedBlacklist.reason}

</p>

<p>

<b>Added On:</b>

${App.formatDateTime(
selectedBlacklist.createdAt
)}

</p>

</div>`;

document
.getElementById(
"reasonModal"
)
.classList.add(
"active"
);

}

/* ==========================================
   REMOVE BLACKLIST
========================================== */

async function removeBlacklist(){

if(!selectedBlacklist)
return;

const confirmDelete =
confirm(
`Remove ${selectedBlacklist.customerName} from blacklist?`
);

if(!confirmDelete)
return;

await DB.deleteRecord(
"blacklist",
selectedBlacklist.id
);

document
.getElementById(
"reasonModal"
)
.classList.remove(
"active"
);

selectedBlacklist = null;

await loadBlacklist();

App.showNotification(
"Removed From Blacklist",
"success"
);

}

/* ==========================================
   MODAL EVENTS
========================================== */

document.addEventListener(
"DOMContentLoaded",
()=>{

const closeBtn =
document.getElementById(
"closeReasonModal"
);

const removeBtn =
document.getElementById(
"removeBlacklistBtn"
);

if(closeBtn){

closeBtn.addEventListener(
"click",
()=>{

document
.getElementById(
"reasonModal"
)
.classList.remove(
"active"
);

}
);

}

if(removeBtn){

removeBtn.addEventListener(
"click",
removeBlacklist
);

}

});

/* ==========================================
   AUTO REFRESH
========================================== */

async function refreshBlacklist(){

await loadBlacklist();

}

setInterval(
refreshBlacklist,
60000
);

/* ==========================================
   REFRESH STATISTICS
========================================== */

async function refreshStatistics(){

blacklistRecords =
await DB.getAllRecords(
"blacklist"
);

renderStatistics();

}

/* ==========================================
   DUPLICATE VALIDATION
========================================== */

function isDuplicateMobile(
mobileNumber
){

return blacklistRecords.some(
record=>

record.mobileNumber ===
mobileNumber

);

}

function isDuplicateAadhaar(
aadhaarNumber
){

if(!aadhaarNumber)
return false;

return blacklistRecords.some(
record=>

record.aadhaarNumber ===
aadhaarNumber

);

}

/* ==========================================
   ALERT BADGE UPDATE
========================================== */

async function updateAlertBadge(){

try{

const alerts =
await DB.getAllRecords(
"alerts"
);

const badge =
document.getElementById(
"alertBadge"
);

if(badge){

badge.innerHTML =
alerts.length;

}

}
catch(error){

console.error(
error
);

}

}

/* ==========================================
   PAGE REFRESH LOOP
========================================== */

setInterval(
async ()=>{

await refreshStatistics();

await updateAlertBadge();

},
30000
);

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.viewReason =
viewReason;

window.removeBlacklist =
removeBlacklist;

window.filterBlacklist =
filterBlacklist;

window.refreshBlacklist =
refreshBlacklist;

/* ==========================================
   PAGE READY
========================================== */

document.addEventListener(
"DOMContentLoaded",
async ()=>{

await refreshStatistics();

await updateAlertBadge();

console.log(
"Blacklist Engine Ready"
);

});