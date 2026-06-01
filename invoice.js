/* ==========================================
   SS BIKES RENTALS
   INVOICE ENGINE
========================================== */

let booking = null;
let bike = null;
let customer = null;
let settings = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeInvoice
);

async function initializeInvoice(){

try{

await loadData();

await generateInvoice();

attachButtons();

}
catch(error){

console.error(
error
);

App.showNotification(
"Invoice Load Failed",
"error"
);

}

}

/* ==========================================
   LOAD DATA
========================================== */

async function loadData(){

const bookingId =
localStorage.getItem(
"currentBookingId"
);

if(!bookingId){

throw new Error(
"No Booking Selected"
);

}

booking =
await DB.getRecord(
"bookings",
Number(bookingId)
);

if(!booking){

throw new Error(
"Booking Not Found"
);

}

const bikes =
await DB.getAllRecords(
"bikes"
);

bike =
bikes.find(
b=>b.id === booking.bikeId
);

const customers =
await DB.getAllRecords(
"customers"
);

customer =
customers.find(
c=>

c.mobileNumber ===
booking.mobileNumber

);

const allSettings =
await DB.getAllRecords(
"settings"
);

settings =
allSettings[0];

}

/* ==========================================
   INVOICE NUMBER
========================================== */

async function generateInvoiceNumber(){

const invoices =
await DB.getAllRecords(
"invoices"
);

const year =
new Date()
.getFullYear();

const nextNo =
String(
invoices.length + 1
).padStart(
3,
"0"
);

return

`SSBIKES-${year}-${nextNo}`;

}

/* ==========================================
   GENERATE INVOICE
========================================== */

async function generateInvoice(){

const invoiceNumber =
await generateInvoiceNumber();

const now =
new Date();

const duration =
calculateDuration(
booking.outTime,
now.toISOString()
);

const rent =
calculateRent(
duration.hours
);

const lateCharges =
calculateLateCharges(
duration.hours
);

const total =
rent +
lateCharges;

const advance =
Number(
booking.advance || 0
);

const balance =
total - advance;

populateInvoice(

invoiceNumber,

duration,

rent,

lateCharges,

advance,

balance,

total,

now

);

await saveInvoice(

invoiceNumber,

duration,

rent,

lateCharges,

advance,

balance,

total,

now

);

}

/* ==========================================
   DURATION
========================================== */

function calculateDuration(
outTime,
inTime
){

const start =
new Date(
outTime
);

const end =
new Date(
inTime
);

const diff =
end - start;

const days =
Math.floor(
diff / 86400000
);

const hours =
Math.ceil(
diff / 3600000
);

const mins =
Math.floor(
(diff % 3600000)
/
60000
);

return {

days,

hours,

mins

};

}

/* ==========================================
   RENT CALCULATION
========================================== */

function calculateRent(
hours
){

if(
booking.rentalType ===
"Hourly"
){

return

hours *
Number(
settings.hourlyRate || 100
);

}

if(
bike.gearType ===
"Gear"
){

return Number(
settings.gearBikeRate || 800
);

}

return Number(
settings.nonGearBikeRate || 500
);

}

/* ==========================================
   LATE CHARGES
========================================== */

function calculateLateCharges(
hours
){

if(
booking.rentalType !==
"Daily"
){

return 0;

}

if(hours <= 24){

return 0;

}

const extraHours =
hours - 24;

return

extraHours *

Number(
settings.lateChargePerHour || 100
);

}

/* ==========================================
   POPULATE UI
========================================== */

function populateInvoice(

invoiceNumber,

duration,

rent,

lateCharges,

advance,

balance,

total,

now

){

document.getElementById(
"invoiceNumber"
).innerHTML =
invoiceNumber;

document.getElementById(
"invoiceDate"
).innerHTML =
App.formatDateTime(
now
);

document.getElementById(
"customerName"
).innerHTML =
customer?.customerName || "-";

document.getElementById(
"customerMobile"
).innerHTML =
customer?.mobileNumber || "-";

document.getElementById(
"customerAltMobile"
).innerHTML =
customer?.alternativeNumber || "-";

document.getElementById(
"customerAddress"
).innerHTML =
customer?.address || "-";

document.getElementById(
"customerAadhaar"
).innerHTML =
customer?.aadhaarNumber || "-";

document.getElementById(
"customerLicense"
).innerHTML =
customer?.licenseNumber || "-";

document.getElementById(
"bikeNumber"
).innerHTML =
bike?.bikeNumber || "-";

document.getElementById(
"bikeName"
).innerHTML =
bike?.bikeName || "-";

document.getElementById(
"bikeColour"
).innerHTML =
bike?.bikeColour || "-";

document.getElementById(
"bikeType"
).innerHTML =
bike?.gearType || "-";

document.getElementById(
"outTime"
).innerHTML =
App.formatDateTime(
booking.outTime
);

document.getElementById(
"inTime"
).innerHTML =
App.formatDateTime(
now
);

document.getElementById(
"duration"
).innerHTML =

`${duration.days}D ${duration.hours}H ${duration.mins}M`;

document.getElementById(
"rentalType"
).innerHTML =
booking.rentalType;

document.getElementById(
"rentAmount"
).innerHTML =
`₹${rent}`;

document.getElementById(
"lateCharges"
).innerHTML =
`₹${lateCharges}`;

document.getElementById(
"advanceAmount"
).innerHTML =
`₹${advance}`;

document.getElementById(
"balanceAmount"
).innerHTML =
`₹${balance}`;

document.getElementById(
"totalAmount"
).innerHTML =
`₹${total}`;

if(
customer?.customerPhoto
){

document.getElementById(
"customerPhoto"
).src =
customer.customerPhoto;

}

generateQRCode(
invoiceNumber,
total
);

}

