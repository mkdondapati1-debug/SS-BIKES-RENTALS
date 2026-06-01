/* ==========================================
   SS BIKES RENTALS
   DASHBOARD ENGINE
========================================== */

let dailyChart = null;
let weeklyChart = null;
let monthlyChart = null;

/* ==========================================
   START DASHBOARD
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeDashboard
);

async function initializeDashboard(){

try{

await loadDashboardStats();

await loadActiveRentals();

await loadRecentBookings();

await loadCharts();

setInterval(
refreshDashboard,
30000
);

}
catch(error){

console.error(
"Dashboard Error",
error
);

}

}

/* ==========================================
   REFRESH
========================================== */

async function refreshDashboard(){

await loadDashboardStats();

await loadActiveRentals();

await loadRecentBookings();

}

/* ==========================================
   DASHBOARD STATS
========================================== */

async function loadDashboardStats(){

const bikes =
await DB.getAllRecords(
"bikes"
);

const customers =
await DB.getAllRecords(
"customers"
);

const bookings =
await DB.getAllRecords(
"bookings"
);

const earnings =
await DB.getAllRecords(
"earnings"
);

const today =
new Date()
.toDateString();

const todayBookings =
bookings.filter(
b=>{

return new Date(
b.createdAt
).toDateString() === today;

}
);

const todayRevenue =
earnings
.filter(e=>{

return new Date(
e.date || e.createdAt
).toDateString() === today;

})
.reduce(
(sum,item)=>

sum +
Number(
item.amount || 0
),

0
);

const availableBikes =
bikes.filter(
b=>b.status ===
"Available"
).length;

const bookedBikes =
bikes.filter(
b=>b.status ===
"Booked"
).length;

const runningRentals =
bookings.filter(
b=>b.status ===
"Running"
).length;

let lateReturns = 0;

bookings.forEach(
booking=>{

if(
booking.status !==
"Running"
) return;

const outTime =
new Date(
booking.outTime
);

const hours =
(
Date.now()
-
outTime.getTime()
)
/
(1000*60*60);

if(hours > 24){

lateReturns++;

}

}
);

updateElement(
"todayBookings",
todayBookings.length
);

updateElement(
"todayEarnings",
`₹${todayRevenue}`
);

updateElement(
"runningBikes",
runningRentals
);

updateElement(
"availableBikes",
availableBikes
);

updateElement(
"bookedBikes",
bookedBikes
);

updateElement(
"lateReturns",
lateReturns
);

updateElement(
"totalCustomers",
customers.length
);

updateElement(
"totalBikes",
bikes.length
);

}

/* ==========================================
   ACTIVE RENTALS
========================================== */

async function loadActiveRentals(){

const bookings =
await DB.getAllRecords(
"bookings"
);

const active =
bookings.filter(
b=>b.status ===
"Running"
);

const table =
document.getElementById(
"activeRentalsTable"
);

if(!table) return;

if(active.length === 0){

table.innerHTML =

`<tr>
<td colspan="6">
No Active Rentals
</td>
</tr>`;

return;

}

table.innerHTML = "";

active.forEach(
booking=>{

const duration =
calculateDuration(
booking.outTime
);

table.innerHTML +=

`<tr>

<td>
${booking.customerName}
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
${duration}
</td>

<td>

<span class="timer-badge">

Running

</span>

</td>

<td>

<button
class="primary-btn"
onclick="openInvoice(${booking.id})">

IN

</button>

</td>

</tr>`;

}
);

}

/* ==========================================
   RECENT BOOKINGS
========================================== */

async function loadRecentBookings(){

const bookings =
await DB.getAllRecords(
"bookings"
);

const table =
document.getElementById(
"recentBookingsTable"
);

if(!table) return;

const recent =
bookings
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
.slice(0,10);

if(recent.length === 0){

table.innerHTML =

`<tr>
<td colspan="5">
No Records Found
</td>
</tr>`;

return;

}

table.innerHTML = "";

recent.forEach(item=>{

table.innerHTML +=

`<tr>

<td>
${item.customerName}
</td>

<td>
${item.bikeNumber}
</td>

<td>
${App.formatDate(
item.createdAt
)}
</td>

<td>
₹${item.total || 0}
</td>

<td>
${item.status}
</td>

</tr>`;

});

}

/* ==========================================
   CHARTS
========================================== */

