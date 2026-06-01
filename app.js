/* ==========================================
   SS BIKES RENTALS
   GLOBAL APPLICATION ENGINE
========================================== */

const APP_VERSION = "1.0.0";

/* ==========================================
   APP STARTUP
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeApp
);

function initializeApp(){

applyTheme();

initializeMusic();

initializeDeveloperPopup();

initializePasswordModal();

initializeNotifications();

initializeLogoutButtons();

updateFooterYear();

loadAlertCounter();

}

/* ==========================================
   THEME SYSTEM
========================================== */

function applyTheme(){

const theme =

localStorage.getItem(
"theme"
)

||

"dark";

document.documentElement
.setAttribute(
"data-theme",
theme
);

}

function toggleTheme(){

const currentTheme =

document.documentElement
.getAttribute(
"data-theme"
);

const newTheme =

currentTheme === "dark"
? "light"
: "dark";

document.documentElement
.setAttribute(
"data-theme",
newTheme
);

localStorage.setItem(
"theme",
newTheme
);

showNotification(
`Theme: ${newTheme}`,
"success"
);

}

const themeBtn =
document.getElementById(
"themeToggle"
);

if(themeBtn){

themeBtn.addEventListener(
"click",
toggleTheme
);

}

/* ==========================================
   MUSIC SYSTEM
========================================== */

function initializeMusic(){

const music =
document.getElementById(
"backgroundMusic"
);

if(!music) return;

const state =

localStorage.getItem(
"musicState"
)

||

"on";

if(state === "on"){

music.volume = 0.8;

music.play()
.catch(()=>{});

}

const btn =
document.getElementById(
"musicToggle"
);

if(btn){

btn.innerHTML =
state === "on"
? "🔊"
: "🔇";

btn.addEventListener(
"click",
()=>{

if(

localStorage.getItem(
"musicState"
) === "on"

){

music.pause();

localStorage.setItem(
"musicState",
"off"
);

btn.innerHTML =
"🔇";

}
else{

music.play()
.catch(()=>{});

localStorage.setItem(
"musicState",
"on"
);

btn.innerHTML =
"🔊";

}

}
);

}

}

/* ==========================================
   DEVELOPER POPUP
========================================== */

function initializeDeveloperPopup(){

const footer =
document.getElementById(
"developerFooter"
);

const modal =
document.getElementById(
"developerModal"
);

const closeBtn =
document.getElementById(
"closeDeveloperModal"
);

if(
footer &&
modal
){

footer.addEventListener(
"click",
()=>{

modal.classList.add(
"active"
);

}
);

}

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

/* ==========================================
   PASSWORD MODAL
========================================== */

function initializePasswordModal(){

const forgot =
document.getElementById(
"forgotPassword"
);

const modal =
document.getElementById(
"passwordModal"
);

const closeBtn =
document.getElementById(
"closePasswordModal"
);

if(
forgot &&
modal
){

forgot.addEventListener(
"click",
e=>{

e.preventDefault();

modal.classList.add(
"active"
);

}
);

}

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

/* ==========================================
   NOTIFICATION SYSTEM
========================================== */

function initializeNotifications(){

const container =
document.getElementById(
"notificationContainer"
);

if(!container) return;

}

function showNotification(

message,
type="success"

){

const container =
document.getElementById(
"notificationContainer"
);

if(!container) return;

const notification =
document.createElement(
"div"
);

notification.className =

`notification ${type}`;

notification.innerHTML =
message;

container.appendChild(
notification
);

setTimeout(()=>{

notification.remove();

},4000);

}

/* ==========================================
   ALERT COUNTER
========================================== */

async function loadAlertCounter(){

try{

if(
typeof DB === "undefined"
) return;

const bookings =
await DB.getAllRecords(
"bookings"
);

const running =
bookings.filter(
b=>b.status === "Running"
);

let count = 0;

running.forEach(item=>{

const outTime =
new Date(
item.outTime
);

const now =
new Date();

const hours =
(now-outTime) /
(1000*60*60);

if(hours >= 20){

count++;

}

});

const badge =
document.getElementById(
"alertBadge"
);

if(badge){

badge.innerHTML =
count;

}

}
catch(error){

console.error(
error
);

}

}

/* ==========================================
   LOGOUT BUTTONS
========================================== */

function initializeLogoutButtons(){

const logoutButtons =
document.querySelectorAll(
"#logoutBtn,.logoutBtn"
);

logoutButtons.forEach(
btn=>{

btn.addEventListener(
"click",
()=>{

if(
confirm(
"Are you sure you want to logout?"
)
){

if(
window.Auth
){

Auth.logout();

}
else{

localStorage.removeItem(
"loggedIn"
);

window.location.href =
"index.html";

}

}

}
);

}
);

}

/* ==========================================
   LOADING OVERLAY
========================================== */

function showLoader(){

const loader =
document.getElementById(
"loadingOverlay"
);

if(loader){

loader.classList.remove(
"hidden"
);

}

}

function hideLoader(){

const loader =
document.getElementById(
"loadingOverlay"
);

if(loader){

loader.classList.add(
"hidden"
);

}

}

/* ==========================================
   DATE FORMATTER
========================================== */

function formatDate(
date
){

return new Date(date)
.toLocaleDateString(
"en-IN",
{
day:"2-digit",
month:"2-digit",
year:"numeric"
}
);

}

/* ==========================================
   DATETIME FORMATTER
========================================== */

function formatDateTime(
date
){

return new Date(date)
.toLocaleString(
"en-IN"
);

}

/* ==========================================
   CURRENCY FORMATTER
========================================== */

function formatCurrency(
amount
){

return new Intl.NumberFormat(
"en-IN",
{
style:"currency",
currency:"INR",
maximumFractionDigits:0
}
).format(amount);

}

/* ==========================================
   FILE TO BASE64
========================================== */

function fileToBase64(
file
){

return new Promise(
(resolve,reject)=>{

const reader =
new FileReader();

reader.onload =
()=>resolve(
reader.result
);

reader.onerror =
()=>reject(
reader.error
);

reader.readAsDataURL(
file
);

}
);

}

/* ==========================================
   IMAGE COMPRESSOR
========================================== */

async function compressImage(
file,
maxWidth = 800,
quality = 0.7
){

return new Promise(
(resolve)=>{

const img =
new Image();

const canvas =
document.createElement(
"canvas"
);

const ctx =
canvas.getContext(
"2d"
);

img.onload = ()=>{

let width =
img.width;

let height =
img.height;

if(width > maxWidth){

height =
(maxWidth/width)
* height;

width =
maxWidth;

}

canvas.width =
width;

canvas.height =
height;

ctx.drawImage(
img,
0,
0,
width,
height
);

resolve(

canvas.toDataURL(
"image/jpeg",
quality
)

);

};

img.src =
URL.createObjectURL(
file
);

}
);

}

/* ==========================================
   FOOTER YEAR
========================================== */

function updateFooterYear(){

const year =
new Date()
.getFullYear();

const footer =
document.querySelector(
".app-version"
);

if(footer){

footer.innerHTML =

`Version ${APP_VERSION}
&nbsp; | &nbsp;
${year}`;

}

}

/* ==========================================
   GLOBAL UTILITIES
========================================== */

window.App = {

showNotification,

showLoader,

hideLoader,

formatDate,

formatDateTime,

formatCurrency,

fileToBase64,

compressImage,

loadAlertCounter

};

/* ==========================================
   APP READY
========================================== */

console.log(

"SS BIKES RENTALS APP READY"

);