/* ==========================================
   SAVE INVOICE
========================================== */

async function saveInvoice(

invoiceNumber,

duration,

rent,

lateCharges,

advance,

balance,

total,

now

){

const invoice = {

invoiceNumber,

bookingId:
booking.id,

customerName:
booking.customerName,

mobileNumber:
booking.mobileNumber,

bikeNumber:
booking.bikeNumber,

outTime:
booking.outTime,

inTime:
now.toISOString(),

duration:
`${duration.hours} Hours`,

rent,

lateCharges,

advance,

balance,

total,

createdAt:
now.toISOString()

};

await DB.addRecord(
"invoices",
invoice
);

await DB.addRecord(
"earnings",
{

amount:total,

invoiceNumber,

date:
now.toISOString()

}
);

booking.status =
"Completed";

booking.inTime =
now.toISOString();

await DB.updateRecord(
"bookings",
booking
);

if(bike){

bike.bikeStatus =
"Available";

await DB.updateRecord(
"bikes",
bike
);

}

}

/* ==========================================
   QR CODE
========================================== */

function generateQRCode(
invoiceNumber,
total
){

const canvas =
document.getElementById(
"invoiceQR"
);

if(!canvas) return;

const qrText =

`Invoice:
${invoiceNumber}

Customer:
${booking.customerName}

Bike:
${booking.bikeNumber}

Total:
₹${total}`;

QRCode.toCanvas(

canvas,

qrText,

{
width:150
},

function(error){

if(error){

console.error(
error
);

}

}

);

}

/* ==========================================
   PRINT
========================================== */

function printInvoice(){

window.print();

}

/* ==========================================
   PDF DOWNLOAD
========================================== */

async function downloadPDF(){

try{

const {
jsPDF
} = window.jspdf;

const pdf =
new jsPDF();

pdf.setFontSize(
18
);

pdf.text(
"SS BIKES RENTALS",
20,
20
);

pdf.setFontSize(
12
);

pdf.text(
`Invoice No: ${document.getElementById("invoiceNumber").innerText}`,
20,
35
);

pdf.text(
`Customer: ${booking.customerName}`,
20,
45
);

pdf.text(
`Bike: ${booking.bikeNumber}`,
20,
55
);

pdf.text(
`Total: ${document.getElementById("totalAmount").innerText}`,
20,
65
);

pdf.text(
`Date: ${new Date().toLocaleString()}`,
20,
75
);

pdf.save(
`${document.getElementById("invoiceNumber").innerText}.pdf`
);

App.showNotification(
"PDF Downloaded",
"success"
);

}
catch(error){

console.error(
error
);

App.showNotification(
"PDF Download Failed",
"error"
);

}

}

/* ==========================================
   WHATSAPP SHARE
========================================== */

function shareWhatsApp(){

const invoiceNo =
document.getElementById(
"invoiceNumber"
).innerText;

const total =
document.getElementById(
"totalAmount"
).innerText;

const phone =

booking.mobileNumber

||

"";

const message =

`SS BIKES RENTALS

Invoice:
${invoiceNo}

Customer:
${booking.customerName}

Bike:
${booking.bikeNumber}

Total:
${total}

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

function attachButtons(){

const printBtn =
document.getElementById(
"printInvoiceBtn"
);

const pdfBtn =
document.getElementById(
"downloadPdfBtn"
);

const whatsappBtn =
document.getElementById(
"shareWhatsAppBtn"
);

if(printBtn){

printBtn.addEventListener(
"click",
printInvoice
);

}

if(pdfBtn){

pdfBtn.addEventListener(
"click",
downloadPDF
);

}

if(whatsappBtn){

whatsappBtn.addEventListener(
"click",
shareWhatsApp
);

}

}

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.printInvoice =
printInvoice;

window.downloadPDF =
downloadPDF;

window.shareWhatsApp =
shareWhatsApp;

/* ==========================================
   READY
========================================== */

console.log(
"Invoice Engine Ready"
);