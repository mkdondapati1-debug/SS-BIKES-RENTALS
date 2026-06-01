/* ==========================================
   SS BIKES RENTALS
   INVOICE SEARCH ENGINE
========================================== */

let invoices = [];
let selectedInvoice = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeInvoiceSearch
);

async function initializeInvoiceSearch(){

await loadInvoices();

attachSearchEvents();

attachModalEvents();

}

/* ==========================================
   LOAD INVOICES
========================================== */

async function loadInvoices(){

invoices =
await DB.getAllRecords(
"invoices"
);

renderStatistics();

renderInvoiceTable(
invoices
);

}

/* ==========================================
   STATISTICS
========================================== */

function renderStatistics(){

const totalInvoices =
invoices.length;

const totalRevenue =
invoices.reduce(
(sum,item)=>

sum +
Number(
item.total || 0
),

0
);

const outstanding =
invoices.reduce(
(sum,item)=>

sum +
Number(
item.balance || 0
),

0
);

document.getElementById(
"totalInvoices"
).innerHTML =
totalInvoices;

document.getElementById(
"totalRevenue"
).innerHTML =
`₹${totalRevenue}`;

document.getElementById(
"totalOutstanding"
).innerHTML =
`₹${outstanding}`;

}

/* ==========================================
   TABLE
========================================== */

