/* ==========================================
   SS BIKES RENTALS
   BOOKING ENGINE
========================================== */

let availableBikes = [];
let currentSettings = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeBooking
);

async function initializeBooking(){

await loadSettings();

await loadAvailableBikes();

await loadActiveBookings();

attachBookingForm();

attachCustomerLookup();

attachPhotoPreview();

attachPricingEvents();

}

/* ==========================================
   SETTINGS
========================================== */

async function loadSettings(){

const settings =
await DB.getAllRecords(
"settings"
);

currentSettings =
settings[0] || {

hourlyRate:100,
gearBikeRate:800,
nonGearBikeRate:500

};

}

/* ==========================================
   LOAD AVAILABLE BIKES
========================================== */

async function loadAvailableBikes(){

const bikes =
await DB.getAllRecords(
"bikes"
);

availableBikes =
bikes.filter(
bike=>

bike.bikeStatus ===
"Available"

);

const select =
document.getElementById(
"bikeSelect"
);

if(!select) return;

select.innerHTML =

`<option value="">
Select Bike
</option>`;

availableBikes.forEach(
bike=>{

select.innerHTML +=

`<option value="${bike.id}">

${bike.bikeNumber}
-
${bike.bikeName}

(
${bike.gearType}
)

</option>`;

});

}

/* ==========================================
   PRICE CALCULATION
========================================== */

function attachPricingEvents(){

const rentalType =
document.getElementById(
"rentalType"
);

const bikeSelect =
document.getElementById(
"bikeSelect"
);

if(rentalType){

rentalType.addEventListener(
"change",
calculateEstimate
);

}

if(bikeSelect){

bikeSelect.addEventListener(
"change",
calculateEstimate
);

}

}

function calculateEstimate(){

const bikeId =
document.getElementById(
"bikeSelect"
).value;

const rentalType =
document.getElementById(
"rentalType"
).value;

const output =
document.getElementById(
"estimatedRent"
);

if(!bikeId){

output.value = "";
return;

}

const bike =
availableBikes.find(
b=>String(b.id)
=== String(bikeId)
);

if(!bike){

output.value = "";
return;

}

let amount = 0;

if(
rentalType === "Hourly"
){

amount =
currentSettings.hourlyRate;

}
else{

amount =

bike.gearType ===
"Gear"

?

currentSettings.gearBikeRate

:

currentSettings.nonGearBikeRate;

}

output.value =
`₹${amount}`;

}

/* ==========================================
   CUSTOMER LOOKUP
========================================== */

function attachCustomerLookup(){

const mobile =
document.getElementById(
"mobileNumber"
);

if(!mobile) return;

mobile.addEventListener(
"keyup",
lookupCustomer
);

mobile.addEventListener(
"change",
lookupCustomer
);

}

/* ==========================================
   LOOKUP CUSTOMER
========================================== */

async function lookupCustomer(){

const mobileNumber =
document.getElementById(
"mobileNumber"
).value.trim();

if(
mobileNumber.length < 10
) return;

await checkBlacklist(
mobileNumber
);

const customers =
await DB.getAllRecords(
"customers"
);

const customer =
customers.find(
c=>

c.mobileNumber ===
mobileNumber

);

if(customer){

fillCustomerData(
customer
);

}

await renderCustomerHistory(
mobileNumber
);

}

/* ==========================================
   AUTO FILL CUSTOMER
========================================== */

function fillCustomerData(
customer
){

document.getElementById(
"customerName"
).value =
customer.customerName || "";

document.getElementById(
"alternativeNumber"
).value =
customer.alternativeNumber || "";

document.getElementById(
"address"
).value =
customer.address || "";

document.getElementById(
"aadhaarNumber"
).value =
customer.aadhaarNumber || "";

document.getElementById(
"licenseNumber"
).value =
customer.licenseNumber || "";

}

/* ==========================================
   CUSTOMER HISTORY
========================================== */

async function renderCustomerHistory(
mobileNumber
){

const container =
document.getElementById(
"customerHistoryContainer"
);

if(!container) return;

const bookings =
await DB.getAllRecords(
"bookings"
);

const invoices =
await DB.getAllRecords(
"invoices"
);

const customerBookings =
bookings.filter(
b=>

b.mobileNumber ===
mobileNumber

);

const customerInvoices =
invoices.filter(
i=>

i.mobileNumber ===
mobileNumber

);

let outstanding = 0;

customerInvoices.forEach(
invoice=>{

outstanding +=
Number(
invoice.balance || 0
);

});

const lastRental =

customerBookings.length > 0

?

customerBookings[
customerBookings.length - 1
]

.createdAt

:

"Never";

container.innerHTML =

`<div class="history-card">

<p>

<b>Total Visits:</b>

${customerBookings.length}

</p>

<p>

<b>Invoices:</b>

${customerInvoices.length}

</p>

<p>

<b>Outstanding:</b>

₹${outstanding}

</p>

<p>

<b>Last Rental:</b>

${lastRental}

</p>

</div>`;

}

/* ==========================================
   BLACKLIST CHECK
========================================== */

