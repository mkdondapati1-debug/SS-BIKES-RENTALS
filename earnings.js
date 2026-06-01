/* ==========================================
   SS BIKES RENTALS
   EARNINGS ENGINE
========================================== */

let earnings = [];
let invoices = [];

let dailyChart = null;
let monthlyChart = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeEarnings
);

async function initializeEarnings(){

await loadData();

attachEvents();

}

/* ==========================================
   LOAD DATA
========================================== */

async function loadData(){

earnings =
await DB.getAllRecords(
"earnings"
);

invoices =
await DB.getAllRecords(
"invoices"
);

renderSummary();

renderTable(
earnings
);

renderCharts();

renderPerformance();

}

/* ==========================================
   SUMMARY
========================================== */

function renderSummary(){

const today =
new Date();

let todayTotal = 0;
let weeklyTotal = 0;
let monthlyTotal = 0;
let totalRevenue = 0;

earnings.forEach(item=>{

const amount =
Number(
item.amount || 0
);

const date =
new Date(
item.date ||
item.createdAt
);

totalRevenue += amount;

if(
date.toDateString() ===
today.toDateString()
){

todayTotal += amount;

}

const diffDays =
Math.floor(
(today - date)
/
(1000*60*60*24)
);

if(diffDays <= 7){

weeklyTotal += amount;

}

if(

date.getMonth() ===
today.getMonth()

&&

date.getFullYear() ===
today.getFullYear()

){

monthlyTotal += amount;

}

});

document.getElementById(
"todayEarnings"
).innerHTML =
`₹${todayTotal}`;

document.getElementById(
"weeklyEarnings"
).innerHTML =
`₹${weeklyTotal}`;

document.getElementById(
"monthlyEarnings"
).innerHTML =
`₹${monthlyTotal}`;

document.getElementById(
"totalRevenue"
).innerHTML =
`₹${totalRevenue}`;

}

/* ==========================================
   TABLE
========================================== */