function renderInvoiceTable(
list
){

const tbody =
document.getElementById(
"invoiceTableBody"
);

if(!tbody) return;

if(list.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="7">
No Invoices Found
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

list.forEach(invoice=>{

tbody.innerHTML +=

`<tr>

<td>
${invoice.invoiceNumber}
</td>

<td>
${invoice.customerName}
</td>

<td>
${invoice.mobileNumber}
</td>

<td>
${App.formatDate(
invoice.createdAt
)}
</td>

<td>
₹${invoice.total}
</td>

<td>
₹${invoice.balance}
</td>

<td>

<button
class="secondary-btn"
onclick="openInvoiceActions(${invoice.id})">

Actions

</button>

</td>

</tr>`;

});

}

/* ==========================================
   SEARCH EVENTS
========================================== */

function attachSearchEvents(){

const invoiceSearch =
document.getElementById(
"invoiceSearch"
);

const customerSearch =
document.getElementById(
"customerSearch"
);

const mobileSearch =
document.getElementById(
"mobileSearch"
);

[
invoiceSearch,
customerSearch,
mobileSearch
].forEach(input=>{

if(!input) return;

input.addEventListener(
"keyup",
filterInvoices
);

});

}

/* ==========================================
   FILTER
========================================== */

function filterInvoices(){

const invoiceText =

document.getElementById(
"invoiceSearch"
)?.value
.toLowerCase()

||

"";

const customerText =

document.getElementById(
"customerSearch"
)?.value
.toLowerCase()

||

"";

const mobileText =

document.getElementById(
"mobileSearch"
)?.value
.toLowerCase()

||

"";

const filtered =
invoices.filter(
invoice=>{

const invoiceMatch =

(invoice.invoiceNumber || "")
.toLowerCase()
.includes(invoiceText);

const customerMatch =

(invoice.customerName || "")
.toLowerCase()
.includes(customerText);

const mobileMatch =

(invoice.mobileNumber || "")
.toLowerCase()
.includes(mobileText);

return

invoiceMatch

&&

customerMatch

&&

mobileMatch;

}
);

renderInvoiceTable(
filtered
);

}

/* ==========================================
   ACTION MODAL
========================================== */

function attachModalEvents(){

const modal =
document.getElementById(
"invoiceModal"
);

const closeBtn =
document.getElementById(
"closeInvoiceModal"
);

if(
modal &&
closeBtn
){

closeBtn.addEventListener(
"click",
()=>{

modal.classList.remove(
"active"
);

}
);

}

}

function openInvoiceActions(
invoiceId
){

selectedInvoice =
invoices.find(
invoice=>

invoice.id ===
invoiceId

);

if(!selectedInvoice)
return;

renderPreview(
selectedInvoice
);

document
.getElementById(
"invoiceModal"
)
.classList.add(
"active"
);

}

/* ==========================================
   PREVIEW
========================================== */

function renderPreview(
invoice
){

const preview =
document.getElementById(
"invoicePreview"
);

if(!preview) return;

preview.innerHTML =

`<div class="history-card">

<h3>

${invoice.invoiceNumber}

</h3>

<p>

Customer:
${invoice.customerName}

</p>

<p>

Mobile:
${invoice.mobileNumber}

</p>

<p>

Bike:
${invoice.bikeNumber}

</p>

<p>

Rent:
₹${invoice.rent}

</p>

<p>

Late Charges:
₹${invoice.lateCharges}

</p>

<p>

Total:
₹${invoice.total}

</p>

<p>

Balance:
₹${invoice.balance}

</p>

<p>

Date:
${App.formatDateTime(
invoice.createdAt
)}

</p>

</div>`;

}

/* ==========================================
   VIEW INVOICE
========================================== */

function viewInvoice(){

if(!selectedInvoice)
return;

localStorage.setItem(
"selectedInvoiceId",
selectedInvoice.id
);

window.location.href =
"invoice.html";

}

/* ==========================================
   REPRINT INVOICE
========================================== */

function reprintInvoice(){

if(!selectedInvoice)
return;

const printWindow =
window.open(
"",
"_blank"
);

printWindow.document.write(

`<html>

<head>

<title>

${selectedInvoice.invoiceNumber}

</title>

</head>

<body>

<h1>

SS BIKES RENTALS

</h1>

<hr>

<p>

Invoice:
${selectedInvoice.invoiceNumber}

</p>

<p>

Customer:
${selectedInvoice.customerName}

</p>

<p>

Mobile:
${selectedInvoice.mobileNumber}

</p>

<p>

Bike:
${selectedInvoice.bikeNumber}

</p>

<p>

Total:
₹${selectedInvoice.total}

</p>

<p>

Date:
${App.formatDateTime(
selectedInvoice.createdAt
)}

</p>

</body>

</html>`

);

printWindow.document.close();

printWindow.print();

}

/* ==========================================
   PDF DOWNLOAD
========================================== */

function downloadInvoicePDF(){

if(!selectedInvoice)
return;

const content =

`Invoice:
${selectedInvoice.invoiceNumber}

Customer:
${selectedInvoice.customerName}

Mobile:
${selectedInvoice.mobileNumber}

Bike:
${selectedInvoice.bikeNumber}

Total:
₹${selectedInvoice.total}`;

const blob =
new Blob(
[content],
{
type:"text/plain"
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

`${selectedInvoice.invoiceNumber}.txt`;

a.click();

URL.revokeObjectURL(
url
);

}

/* ==========================================
   WHATSAPP SHARE
========================================== */

function shareInvoiceWhatsApp(){

if(!selectedInvoice)
return;

const phone =
selectedInvoice.mobileNumber;

const message =

`SS BIKES RENTALS

Invoice:
${selectedInvoice.invoiceNumber}

Customer:
${selectedInvoice.customerName}

Bike:
${selectedInvoice.bikeNumber}

Total:
₹${selectedInvoice.total}

Thank You`;

const url =

`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;

window.open(
url,
"_blank"
);

}

/* ==========================================
   BUTTON EVENTS
========================================== */

document.addEventListener(
"DOMContentLoaded",
()=>{

const viewBtn =
document.getElementById(
"viewInvoiceBtn"
);

const reprintBtn =
document.getElementById(
"reprintInvoiceBtn"
);

const pdfBtn =
document.getElementById(
"pdfInvoiceBtn"
);

const whatsappBtn =
document.getElementById(
"whatsappInvoiceBtn"
);

if(viewBtn){

viewBtn.addEventListener(
"click",
viewInvoice
);

}

if(reprintBtn){

reprintBtn.addEventListener(
"click",
reprintInvoice
);

}

if(pdfBtn){

pdfBtn.addEventListener(
"click",
downloadInvoicePDF
);

}

if(whatsappBtn){

whatsappBtn.addEventListener(
"click",
shareInvoiceWhatsApp
);

}

});

/* ==========================================
   AUTO REFRESH
========================================== */

setInterval(
async ()=>{

await loadInvoices();

},
60000
);

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.openInvoiceActions =
openInvoiceActions;

window.viewInvoice =
viewInvoice;

window.reprintInvoice =
reprintInvoice;

window.downloadInvoicePDF =
downloadInvoicePDF;

window.shareInvoiceWhatsApp =
shareInvoiceWhatsApp;

/* ==========================================
   READY
========================================== */

console.log(
"Invoice Search Ready"
);