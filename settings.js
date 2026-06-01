/* ==========================================
   SS BIKES RENTALS
   SETTINGS ENGINE
========================================== */

let deferredPrompt = null;

/* ==========================================
   START
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeSettings
);

async function initializeSettings(){

await loadSettings();

attachEvents();

loadStorageUsage();

}

/* ==========================================
   LOAD SETTINGS
========================================== */

async function loadSettings(){

const settings =
await DB.getAllRecords(
"settings"
);

const config =
settings[0] || {

hourlyRate:100,
gearBikeRate:800,
nonGearBikeRate:500,
lateChargePerHour:100

};

document.getElementById(
"hourlyRate"
).value =
config.hourlyRate;

document.getElementById(
"gearBikeRate"
).value =
config.gearBikeRate;

document.getElementById(
"nonGearBikeRate"
).value =
config.nonGearBikeRate;

document.getElementById(
"lateChargePerHour"
).value =
config.lateChargePerHour;

}

/* ==========================================
   SAVE PRICING
========================================== */

async function savePricing(
e
){

e.preventDefault();

const settings =
await DB.getAllRecords(
"settings"
);

const data = {

hourlyRate:Number(
document.getElementById(
"hourlyRate"
).value
),

gearBikeRate:Number(
document.getElementById(
"gearBikeRate"
).value
),

nonGearBikeRate:Number(
document.getElementById(
"nonGearBikeRate"
).value
),

lateChargePerHour:Number(
document.getElementById(
"lateChargePerHour"
).value
)

};

if(settings.length > 0){

data.id =
settings[0].id;

await DB.updateRecord(
"settings",
data
);

}
else{

await DB.addRecord(
"settings",
data
);

}

App.showNotification(
"Pricing Saved",
"success"
);

}

/* ==========================================
   PASSWORD CHANGE
========================================== */

function changePassword(
e
){

e.preventDefault();

const currentPassword =
document.getElementById(
"currentPassword"
).value;

const newPassword =
document.getElementById(
"newPassword"
).value;

const confirmPassword =
document.getElementById(
"confirmPassword"
).value;

const savedPassword =

localStorage.getItem(
"ssbikes_password"
)

||

"admin123";

if(
currentPassword !==
savedPassword
){

App.showNotification(
"Current Password Invalid",
"error"
);

return;

}

if(
newPassword !==
confirmPassword
){

App.showNotification(
"Passwords Do Not Match",
"error"
);

return;

}

localStorage.setItem(
"ssbikes_password",
newPassword
);

document.getElementById(
"passwordForm"
).reset();

App.showNotification(
"Password Updated",
"success"
);

}

/* ==========================================
   THEME CONTROLS
========================================== */

function setDarkTheme(){

document.body.classList.add(
"dark-theme"
);

document.body.classList.remove(
"light-theme"
);

localStorage.setItem(
"theme",
"dark"
);

App.showNotification(
"Dark Theme Enabled",
"success"
);

}

function setLightTheme(){

document.body.classList.add(
"light-theme"
);

document.body.classList.remove(
"dark-theme"
);

localStorage.setItem(
"theme",
"light"
);

App.showNotification(
"Light Theme Enabled",
"success"
);

}

/* ==========================================
   MUSIC CONTROLS
========================================== */

function getMusicPlayer(){

return document.getElementById(
"backgroundMusic"
);

}

function playMusic(){

const audio =
getMusicPlayer();

if(!audio) return;

audio.play()
.catch(()=>{});

localStorage.setItem(
"musicState",
"playing"
);

App.showNotification(
"Music Playing",
"success"
);

}

function pauseMusic(){

const audio =
getMusicPlayer();

if(!audio) return;

audio.pause();

localStorage.setItem(
"musicState",
"paused"
);

App.showNotification(
"Music Paused",
"success"
);

}

function muteMusic(){

const audio =
getMusicPlayer();

if(!audio) return;

audio.muted = true;

localStorage.setItem(
"musicMuted",
"true"
);

App.showNotification(
"Music Muted",
"success"
);

}

function unmuteMusic(){

const audio =
getMusicPlayer();

if(!audio) return;

audio.muted = false;

localStorage.setItem(
"musicMuted",
"false"
);

App.showNotification(
"Music Unmuted",
"success"
);

}

/* ==========================================
   EXPORT BACKUP
========================================== */

async function exportBackup(){

const stores = [

"bikes",
"customers",
"bookings",
"invoices",
"earnings",
"alerts",
"blacklist",
"settings"

];

const backup = {};

for(const store of stores){

backup[store] =
await DB.getAllRecords(
store
);

}

backup.exportedAt =
new Date()
.toISOString();

const blob =
new Blob(
[
JSON.stringify(
backup,
null,
2
)
],
{
type:
"application/json"
}
);

const url =
URL.createObjectURL(
blob
);

const link =
document.createElement(
"a"
);

link.href = url;

link.download =

`SSBIKES_BACKUP_${Date.now()}.json`;

link.click();

URL.revokeObjectURL(
url
);

App.showNotification(
"Backup Exported",
"success"
);

}

