/* ==========================================
   SS BIKES RENTALS
   BIKE MANAGEMENT ENGINE
========================================== */

let bikes = [];
let editingBikeId = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeBikes
);

async function initializeBikes(){

await loadBikes();

attachBikeForm();

attachSearch();

attachFilters();

attachImagePreview();

}

/* ==========================================
   FORM SUBMIT
========================================== */

function attachBikeForm(){

const form =
document.getElementById(
"bikeForm"
);

if(!form) return;

form.addEventListener(
"submit",
saveBike
);

}

async function saveBike(e){

e.preventDefault();

try{

const bikeNumber =
document.getElementById(
"bikeNumber"
).value.trim();

const rcNumber =
document.getElementById(
"rcNumber"
).value.trim();

if(
await duplicateBikeCheck(
bikeNumber
)
){

App.showNotification(
"Bike Number Already Exists",
"error"
);

return;
}

if(
await duplicateRCCheck(
rcNumber
)
){

App.showNotification(
"RC Number Already Exists",
"error"
);

return;
}

let imageData =
"assets/images/default-bike.jpg";

const imageFile =
document.getElementById(
"bikeImage"
).files[0];

if(imageFile){

imageData =
await App.compressImage(
imageFile
);

}

const bike = {

bikeNumber,

bikeName:
document.getElementById(
"bikeName"
).value,

bikeBrand:
document.getElementById(
"bikeBrand"
).value,

bikeType:
document.getElementById(
"bikeType"
).value,

gearType:
document.getElementById(
"gearType"
).value,

bikeColour:
document.getElementById(
"bikeColour"
).value,

rcNumber,

insuranceNumber:
document.getElementById(
"insuranceNumber"
).value,

bikeStatus:
document.getElementById(
"bikeStatus"
).value,

image:imageData

};

if(editingBikeId){

bike.id =
editingBikeId;

await DB.updateRecord(
"bikes",
bike
);

App.showNotification(
"Bike Updated",
"success"
);

editingBikeId = null;

}else{

await DB.addRecord(
"bikes",
bike
);

App.showNotification(
"Bike Added",
"success"
);

}

document.getElementById(
"bikeForm"
).reset();

document.getElementById(
"bikePreview"
).src =
"assets/images/default-bike.jpg";

await loadBikes();

}
catch(error){

console.error(error);

App.showNotification(
"Error Saving Bike",
"error"
);

}

}

/* ==========================================
   DUPLICATE CHECK
========================================== */

async function duplicateBikeCheck(
bikeNumber
){

const all =
await DB.getAllRecords(
"bikes"
);

return all.some(
bike=>

bike.bikeNumber
=== bikeNumber

&&

bike.id !==
editingBikeId

);

}

async function duplicateRCCheck(
rcNumber
){

const all =
await DB.getAllRecords(
"bikes"
);

return all.some(
bike=>

bike.rcNumber
=== rcNumber

&&

bike.id !==
editingBikeId

);

}

/* ==========================================
   LOAD BIKES
========================================== */

async function loadBikes(){

try{

bikes =
await DB.getAllRecords(
"bikes"
);

renderBikeTable(
bikes
);

renderAvailabilityBoard(
bikes
);

}
catch(error){

console.error(
error
);

}

}

/* ==========================================
   RENDER TABLE
========================================== */

function renderBikeTable(
bikeList
){

const tbody =
document.getElementById(
"bikeTableBody"
);

if(!tbody) return;

if(bikeList.length === 0){

tbody.innerHTML =

`<tr>
<td colspan="8">
No Bikes Found
</td>
</tr>`;

return;

}

tbody.innerHTML = "";

bikeList.forEach(
bike=>{

tbody.innerHTML +=

`<tr>

<td>

<img
src="${bike.image}"
width="60"
height="60"
style="
object-fit:cover;
border-radius:8px;
">

</td>

<td>
${bike.bikeNumber}
</td>

<td>
${bike.bikeName}
</td>

<td>
${bike.bikeBrand}
</td>

<td>
${bike.gearType}
</td>

<td>
${bike.rcNumber}
</td>

<td>

${bike.bikeStatus}

</td>

<td>

<button
class="secondary-btn"
onclick="editBike(${bike.id})">

Edit

</button>

<br><br>

<button
class="primary-btn"
onclick="deleteBike(${bike.id})">

Delete

</button>

</td>

</tr>`;

}
);

}

