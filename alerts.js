/* ==========================================
   SS BIKES RENTALS
   ALERTS ENGINE
========================================== */

let bookings = [];
let alerts = [];
let selectedBooking = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeAlerts
);

async function initializeAlerts(){

await loadAlertsData();

attachAlertEvents();

}

/* ==========================================
   LOAD DATA
========================================== */

async function loadAlertsData(){

bookings =
await DB.getAllRecords(
"bookings"
);

alerts =
await DB.getAllRecords(
"alerts"
);

detectAlerts();

renderAlertHistory();

}

/* ==========================================
   DETECT ALERTS
========================================== */

function detectAlerts(){

const runningBookings =
bookings.filter(
booking=>

booking.status ===
"Running"

);

const overdue = [];
const dueSoon = [];

runningBookings.forEach(
booking=>{

const outTime =
new Date(
booking.outTime
);

const now =
new Date();

const hours =
(now - outTime)
/
(1000*60*60);

if(hours > 24){

overdue.push(
booking
);

}
else if(hours >= 20){

dueSoon.push(
booking
);

}

});

renderOverdueTable(
overdue
);

renderDueSoonTable(
dueSoon
);

updateCounters(
overdue,
dueSoon
);

if(overdue.length > 0){

playAlertSound();

}

}

/* ==========================================
   COUNTERS
========================================== */

function updateCounters(
overdue,
dueSoon
){

const lateReturns =
overdue.length;

const total =
overdue.length +
dueSoon.length;

document.getElementById(
"overdueCount"
).innerHTML =
overdue.length;

document.getElementById(
"dueSoonCount"
).innerHTML =
dueSoon.length;

document.getElementById(
"lateReturnCount"
).innerHTML =
lateReturns;

document.getElementById(
"totalAlerts"
).innerHTML =
total;

const badge =
document.getElementById(
"alertBadge"
);

if(badge){

badge.innerHTML =
total;

}

}

/* ==========================================
   OVERDUE TABLE
========================================== */

