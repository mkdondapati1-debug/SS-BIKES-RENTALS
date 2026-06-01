/* ==========================================
   SS BIKES RENTALS
   DATABASE ENGINE
========================================== */

const DB_NAME =
"SSBIKES_DB";

const DB_VERSION =
1;

const STORES = [

"bikes",
"customers",
"bookings",
"invoices",
"earnings",
"alerts",
"blacklist",
"settings"

];

let dbInstance = null;

/* ==========================================
   OPEN DATABASE
========================================== */

function openDatabase(){

return new Promise(
(resolve,reject)=>{

const request =
indexedDB.open(
DB_NAME,
DB_VERSION
);

request.onerror =
(event)=>{

console.error(
"Database Error",
event
);

reject(
event.target.error
);

};

request.onupgradeneeded =
(event)=>{

const db =
event.target.result;

STORES.forEach(
storeName=>{

if(
!db.objectStoreNames
.contains(
storeName
)
){

const store =
db.createObjectStore(
storeName,
{
keyPath:"id",
autoIncrement:true
}
);

store.createIndex(
"createdAt",
"createdAt",
{
unique:false
}
);

}

}
);

};

request.onsuccess =
(event)=>{

dbInstance =
event.target.result;

console.log(
"Database Connected"
);

resolve(
dbInstance
);

};

}
);

}

/* ==========================================
   GET DATABASE
========================================== */

async function getDB(){

if(dbInstance){

return dbInstance;

}

return await openDatabase();

}

/* ==========================================
   GET STORE
========================================== */

async function getStore(
storeName,
mode="readonly"
){

const db =
await getDB();

return db
.transaction(
storeName,
mode
)
.objectStore(
storeName
);

}

/* ==========================================
   INSERT RECORD
========================================== */

async function addRecord(
storeName,
data
){

const store =
await getStore(
storeName,
"readwrite"
);

return new Promise(
(resolve,reject)=>{

data.createdAt =
new Date()
.toISOString();

const request =
store.add(data);

request.onsuccess =
()=>resolve(
request.result
);

request.onerror =
()=>reject(
request.error
);

}
);

}

/* ==========================================
   UPDATE RECORD
========================================== */

async function updateRecord(
storeName,
data
){

const store =
await getStore(
storeName,
"readwrite"
);

return new Promise(
(resolve,reject)=>{

data.updatedAt =
new Date()
.toISOString();

const request =
store.put(data);

request.onsuccess =
()=>resolve(
request.result
);

request.onerror =
()=>reject(
request.error
);

}
);

}

/* ==========================================
   DELETE RECORD
========================================== */

async function deleteRecord(
storeName,
id
){

const store =
await getStore(
storeName,
"readwrite"
);

return new Promise(
(resolve,reject)=>{

const request =
store.delete(id);

request.onsuccess =
()=>resolve(true);

request.onerror =
()=>reject(
request.error
);

}
);

}

/* ==========================================
   GET RECORD BY ID
========================================== */

async function getRecord(
storeName,
id
){

const store =
await getStore(
storeName
);

return new Promise(
(resolve,reject)=>{

const request =
store.get(id);

request.onsuccess =
()=>resolve(
request.result
);

request.onerror =
()=>reject(
request.error
);

}
);

}

/* ==========================================
   GET ALL RECORDS
========================================== */

async function getAllRecords(
storeName
){

const store =
await getStore(
storeName
);

return new Promise(
(resolve,reject)=>{

const request =
store.getAll();

request.onsuccess =
()=>resolve(
request.result || []
);

request.onerror =
()=>reject(
request.error
);

}
);

}

/* ==========================================
   CLEAR STORE
========================================== */

async function clearStore(
storeName
){

const store =
await getStore(
storeName,
"readwrite"
);

return new Promise(
(resolve,reject)=>{

const request =
store.clear();

request.onsuccess =
()=>resolve(true);

request.onerror =
()=>reject(
request.error
);

}
);

}

/* ==========================================
   SEARCH RECORDS
========================================== */

async function searchRecords(
storeName,
field,
value
){

const data =
await getAllRecords(
storeName
);

return data.filter(
item=>{

const fieldValue =
String(
item[field] || ""
)
.toLowerCase();

return fieldValue.includes(
String(value)
.toLowerCase()
);

}
);

}

/* ==========================================
   EXPORT DATABASE
========================================== */

async function exportDatabase(){

const backup = {};

for(
const storeName
of STORES
){

backup[storeName] =
await getAllRecords(
storeName
);

}

return backup;

}

/* ==========================================
   IMPORT DATABASE
========================================== */

async function importDatabase(
backupData
){

for(
const storeName
of STORES
){

await clearStore(
storeName
);

if(
backupData[storeName]
&&
Array.isArray(
backupData[storeName]
)
){

for(
const record
of backupData[storeName]
){

await addRecord(
storeName,
record
);

}

}

}

return true;

}

/* ==========================================
   RESET DATABASE
========================================== */

async function resetDatabase(){

return new Promise(
(resolve,reject)=>{

const closeDB =
indexedDB.deleteDatabase(
DB_NAME
);

closeDB.onsuccess =
()=>{

dbInstance = null;

resolve(true);

};

closeDB.onerror =
()=>{

reject(false);

};

}
);

}

/* ==========================================
   INITIAL SETTINGS
========================================== */

async function initializeSettings(){

const settings =
await getAllRecords(
"settings"
);

if(
settings.length > 0
){

return;

}

await addRecord(
"settings",
{

id:1,

hourlyRate:100,

gearBikeRate:800,

nonGearBikeRate:500,

lateChargePerHour:100,

theme:"dark",

music:"on",

appVersion:"1.0.0"

}
);

console.log(
"Default Settings Created"
);

}

/* ==========================================
   DATABASE HEALTH CHECK
========================================== */

async function databaseHealthCheck(){

try{

for(
const storeName
of STORES
){

await getAllRecords(
storeName
);

}

console.log(
"Database Health Check Passed"
);

return true;

}
catch(error){

console.error(
"Database Health Check Failed",
error
);

return false;

}

}

/* ==========================================
   DATABASE BOOTLOADER
========================================== */

async function startDatabase(){

try{

await openDatabase();

await initializeSettings();

await databaseHealthCheck();

console.log(
"SSBIKES Database Ready"
);

}
catch(error){

console.error(
"Database Startup Failed",
error
);

}

}

/* ==========================================
   AUTO START
========================================== */

document.addEventListener(
"DOMContentLoaded",
()=>{

startDatabase();

});

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.DB = {

openDatabase,

getDB,

getStore,

addRecord,

updateRecord,

deleteRecord,

getRecord,

getAllRecords,

searchRecords,

clearStore,

exportDatabase,

importDatabase,

resetDatabase

};