/* ==========================================
   IMPORT BACKUP
========================================== */

function importBackup(
event
){

const file =
event.target.files[0];

if(!file) return;

const reader =
new FileReader();

reader.onload =
async function(e){

try{

const backup =
JSON.parse(
e.target.result
);

localStorage.setItem(
"ssbikes_import_backup",
JSON.stringify(
backup
)
);

App.showNotification(
"Backup Loaded Successfully",
"success"
);

}
catch(error){

console.error(
error
);

App.showNotification(
"Invalid Backup File",
"error"
);

}

};

reader.readAsText(
file
);

}

/* ==========================================
   RESET SYSTEM
========================================== */

async function resetSystem(){

const confirmReset =
confirm(
"WARNING!\n\nAll system data will be permanently deleted.\n\nContinue?"
);

if(!confirmReset)
return;

const dbName =
"SSBikesRentalsDB";

indexedDB.deleteDatabase(
dbName
);

localStorage.clear();

App.showNotification(
"System Reset Complete",
"success"
);

setTimeout(()=>{

window.location.href =
"index.html";

},1500);

}

/* ==========================================
   PWA INSTALL
========================================== */

window.addEventListener(
"beforeinstallprompt",
(event)=>{

event.preventDefault();

deferredPrompt =
event;

const installBtn =
document.getElementById(
"installAppBtn"
);

if(installBtn){

installBtn.style.display =
"inline-block";

}

});

async function installApp(){

if(!deferredPrompt){

App.showNotification(
"PWA Install Not Available",
"error"
);

return;

}

deferredPrompt.prompt();

const result =
await deferredPrompt.userChoice;

if(
result.outcome ===
"accepted"
){

App.showNotification(
"App Installed",
"success"
);

}

deferredPrompt = null;

}

/* ==========================================
   STORAGE USAGE
========================================== */

async function loadStorageUsage(){

try{

let totalSize = 0;

for(let key in localStorage){

if(
localStorage.hasOwnProperty(
key
)
){

totalSize +=

(
localStorage.getItem(
key
)?.length || 0
);

}

}

const kb =
(
totalSize / 1024
).toFixed(2);

document.getElementById(
"storageUsage"
).innerHTML =

`${kb} KB`;

}
catch(error){

document.getElementById(
"storageUsage"
).innerHTML =

"Unknown";

}

}

/* ==========================================
   RESTORE THEME
========================================== */

function restoreTheme(){

const theme =
localStorage.getItem(
"theme"
);

if(theme === "light"){

setLightTheme();

}
else{

setDarkTheme();

}

}

/* ==========================================
   RESTORE MUSIC
========================================== */

function restoreMusic(){

const audio =
document.getElementById(
"backgroundMusic"
);

if(!audio) return;

const muted =

localStorage.getItem(
"musicMuted"
) === "true";

audio.muted = muted;

const state =
localStorage.getItem(
"musicState"
);

if(state === "playing"){

audio.play()
.catch(()=>{});

}

}

/* ==========================================
   EVENT BINDING
========================================== */

function attachEvents(){

document
.getElementById(
"pricingForm"
)
?.addEventListener(
"submit",
savePricing
);

document
.getElementById(
"passwordForm"
)
?.addEventListener(
"submit",
changePassword
);

document
.getElementById(
"darkThemeBtn"
)
?.addEventListener(
"click",
setDarkTheme
);

document
.getElementById(
"lightThemeBtn"
)
?.addEventListener(
"click",
setLightTheme
);

document
.getElementById(
"playMusicBtn"
)
?.addEventListener(
"click",
playMusic
);

document
.getElementById(
"pauseMusicBtn"
)
?.addEventListener(
"click",
pauseMusic
);

document
.getElementById(
"muteMusicBtn"
)
?.addEventListener(
"click",
muteMusic
);

document
.getElementById(
"unmuteMusicBtn"
)
?.addEventListener(
"click",
unmuteMusic
);

document
.getElementById(
"exportBackupBtn"
)
?.addEventListener(
"click",
exportBackup
);

document
.getElementById(
"importBackupFile"
)
?.addEventListener(
"change",
importBackup
);

document
.getElementById(
"resetSystemBtn"
)
?.addEventListener(
"click",
resetSystem
);

document
.getElementById(
"installAppBtn"
)
?.addEventListener(
"click",
installApp
);

}

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.savePricing =
savePricing;

window.changePassword =
changePassword;

window.exportBackup =
exportBackup;

window.importBackup =
importBackup;

window.resetSystem =
resetSystem;

window.installApp =
installApp;

/* ==========================================
   PAGE READY
========================================== */

document.addEventListener(
"DOMContentLoaded",
()=>{

restoreTheme();

restoreMusic();

console.log(
"Settings Engine Ready"
);

});