async function loadCharts(){

const earnings =
await DB.getAllRecords(
"earnings"
);

loadDailyChart(
earnings
);

loadWeeklyChart(
earnings
);

loadMonthlyChart(
earnings
);

}

function loadDailyChart(
earnings
){

const canvas =
document.getElementById(
"dailyChart"
);

if(!canvas) return;

const labels = [];
const values = [];

for(let i=6;i>=0;i--){

const d =
new Date();

d.setDate(
d.getDate()-i
);

labels.push(

d.toLocaleDateString(
"en-IN",
{
day:"2-digit",
month:"short"
}
)

);

const total =
earnings
.filter(e=>{

const date =
new Date(
e.date ||
e.createdAt
);

return date.toDateString()
=== d.toDateString();

})
.reduce(
(sum,e)=>

sum +
Number(
e.amount || 0
),

0
);

values.push(total);

}

if(dailyChart){

dailyChart.destroy();

}

dailyChart =
new Chart(
canvas,
{

type:"bar",

data:{

labels,

datasets:[{

label:
"Daily Earnings",

data:values

}]

},

options:{

responsive:true,

maintainAspectRatio:false

}

}

);

}

/* ==========================================
   WEEKLY CHART
========================================== */

function loadWeeklyChart(
earnings
){

const canvas =
document.getElementById(
"weeklyChart"
);

if(!canvas) return;

const labels = [];
const values = [];

for(let i=3;i>=0;i--){

labels.push(
`Week ${4-i}`
);

const start =
new Date();

start.setDate(
start.getDate()
-
(i*7)
);

const end =
new Date(start);

end.setDate(
end.getDate()+7
);

const total =
earnings
.filter(e=>{

const d =
new Date(
e.date ||
e.createdAt
);

return d >= start &&
d <= end;

})
.reduce(
(sum,e)=>

sum +
Number(
e.amount || 0
),

0
);

values.push(total);

}

if(weeklyChart){

weeklyChart.destroy();

}

weeklyChart =
new Chart(
canvas,
{

type:"line",

data:{

labels,

datasets:[{

label:
"Weekly Earnings",

data:values

}]

},

options:{

responsive:true,

maintainAspectRatio:false

}

}

);

}

/* ==========================================
   MONTHLY CHART
========================================== */

function loadMonthlyChart(
earnings
){

const canvas =
document.getElementById(
"monthlyChart"
);

if(!canvas) return;

const labels = [];
const values = [];

for(let i=5;i>=0;i--){

const d =
new Date();

d.setMonth(
d.getMonth()-i
);

labels.push(

d.toLocaleDateString(
"en-IN",
{
month:"short"
}
)

);

const total =
earnings
.filter(e=>{

const date =
new Date(
e.date ||
e.createdAt
);

return

date.getMonth()
=== d.getMonth()

&&

date.getFullYear()
=== d.getFullYear();

})
.reduce(
(sum,e)=>

sum +
Number(
e.amount || 0
),

0
);

values.push(total);

}

if(monthlyChart){

monthlyChart.destroy();

}

monthlyChart =
new Chart(
canvas,
{

type:"line",

data:{

labels,

datasets:[{

label:
"Monthly Earnings",

data:values

}]

},

options:{

responsive:true,

maintainAspectRatio:false

}

}

);

}

/* ==========================================
   DURATION
========================================== */

function calculateDuration(
outTime
){

const start =
new Date(outTime);

const now =
new Date();

const diff =
now - start;

const days =
Math.floor(
diff /
86400000
);

const hours =
Math.floor(
(diff % 86400000)
/
3600000
);

const mins =
Math.floor(
(diff % 3600000)
/
60000
);

return

`${days}D ${hours}H ${mins}M`;

}

/* ==========================================
   OPEN INVOICE
========================================== */

function openInvoice(
bookingId
){

localStorage.setItem(

"currentBookingId",

bookingId

);

window.location.href =
"invoice.html";

}

/* ==========================================
   HELPERS
========================================== */

function updateElement(
id,
value
){

const el =
document.getElementById(
id
);

if(el){

el.innerHTML =
value;

}

}

/* ==========================================
   AUTO REFRESH CHARTS
========================================== */

setInterval(
async ()=>{

await loadCharts();

},
60000
);

console.log(
"Dashboard Loaded"
);