function renderTable(
records
){

const tbody =
document.getElementById(
"earningsTableBody"
);

if(!tbody) return;

if(records.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="6">
No Earnings Records Found
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

records.forEach(record=>{

const invoice =
invoices.find(
i=>

i.invoiceNumber ===
record.invoiceNumber

);

tbody.innerHTML +=

`<tr>

<td>
${App.formatDate(
record.date ||
record.createdAt
)}
</td>

<td>
${record.invoiceNumber || "-"}
</td>

<td>
${invoice?.customerName || "-"}
</td>

<td>
${invoice?.bikeNumber || "-"}
</td>

<td>
₹${record.amount}
</td>

<td>

PAID

</td>

</tr>`;

});

}

/* ==========================================
   CHARTS
========================================== */

function renderCharts(){

renderDailyChart();

renderMonthlyChart();

}

/* ==========================================
   DAILY CHART
========================================== */

function renderDailyChart(){

const canvas =
document.getElementById(
"dailyEarningsChart"
);

if(!canvas) return;

const labels = [];
const values = [];

for(let i=6;i>=0;i--){

const date =
new Date();

date.setDate(
date.getDate()-i
);

labels.push(

date.toLocaleDateString(
"en-IN",
{
day:"2-digit",
month:"short"
}
)

);

const total =
earnings
.filter(item=>{

const d =
new Date(
item.date ||
item.createdAt
);

return

d.toDateString()
=== date.toDateString();

})
.reduce(
(sum,item)=>

sum +
Number(
item.amount || 0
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
   MONTHLY CHART
========================================== */

function renderMonthlyChart(){

const canvas =
document.getElementById(
"monthlyEarningsChart"
);

if(!canvas) return;

const labels = [];
const values = [];

for(let i=5;i>=0;i--){

const month =
new Date();

month.setMonth(
month.getMonth()-i
);

labels.push(

month.toLocaleDateString(
"en-IN",
{
month:"short"
}
)

);

const total =
earnings
.filter(item=>{

const d =
new Date(
item.date ||
item.createdAt
);

return

d.getMonth()
=== month.getMonth()

&&

d.getFullYear()
=== month.getFullYear();

})
.reduce(
(sum,item)=>

sum +
Number(
item.amount || 0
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
   PERFORMANCE ANALYTICS
========================================== */

function renderPerformance(){

let highest = 0;

let totalRevenue = 0;

earnings.forEach(item=>{

const amount =
Number(
item.amount || 0
);

totalRevenue += amount;

if(amount > highest){

highest = amount;

}

});

const avg =

earnings.length

?

Math.round(
totalRevenue /
earnings.length
)

:

0;

document.getElementById(
"highestCollection"
).innerHTML =
`₹${highest}`;

document.getElementById(
"averageIncome"
).innerHTML =
`₹${avg}`;

document.getElementById(
"totalTransactions"
).innerHTML =
earnings.length;

}

/* ==========================================
   FILTER BY DATE RANGE
========================================== */

function attachEvents(){

const filterBtn =
document.getElementById(
"filterBtn"
);

if(filterBtn){

filterBtn.addEventListener(
"click",
filterByDate
);

}

}

function filterByDate(){

const fromDate =
document.getElementById(
"fromDate"
).value;

const toDate =
document.getElementById(
"toDate"
).value;

if(
!fromDate ||
!toDate
){

renderTable(
earnings
);

return;

}

const from =
new Date(
fromDate
);

const to =
new Date(
toDate
);

to.setHours(
23,59,59,999
);

const filtered =
earnings.filter(item=>{

const d =
new Date(
item.date ||
item.createdAt
);

return d >= from && d <= to;

});

renderTable(
filtered
);

}

/* ==========================================
   CSV EXPORT
========================================== */

function exportCSV(){

let csv =

"Date,Invoice No,Customer,Bike,Amount\n";

earnings.forEach(record=>{

const invoice =
invoices.find(
i=>

i.invoiceNumber ===
record.invoiceNumber

);

csv +=

`${App.formatDate(
record.date ||
record.createdAt
)},`

+

`${record.invoiceNumber || ""},`

+

`${invoice?.customerName || ""},`

+

`${invoice?.bikeNumber || ""},`

+

`${record.amount || 0}\n`;

});

const blob =
new Blob(
[csv],
{
type:"text/csv"
}
);

const url =
URL.createObjectURL(
blob
);

const a =
document.createElement(
"a"
);

a.href = url;

a.download =
"earnings-report.csv";

a.click();

URL.revokeObjectURL(
url
);

App.showNotification(
"CSV Exported",
"success"
);

}

/* ==========================================
   EXCEL EXPORT
========================================== */

function exportExcel(){

let content =

"Date\tInvoice\tCustomer\tBike\tAmount\n";

earnings.forEach(record=>{

const invoice =
invoices.find(
i=>

i.invoiceNumber ===
record.invoiceNumber

);

content +=

`${App.formatDate(
record.date ||
record.createdAt
)}\t`

+

`${record.invoiceNumber || ""}\t`

+

`${invoice?.customerName || ""}\t`

+

`${invoice?.bikeNumber || ""}\t`

+

`${record.amount || 0}\n`;

});

const blob =
new Blob(
[content],
{
type:
"application/vnd.ms-excel"
}
);

const url =
URL.createObjectURL(
blob
);

const a =
document.createElement(
"a"
);

a.href = url;

a.download =
"earnings-report.xls";

a.click();

URL.revokeObjectURL(
url
);

App.showNotification(
"Excel Exported",
"success"
);

}

/* ==========================================
   PRINT REPORT
========================================== */

function printReport(){

window.print();

}

/* ==========================================
   BUTTON EVENTS
========================================== */

document.addEventListener(
"DOMContentLoaded",
()=>{

const csvBtn =
document.getElementById(
"exportCSVBtn"
);

const excelBtn =
document.getElementById(
"exportExcelBtn"
);

const printBtn =
document.getElementById(
"printReportBtn"
);

if(csvBtn){

csvBtn.addEventListener(
"click",
exportCSV
);

}

if(excelBtn){

excelBtn.addEventListener(
"click",
exportExcel
);

}

if(printBtn){

printBtn.addEventListener(
"click",
printReport
);

}

});

/* ==========================================
   AUTO REFRESH
========================================== */

setInterval(
async ()=>{

await loadData();

},
60000
);

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.exportCSV =
exportCSV;

window.exportExcel =
exportExcel;

window.printReport =
printReport;

window.filterByDate =
filterByDate;

/* ==========================================
   READY
========================================== */

console.log(
"Earnings Engine Ready"
);