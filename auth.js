/* ==========================================
   SS BIKES RENTALS
   AUTHENTICATION SYSTEM
========================================== */

const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "123456";

let failedAttempts = 0;
let lockUntil = 0;

/* ==========================================
   INITIALIZE AUTH
========================================== */

document.addEventListener(
"DOMContentLoaded",
initializeAuth
);

function initializeAuth(){

loadRememberedUser();

attachLoginHandler();

attachPasswordToggle();

checkExistingSession();

}

/* ==========================================
   LOGIN HANDLER
========================================== */

function attachLoginHandler(){

const form =
document.getElementById(
"loginForm"
);

if(!form) return;

form.addEventListener(
"submit",
handleLogin
);

}

async function handleLogin(e){

e.preventDefault();

if(Date.now() < lockUntil){

showStatus(

"Account temporarily locked. Try again later.",

"error"

);

return;

}

const username =
document.getElementById(
"username"
).value.trim();

const password =
document.getElementById(
"password"
).value;

const storedUser =
localStorage.getItem(
"adminUsername"
) ||
DEFAULT_USERNAME;

const storedPass =
localStorage.getItem(
"adminPassword"
) ||
DEFAULT_PASSWORD;

if(

username === storedUser

&&

password === storedPass

){

loginSuccess(username);

}
else{

loginFailed();

}

}

/* ==========================================
   LOGIN SUCCESS
========================================== */

function loginSuccess(username){

failedAttempts = 0;

localStorage.setItem(
"loggedIn",
"true"
);

localStorage.setItem(
"currentUser",
username
);

localStorage.setItem(
"lastLogin",
new Date().toISOString()
);

if(

document.getElementById(
"rememberMe"
)?.checked

){

localStorage.setItem(
"rememberedUser",
username
);

}
else{

localStorage.removeItem(
"rememberedUser"
);

}

saveLoginActivity(
username,
"SUCCESS"
);

showStatus(
"Login Successful",
"success"
);

setTimeout(()=>{

window.location.href =
"dashboard.html";

},1000);

}

/* ==========================================
   LOGIN FAILED
========================================== */

function loginFailed(){

failedAttempts++;

saveLoginActivity(
"UNKNOWN",
"FAILED"
);

if(failedAttempts >= 5){

lockUntil =
Date.now() +
(5 * 60 * 1000);

showStatus(

"Too many failed attempts. Locked for 5 minutes.",

"error"

);

return;

}

showStatus(

`Invalid Login (${failedAttempts}/5)`,

"error"

);

}

/* ==========================================
   LOGOUT
========================================== */

function logout(){

localStorage.removeItem(
"loggedIn"
);

localStorage.removeItem(
"currentUser"
);

window.location.href =
"index.html";

}

/* ==========================================
   SESSION CHECK
========================================== */

function checkExistingSession(){

const session =
localStorage.getItem(
"loggedIn"
);

if(

session === "true"

&&

window.location.pathname
.includes("index.html")

){

window.location.href =
"dashboard.html";

}

}

/* ==========================================
   REMEMBER USER
========================================== */

function loadRememberedUser(){

const remembered =
localStorage.getItem(
"rememberedUser"
);

if(

remembered

&&

document.getElementById(
"username"
)

){

document.getElementById(
"username"
).value =
remembered;

const rememberBox =
document.getElementById(
"rememberMe"
);

if(rememberBox){

rememberBox.checked = true;

}

}

}

/* ==========================================
   PASSWORD TOGGLE
========================================== */

function attachPasswordToggle(){

const btn =
document.getElementById(
"showPassword"
);

const input =
document.getElementById(
"password"
);

if(!btn || !input) return;

btn.addEventListener(
"click",
()=>{

if(

input.type === "password"

){

input.type = "text";

btn.innerHTML = "🙈";

}
else{

input.type = "password";

btn.innerHTML = "👁";

}

}
);

}

/* ==========================================
   CHANGE PASSWORD
========================================== */

function changePassword(

currentPassword,
newPassword,
confirmPassword

){

const existingPassword =

localStorage.getItem(
"adminPassword"
)

||

DEFAULT_PASSWORD;

if(

currentPassword !== existingPassword

){

return {

success:false,

message:
"Current password incorrect"

};

}

if(

newPassword !== confirmPassword

){

return {

success:false,

message:
"Passwords do not match"

};

}

if(newPassword.length < 6){

return {

success:false,

message:
"Minimum 6 characters"

};

}

localStorage.setItem(

"adminPassword",

newPassword

);

return {

success:true,

message:
"Password Updated"

};

}

/* ==========================================
   LOGIN ACTIVITY
========================================== */

function saveLoginActivity(

username,
status

){

let logs =
JSON.parse(

localStorage.getItem(
"loginActivity"
)

||

"[]"

);

logs.unshift({

username,

status,

time:
new Date()
.toLocaleString()

});

logs = logs.slice(0,50);

localStorage.setItem(

"loginActivity",

JSON.stringify(logs)

);

}

function getLoginActivity(){

return JSON.parse(

localStorage.getItem(
"loginActivity"
)

||

"[]"

);

}

/* ==========================================
   STATUS MESSAGE
========================================== */

function showStatus(

message,
type

){

const status =
document.getElementById(
"loginStatus"
);

if(!status) return;

status.innerHTML =
message;

status.className =
`login-status ${type}`;

}

/* ==========================================
   GLOBAL EXPORTS
========================================== */

window.Auth = {

logout,

changePassword,

getLoginActivity

};