/* ==========================================
   EDIT BIKE
========================================== */

async function editBike(
id
){

const bike =
await DB.getRecord(
"bikes",
id
);

if(!bike) return;

editingBikeId =
bike.id;

document.getElementById(
"bikeNumber"
).value =
bike.bikeNumber;

document.getElementById(
"bikeName"
).value =
bike.bikeName;

document.getElementById(
"bikeBrand"
).value =
bike.bikeBrand;

document.getElementById(
"bikeType"
).value =
bike.bikeType;

document.getElementById(
"gearType"
).value =
bike.gearType;

document.getElementById(
"bikeColour"
).value =
bike.bikeColour;

document.getElementById(
"rcNumber"
).value =
bike.rcNumber;

document.getElementById(
"insuranceNumber"
).value =
bike.insuranceNumber;

document.getElementById(
"bikeStatus"
).value =
bike.bikeStatus;

document.getElementById(
"bikePreview"
).src =
bike.image;

window.scrollTo({

top:0,

behavior:"smooth"

});

}

/* ==========================================
   DELETE BIKE
========================================== */

async function deleteBike(
id
){

const confirmDelete =
confirm(

"Delete this bike?"

);

if(!confirmDelete)
return;

await DB.deleteRecord(
"bikes",
id
);

App.showNotification(

"Bike Deleted",

"success"

);

await loadBikes();

}

/* ==========================================
   AVAILABILITY BOARD
========================================== */

function renderAvailabilityBoard(
bikeList
){

const board =
document.getElementById(
"availabilityBoard"
);

if(!board) return;

board.innerHTML = "";

bikeList.forEach(
bike=>{

let badgeColor =
"#16a34a";

if(
bike.bikeStatus ===
"Booked"
){

badgeColor =
"#dc2626";

}

if(
bike.bikeStatus ===
"Service"
){

badgeColor =
"#f59e0b";

}

board.innerHTML +=

`<div
class="glass-card card">

<h3>

${bike.bikeNumber}

</h3>

<p>

${bike.bikeName}

</p>

<br>

<span
style="
background:${badgeColor};
padding:8px 12px;
border-radius:8px;
color:white;
font-weight:bold;
">

${bike.bikeStatus}

</span>

</div>`;

}
);

}

/* ==========================================
   SEARCH
========================================== */

function attachSearch(){

const search =
document.getElementById(
"searchBike"
);

if(!search) return;

search.addEventListener(
"keyup",
applyFilters
);

}

/* ==========================================
   FILTERS
========================================== */

function attachFilters(){

const statusFilter =
document.getElementById(
"statusFilter"
);

const gearFilter =
document.getElementById(
"gearFilter"
);

if(statusFilter){

statusFilter.addEventListener(
"change",
applyFilters
);

}

if(gearFilter){

gearFilter.addEventListener(
"change",
applyFilters
);

}

}

function applyFilters(){

const searchText =

document.getElementById(
"searchBike"
)?.value
.toLowerCase()

||

"";

const status =

document.getElementById(
"statusFilter"
)?.value

||

"";

const gear =

document.getElementById(
"gearFilter"
)?.value

||

"";

const filtered =
bikes.filter(bike=>{

const matchesSearch =

bike.bikeNumber
.toLowerCase()
.includes(searchText)

||

bike.bikeName
.toLowerCase()
.includes(searchText)

||

bike.rcNumber
.toLowerCase()
.includes(searchText)

||

bike.bikeBrand
.toLowerCase()
.includes(searchText);

const matchesStatus =

!status

||

bike.bikeStatus
=== status;

const matchesGear =

!gear

||

bike.gearType
=== gear;

return

matchesSearch

&&

matchesStatus

&&

matchesGear;

});

renderBikeTable(
filtered
);

}

/* ==========================================
   IMAGE PREVIEW
========================================== */

function attachImagePreview(){

const input =
document.getElementById(
"bikeImage"
);

const preview =
document.getElementById(
"bikePreview"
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
   AUTO REFRESH
========================================== */

setInterval(
async ()=>{

await loadBikes();

},
60000
);

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.editBike =
editBike;

window.deleteBike =
deleteBike;

/* ==========================================
   PAGE READY
========================================== */

console.log(
"Bike Management Ready"
);