function renderOverdueTable(
list
){

const tbody =
document.getElementById(
"overdueTableBody"
);

if(!tbody) return;

if(list.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="6">
No Overdue Rentals
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

list.forEach(
booking=>{

const hours =
Math.floor(
(
new Date() -
new Date(
booking.outTime
)
)
/
3600000
);

tbody.innerHTML +=

`<tr>

<td>
${booking.customerName}
</td>

<td>
${booking.mobileNumber}
</td>

<td>
${booking.bikeNumber}
</td>

<td>
${App.formatDateTime(
booking.outTime
)}
</td>

<td>
${hours} Hours
</td>

<td>

<button
class="primary-btn"
onclick="openAlertActions(${booking.id})">

Actions

</button>

</td>

</tr>`;

});

}

/* ==========================================
   DUE SOON TABLE
========================================== */

function renderDueSoonTable(
list
){

const tbody =
document.getElementById(
"dueSoonTableBody"
);

if(!tbody) return;

if(list.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="6">
No Due Soon Rentals
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

list.forEach(
booking=>{

const remaining =
24 -
Math.floor(
(
new Date() -
new Date(
booking.outTime
)
)
/
3600000
);

tbody.innerHTML +=

`<tr>

<td>
${booking.customerName}
</td>

<td>
${booking.mobileNumber}
</td>

<td>
${booking.bikeNumber}
</td>

<td>
${App.formatDateTime(
booking.outTime
)}
</td>

<td>
${remaining} Hours
</td>

<td>

<button
class="secondary-btn"
onclick="openAlertActions(${booking.id})">

Actions

</button>

</td>

</tr>`;

});

}

/* ==========================================
   ALERT ACTIONS
========================================== */

function openAlertActions(
bookingId
){

selectedBooking =
bookings.find(
booking=>

booking.id ===
bookingId

);

if(!selectedBooking)
return;

document
.getElementById(
"alertModal"
)
.classList.add(
"active"
);

}

/* ==========================================
   SEND REMINDER
========================================== */

async function sendReminder(){

if(!selectedBooking)
return;

const hours =
Math.floor(
(
new Date() -
new Date(
selectedBooking.outTime
)
)
/
3600000
);

const message =

`SS BIKES RENTALS

Dear ${selectedBooking.customerName},

Your rental bike is overdue.

Bike:
${selectedBooking.bikeNumber}

Running Time:
${hours} Hours

Please return the bike immediately.

Address:
Back side, Bus stand,
13-6-759/H .6 PSR Complex,
Near Saravana Bhavan,
Tirupati,
Andhra Pradesh 517501

Contact:
7799699925

Thank You`;

const url =

`https://wa.me/91${selectedBooking.mobileNumber}?text=${encodeURIComponent(message)}`;

window.open(
url,
"_blank"
);

await saveAlertHistory(
selectedBooking,
"Reminder Sent"
);

App.showNotification(
"Reminder Opened",
"success"
);

}

/* ==========================================
   SAVE ALERT HISTORY
========================================== */

async function saveAlertHistory(
booking,
status
){

await DB.addRecord(
"alerts",
{

customerName:
booking.customerName,

mobileNumber:
booking.mobileNumber,

bikeNumber:
booking.bikeNumber,

alertType:
"Overdue Rental",

status,

createdAt:
new Date()
.toISOString()

}
);

alerts =
await DB.getAllRecords(
"alerts"
);

renderAlertHistory();

}

/* ==========================================
   HISTORY TABLE
========================================== */

function renderAlertHistory(){

const tbody =
document.getElementById(
"alertHistoryTable"
);

if(!tbody) return;

if(alerts.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="5">
No Alert History
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

alerts
.sort(
(a,b)=>

new Date(
b.createdAt
)

-

new Date(
a.createdAt
)

)
.slice(0,50)
.forEach(alert=>{

tbody.innerHTML +=

`<tr>

<td>
${App.formatDateTime(
alert.createdAt
)}
</td>

<td>
${alert.customerName}
</td>

<td>
${alert.bikeNumber}
</td>

<td>
${alert.alertType}
</td>

<td>
${alert.status}
</td>

</tr>`;

});

}

/* ==========================================
   ALERT SOUND
========================================== */

function playAlertSound(){

const sound =
document.getElementById(
"alertSound"
);

if(!sound) return;

sound.play()
.catch(()=>{});

}

/* ==========================================
   SEND ALL REMINDERS
========================================== */

async function sendAllReminders(){

const overdueBookings =
bookings.filter(
booking=>{

if(
booking.status !==
"Running"
){

return false;

}

const hours =
(
new Date() -
new Date(
booking.outTime
)
)
/
3600000;

return hours > 24;

}
);

if(
overdueBookings.length === 0
){

App.showNotification(
"No Overdue Rentals",
"success"
);

return;

}

overdueBookings.forEach(
booking=>{

const message =

`SS BIKES RENTALS

Dear ${booking.customerName},

Your rental bike is overdue.

Bike:
${booking.bikeNumber}

Please return immediately.

Contact:
7799699925`;

const url =

`https://wa.me/91${booking.mobileNumber}?text=${encodeURIComponent(message)}`;

window.open(
url,
"_blank"
);

}
);

App.showNotification(
"Reminders Opened",
"success"
);

}

/* ==========================================
   LIVE NOTIFICATIONS
========================================== */

function updateNotificationPanel(){

const panel =
document.getElementById(
"notificationPanel"
);

if(!panel) return;

const running =
bookings.filter(
b=>b.status ===
"Running"
).length;

panel.innerHTML =

`<div class="history-card">

<p>

🚲 Active Rentals:
${running}

</p>

<p>

⚠️ Alerts:
${document.getElementById("totalAlerts")?.innerText || 0}

</p>

<p>

🕒 Last Update:
${new Date().toLocaleTimeString()}

</p>

</div>`;

}

/* ==========================================
   MARK RESOLVED
========================================== */

async function markResolved(){

if(!selectedBooking)
return;

await DB.addRecord(
"alerts",
{

customerName:
selectedBooking.customerName,

mobileNumber:
selectedBooking.mobileNumber,

bikeNumber:
selectedBooking.bikeNumber,

alertType:
"Resolved",

status:
"Closed",

createdAt:
new Date()
.toISOString()

}
);

document
.getElementById(
"alertModal"
)
.classList.remove(
"active"
);

alerts =
await DB.getAllRecords(
"alerts"
);

renderAlertHistory();

App.showNotification(
"Alert Resolved",
"success"
);

}

/* ==========================================
   VIEW BOOKING
========================================== */

function viewBooking(){

if(!selectedBooking)
return;

localStorage.setItem(
"currentBookingId",
selectedBooking.id
);

window.location.href =
"booking.html";

}

/* ==========================================
   BUTTON EVENTS
========================================== */

function attachAlertEvents(){

const closeBtn =
document.getElementById(
"closeAlertModal"
);

const sendBtn =
document.getElementById(
"sendReminderBtn"
);

const viewBtn =
document.getElementById(
"viewBookingBtn"
);

const resolveBtn =
document.getElementById(
"markResolvedBtn"
);

const sendAllBtn =
document.getElementById(
"sendAllRemindersBtn"
);

const playBtn =
document.getElementById(
"playAlertBtn"
);

const refreshBtn =
document.getElementById(
"refreshAlertsBtn"
);

if(closeBtn){

closeBtn.addEventListener(
"click",
()=>{

document
.getElementById(
"alertModal"
)
.classList.remove(
"active"
);

}
);

}

if(sendBtn){

sendBtn.addEventListener(
"click",
sendReminder
);

}

if(viewBtn){

viewBtn.addEventListener(
"click",
viewBooking
);

}

if(resolveBtn){

resolveBtn.addEventListener(
"click",
markResolved
);

}

if(sendAllBtn){

sendAllBtn.addEventListener(
"click",
sendAllReminders
);

}

if(playBtn){

playBtn.addEventListener(
"click",
playAlertSound
);

}

if(refreshBtn){

refreshBtn.addEventListener(
"click",
loadAlertsData
);

}

}

/* ==========================================
   AUTO REFRESH
========================================== */

setInterval(
async ()=>{

await loadAlertsData();

updateNotificationPanel();

},
30000
);

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.openAlertActions =
openAlertActions;

window.sendReminder =
sendReminder;

window.sendAllReminders =
sendAllReminders;

window.markResolved =
markResolved;

window.viewBooking =
viewBooking;

/* ==========================================
   READY
========================================== */

console.log(
"Alerts Engine Ready"
);