async function checkBlacklist(
mobileNumber
){

const blacklist =
await DB.getAllRecords(
"blacklist"
);

const aadhaar =
document.getElementById(
"aadhaarNumber"
)?.value
.trim();

const blocked =
blacklist.find(
item=>

item.mobileNumber ===
mobileNumber

||

(
aadhaar &&
item.aadhaarNumber ===
aadhaar
)

);

const warning =
document.getElementById(
"blacklistWarning"
);

const reason =
document.getElementById(
"blacklistReason"
);

if(blocked){

warning.style.display =
"block";

reason.innerHTML =

`<p>
Reason:
${blocked.reason || "N/A"}
</p>`;

return true;

}

warning.style.display =
"none";

return false;

}

/* ==========================================
   PHOTO PREVIEW
========================================== */

function attachPhotoPreview(){

setupPreview(
"customerPhoto",
"customerPreview"
);

setupPreview(
"aadhaarPhoto",
"aadhaarPreview"
);

setupPreview(
"licensePhoto",
"licensePreview"
);

}

function setupPreview(
inputId,
previewId
){

const input =
document.getElementById(
inputId
);

const preview =
document.getElementById(
previewId
);

if(
!input ||
!preview
) return;

input.addEventListener(
"change",
async ()=>{

const file =
input.files[0];

if(!file)
return;

const image =
await App.compressImage(
file
);

preview.src =
image;

}
);

}

/* ==========================================
   BOOKING FORM
========================================== */

function attachBookingForm(){

const form =
document.getElementById(
"bookingForm"
);

if(!form) return;

form.addEventListener(
"submit",
createBooking
);

}

/* ==========================================
   CREATE BOOKING (OUT)
========================================== */

async function createBooking(e){

e.preventDefault();

const mobileNumber =
document.getElementById(
"mobileNumber"
).value.trim();

const blocked =
await checkBlacklist(
mobileNumber
);

if(blocked){

App.showNotification(
"Blacklisted Customer",
"error"
);

return;

}

const bikeId =
document.getElementById(
"bikeSelect"
).value;

if(!bikeId){

App.showNotification(
"Select Bike",
"error"
);

return;

}

const bike =
availableBikes.find(
b=>String(b.id)
=== String(bikeId)
);

let customerPhoto = "";
let aadhaarPhoto = "";
let licensePhoto = "";

const customerFile =
document.getElementById(
"customerPhoto"
).files[0];

const aadhaarFile =
document.getElementById(
"aadhaarPhoto"
).files[0];

const licenseFile =
document.getElementById(
"licensePhoto"
).files[0];

if(customerFile){

customerPhoto =
await App.compressImage(
customerFile
);

}

if(aadhaarFile){

aadhaarPhoto =
await App.compressImage(
aadhaarFile
);

}

if(licenseFile){

licensePhoto =
await App.compressImage(
licenseFile
);

}

const customer = {

customerName:
document.getElementById(
"customerName"
).value,

mobileNumber,

alternativeNumber:
document.getElementById(
"alternativeNumber"
).value,

address:
document.getElementById(
"address"
).value,

aadhaarNumber:
document.getElementById(
"aadhaarNumber"
).value,

licenseNumber:
document.getElementById(
"licenseNumber"
).value,

customerPhoto,

aadhaarPhoto,

licensePhoto

};

await DB.addRecord(
"customers",
customer
);

const booking = {

customerName:
customer.customerName,

mobileNumber,

alternativeNumber:
customer.alternativeNumber,

bikeId:
bike.id,

bikeNumber:
bike.bikeNumber,

bikeName:
bike.bikeName,

gearType:
bike.gearType,

rentalType:
document.getElementById(
"rentalType"
).value,

advance:
Number(
document.getElementById(
"advanceAmount"
).value
|| 0
),

outTime:
new Date()
.toISOString(),

status:
"Running"

};

await DB.addRecord(
"bookings",
booking
);

bike.bikeStatus =
"Booked";

await DB.updateRecord(
"bikes",
bike
);

await sendWhatsApp(
booking
);

App.showNotification(
"Bike OUT Successful",
"success"
);

document.getElementById(
"bookingForm"
).reset();

await loadAvailableBikes();

await loadActiveBookings();

}

/* ==========================================
   WHATSAPP MESSAGE
========================================== */

async function sendWhatsApp(
booking
){

const phone =

booking.mobileNumber

||

booking.alternativeNumber

||

"";

const message =

`SS BIKES RENTALS

Customer:
${booking.customerName}

Bike:
${booking.bikeNumber}

OUT Time:
${new Date(
booking.outTime
).toLocaleString()}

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

`https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;

window.open(
url,
"_blank"
);

}

/* ==========================================
   ACTIVE BOOKINGS
========================================== */

async function loadActiveBookings(){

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
"activeBookingsTable"
);

if(!table) return;

if(active.length === 0){

table.innerHTML =

`<tr>
<td colspan="5">
No Active Rentals
</td>
</tr>`;

return;

}

table.innerHTML = "";

active.forEach(
booking=>{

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
${runningDuration(
booking.outTime
)}
</td>

<td>

<button
class="primary-btn"
onclick="openInvoice(${booking.id})">

IN

</button>

</td>

</tr>`;

});

}

/* ==========================================
   DURATION
========================================== */

function runningDuration(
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
diff / 86400000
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
   INVOICE REDIRECT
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
   AUTO REFRESH
========================================== */

setInterval(
async ()=>{

await loadActiveBookings();

},
30000
);

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.openInvoice =
openInvoice;

console.log(
"Booking Engine Ready"
);