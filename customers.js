/* ==========================================
   SS BIKES RENTALS
   CUSTOMER MANAGEMENT
========================================== */

let customers = [];
let invoices = [];
let blacklist = [];

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeCustomers
);

async function initializeCustomers(){

await loadCustomers();

attachSearch();

attachHistoryModal();

}

/* ==========================================
   LOAD DATA
========================================== */

async function loadCustomers(){

customers =
await DB.getAllRecords(
"customers"
);

invoices =
await DB.getAllRecords(
"invoices"
);

blacklist =
await DB.getAllRecords(
"blacklist"
);

renderCustomerTable();

renderStatistics();

}

/* ==========================================
   STATISTICS
========================================== */

function renderStatistics(){

const totalCustomers =
customers.length;

let totalVisits = 0;
let outstanding = 0;

customers.forEach(customer=>{

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
customer.mobileNumber

);

totalVisits +=
customerInvoices.length;

customerInvoices.forEach(
invoice=>{

outstanding +=
Number(
invoice.balance || 0
);

});

});

document.getElementById(
"totalCustomersCount"
).innerHTML =
totalCustomers;

document.getElementById(
"totalVisitsCount"
).innerHTML =
totalVisits;

document.getElementById(
"outstandingAmount"
).innerHTML =
`₹${outstanding}`;

document.getElementById(
"blacklistedCount"
).innerHTML =
blacklist.length;

}

/* ==========================================
   CUSTOMER TABLE
========================================== */

function renderCustomerTable(){

const tbody =
document.getElementById(
"customerTableBody"
);

if(!tbody) return;

if(customers.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="7">
No Customers Found
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

customers.forEach(customer=>{

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
customer.mobileNumber

);

const outstanding =
customerInvoices.reduce(
(sum,item)=>

sum +
Number(
item.balance || 0
),

0
);

tbody.innerHTML +=

`<tr>

<td>

<img
src="${customer.customerPhoto || 'assets/images/default-bike.jpg'}"
width="60"
height="60"
style="
border-radius:50%;
object-fit:cover;
">

</td>

<td>
${customer.customerName || ""}
</td>

<td>
${customer.mobileNumber || ""}
</td>

<td>
${customer.aadhaarNumber || ""}
</td>

<td>
${customerInvoices.length}
</td>

<td>
₹${outstanding}
</td>

<td>

<button
class="secondary-btn"
onclick="viewCustomer('${customer.mobileNumber}')">

View

</button>

<br><br>

<button
class="primary-btn"
onclick="showHistory('${customer.mobileNumber}')">

History

</button>

</td>

</tr>`;

});

}

/* ==========================================
   CUSTOMER PROFILE VIEW
========================================== */

function viewCustomer(
mobileNumber
){

const customer =
customers.find(
c=>

c.mobileNumber ===
mobileNumber

);

if(!customer)
return;

const profile =
document.getElementById(
"customerProfile"
);

if(!profile)
return;

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
mobileNumber

);

const outstanding =
customerInvoices.reduce(
(sum,item)=>

sum +
Number(
item.balance || 0
),

0
);

profile.innerHTML =

`<img
src="${customer.customerPhoto || 'assets/images/default-bike.jpg'}"
alt="Customer">

<div class="customer-info">

<h2>
${customer.customerName}
</h2>

<p>

📱 Mobile:
${customer.mobileNumber}

</p>

<p>

🪪 Aadhaar:
${customer.aadhaarNumber || "-"}

</p>

<p>

🪪 License:
${customer.licenseNumber || "-"}

</p>

<p>

📍 Address:
${customer.address || "-"}

</p>

<p>

🔁 Visits:
${customerInvoices.length}

</p>

<p>

💰 Outstanding:
₹${outstanding}

</p>

</div>`;

}

/* ==========================================
   SEARCH
========================================== */

function attachSearch(){

const nameSearch =
document.getElementById(
"customerSearch"
);

const mobileSearch =
document.getElementById(
"mobileSearch"
);

if(nameSearch){

nameSearch.addEventListener(
"keyup",
filterCustomers
);

}

if(mobileSearch){

mobileSearch.addEventListener(
"keyup",
filterCustomers
);

}

}

function filterCustomers(){

const nameText =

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

const tbody =
document.getElementById(
"customerTableBody"
);

if(!tbody) return;

const filtered =
customers.filter(
customer=>{

const nameMatch =

(customer.customerName || "")
.toLowerCase()
.includes(nameText);

const mobileMatch =

(customer.mobileNumber || "")
.toLowerCase()
.includes(mobileText);

return
nameMatch &&
mobileMatch;

}
);

tbody.innerHTML = "";

if(filtered.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="7">
No Customers Found
</td>
</tr>`;

return;

}

filtered.forEach(customer=>{

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
customer.mobileNumber

);

const outstanding =
customerInvoices.reduce(
(sum,item)=>

sum +
Number(
item.balance || 0
),

0
);

tbody.innerHTML +=

`<tr>

<td>

<img
src="${customer.customerPhoto || 'assets/images/default-bike.jpg'}"
width="60"
height="60"
style="
border-radius:50%;
object-fit:cover;
">

</td>

<td>
${customer.customerName || ""}
</td>

<td>
${customer.mobileNumber || ""}
</td>

<td>
${customer.aadhaarNumber || ""}
</td>

<td>
${customerInvoices.length}
</td>

<td>
₹${outstanding}
</td>

<td>

<button
class="secondary-btn"
onclick="viewCustomer('${customer.mobileNumber}')">

View

</button>

<br><br>

<button
class="primary-btn"
onclick="showHistory('${customer.mobileNumber}')">

History

</button>

</td>

</tr>`;

});

}

/* ==========================================
   HISTORY MODAL
========================================== */

function attachHistoryModal(){

const closeBtn =
document.getElementById(
"closeHistoryModal"
);

const modal =
document.getElementById(
"customerHistoryModal"
);

if(
closeBtn &&
modal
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

function showHistory(
mobileNumber
){

const modal =
document.getElementById(
"customerHistoryModal"
);

const content =
document.getElementById(
"customerHistoryContent"
);

if(
!modal ||
!content
) return;

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
mobileNumber

);

if(
customerInvoices.length === 0
){

content.innerHTML =

"<p>No History Available</p>";

modal.classList.add(
"active"
);

return;

}

content.innerHTML = "";

customerInvoices.forEach(
invoice=>{

content.innerHTML +=

`<div class="history-card">

<p>

Invoice:
${invoice.invoiceNumber || "-"}

</p>

<p>

Date:
${invoice.createdAt || "-"}

</p>

<p>

Total:
₹${invoice.total || 0}

</p>

<p>

Balance:
₹${invoice.balance || 0}

</p>

</div>`;

});

modal.classList.add(
"active"
);

}

/* ==========================================
   OUTSTANDING RECOVERY LIST
========================================== */

function renderOutstandingTable(){

const tbody =
document.getElementById(
"outstandingTableBody"
);

if(!tbody) return;

tbody.innerHTML = "";

const outstandingCustomers = [];

customers.forEach(customer=>{

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
customer.mobileNumber

);

const balance =
customerInvoices.reduce(
(sum,item)=>

sum +
Number(
item.balance || 0
),

0
);

if(balance > 0){

outstandingCustomers.push({

customer,

balance

});

}

});

if(
outstandingCustomers.length === 0
){

tbody.innerHTML =

`<tr>
<td colspan="4">
No Outstanding Balances
</td>
</tr>`;

return;

}

outstandingCustomers.forEach(item=>{

tbody.innerHTML +=

`<tr>

<td>
${item.customer.customerName}
</td>

<td>
${item.customer.mobileNumber}
</td>

<td>
₹${item.balance}
</td>

<td>

<button
class="primary-btn"
onclick="sendRecoveryMessage('${item.customer.mobileNumber}')">

WhatsApp

</button>

</td>

</tr>`;

});

}

/* ==========================================
   WHATSAPP RECOVERY MESSAGE
========================================== */

function sendRecoveryMessage(
mobileNumber
){

const customer =
customers.find(
c=>

c.mobileNumber ===
mobileNumber

);

if(!customer)
return;

const customerInvoices =
invoices.filter(
invoice=>

invoice.mobileNumber ===
mobileNumber

);

const balance =
customerInvoices.reduce(
(sum,item)=>

sum +
Number(
item.balance || 0
),

0
);

const message =

`SS BIKES RENTALS

Dear ${customer.customerName},

Our records show an outstanding balance of ₹${balance}.

Please clear the pending amount at the earliest.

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

`https://wa.me/91${mobileNumber}?text=${encodeURIComponent(message)}`;

window.open(
url,
"_blank"
);

}

/* ==========================================
   AUTO REFRESH
========================================== */

async function refreshCustomers(){

customers =
await DB.getAllRecords(
"customers"
);

invoices =
await DB.getAllRecords(
"invoices"
);

blacklist =
await DB.getAllRecords(
"blacklist"
);

renderCustomerTable();

renderStatistics();

renderOutstandingTable();

}

setInterval(
refreshCustomers,
60000
);

/* ==========================================
   INITIAL OUTSTANDING LOAD
========================================== */

document.addEventListener(
"DOMContentLoaded",
()=>{

setTimeout(()=>{

renderOutstandingTable();

},1000);

});

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.viewCustomer =
viewCustomer;

window.showHistory =
showHistory;

window.sendRecoveryMessage =
sendRecoveryMessage;

/* ==========================================
   PAGE READY
========================================== */

console.log(
"Customer Management Ready"
);