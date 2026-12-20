// ===== FIREBASE CONFIG - YOUR PROJECT =====
const firebaseConfig = {
  apiKey: "AIzaSyDvZ3vBT8JdIrRK9LGSoXpzA5Rk0GdWhMA",
  authDomain: "fifteen-connect.firebaseapp.com",
  projectId: "fifteen-connect",
  storageBucket: "fifteen-connect.firebasestorage.app",
  messagingSenderId: "695768270492",
  appId: "1:695768270492:web:dae3949c2f8ac3a9518f59",
  measurementId: "G-W8F4R7S0CB"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
const storage = firebase.storage();
console.log("✅ Firebase Connected");

let isVerified=false; let currentUser="Munga Goon"; let currentPhone="";

// SPLASH + AUTH
window.onload=()=>{setTimeout(()=>{document.getElementById("splash").style.display="none";document.getElementById("authPage").classList.add("active");document.getElementById("cloudStatus").innerText="✅ Cloud Connected";document.getElementById("cloudStatus").style.color="#00BA7C";},1800);};
function sendAuthOTP(){let ph=document.getElementById("authPhone").value;if(!ph){alert("Enter phone");return;}currentPhone=ph;alert("OTP sent to "+ph+" : 1234 (Demo - Real SMS in Step 4)");document.getElementById("authStep1").style.display="none";document.getElementById("authStep2").style.display="block";}
async function verifyAuth(){if(document.getElementById("authOTP").value!=="1234"){alert("Wrong OTP, use 1234");return;}let name=document.getElementById("authUsername").value||"Munga Goon";currentUser=name;
  // SAVE USER TO CLOUD - This makes search work for 50 users
  try{await db.collection("users").doc(currentPhone||name).set({username:name,phone:currentPhone,verified:false,createdAt:firebase.firestore.FieldValue.serverTimestamp()});}catch(e){console.log(e);}
  document.getElementById("profileName").innerText=name;document.getElementById("profileHandle").innerText="@"+name.replace(/\s/g,"").toLowerCase();document.getElementById("authPage").classList.remove("active");document.getElementById("mainHeader").style.display="flex";document.getElementById("mainBottom").style.display="flex";showPage('homePage',document.querySelectorAll('.bottom button')[0]);listenToPosts();loadUsersFromCloud();alert("Welcome "+name+"! You are in Fifteen Connect - Cloud Live.");}
function showPage(id,btn){document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));document.getElementById(id).classList.add('active');document.querySelectorAll('.bottom button').forEach(b=>b.classList.remove('active'));if(btn)btn.classList.add('active');window.scrollTo(0,0);}
function toggleTheme(){if(document.body.classList.contains('dark')){document.body.classList.remove('dark');document.body.classList.add('light');}else if(document.body.classList.contains('light')){document.body.classList.remove('light');}else{document.body.classList.add('dark');}}
function setTheme(v){document.body.classList.remove('dark','light');if(v==='dark')document.body.classList.add('dark');if(v==='light')document.body.classList.add('light');}
function changePassword(){let p=prompt("New password:");if(p)alert("Password changed!");}
function logout(){if(confirm("Logout?"))location.reload();}
function deleteAccount(){if(confirm("Delete account forever?"))alert("Request sent to Admin.");}
function openAdmin(){let pin=prompt("Admin PIN:");if(pin==="1234"){showPage('adminPage');loadUsersFromCloud();}else alert("Wrong PIN");}
function approveFree(){alert("Approved! Gold Tick given.");document.getElementById("freeRequests").innerHTML="<p>✅ Approved</p>";}
function submitFreeVerify(){document.getElementById("freeRequests").innerHTML="<p>• "+currentUser+" - ID + Selfie Submitted</p>";alert("Submitted! Admin will review.");}
function banUser(name){if(confirm("Ban "+name+"?"))alert(name+" Banned!");}
function sendAnnounce(){let t=document.getElementById("adminAnnounce").value;if(t){addNotif("📢 Admin: "+t,"like");alert("Announcement sent!");}}
function openVerify(){if(isVerified){alert("Already Verified!");return;}document.getElementById("verifyModal").classList.add("open");}
function closeVerify(){document.getElementById("verifyModal").classList.remove("open");}
async function payMpesa(){let ph=document.getElementById("mpesaPhone").value;if(!ph){alert("Enter M-Pesa number");return;}document.getElementById("mpesaStatus").innerText="STK Push sent to "+ph+" • Enter PIN...";setTimeout(async()=>{isVerified=true;document.getElementById("goldTick").style.display="inline-flex";document.getElementById("verifyBtn").innerText="✓ Verified - Premium Active";document.getElementById("verifyStatus").innerText="✅ Verified Creator • Gold Tick Live";document.getElementById("viewersCount").innerText="42";try{await db.collection("users").doc(currentPhone||currentUser).update({verified:true});await db.collection("payments").add({username:currentUser,phone:ph,amount:500,createdAt:firebase.firestore.FieldValue.serverTimestamp()});}catch(e){console.log(e);}closeVerify();alert("Payment Successful! Gold Tick Live + Saved to Cloud.");},3000);}

// ===== CLOUD POSTS - THIS IS THE MAGIC =====
async function createPost(){let t=document.getElementById("postInput").value.trim();let photos=document.getElementById("photoInput").files;let video=document.getElementById("videoInput").files[0];if(!t&&photos.length===0&&!video){alert("Write something or add photo/video");return;}if(photos.length>4){alert("Max 4 photos!");return;}
  // Save to Firebase - Everyone will see it
  try{await db.collection("posts").add({text:t,username:currentUser,likes:0,verified:isVerified,createdAt:firebase.firestore.FieldValue.serverTimestamp()});document.getElementById("feedStatus").innerText="✅ Posted to Cloud - Everyone can see it!";}catch(e){alert("Firestore not created yet! Go to Firebase → Firestore Database → Create Database → Test Mode");console.log(e);return;}
  document.getElementById("postInput").value="";document.getElementById("photoInput").value="";document.getElementById("videoInput").value="";}
function renderPost(docId, p){
  let tick=p.verified?`<span class="goldTick"><svg viewBox="0 0 24 24"><path d="M4 12l5 5 11-11"/></svg></span>`:"";
  let formatted=(p.text||"").replace(/#(\w+)/g,'<span style="color:#1DA1F2">#$1</span>');
  let div=document.createElement("div");div.className="card";div.setAttribute("data-likes",p.likes||0);
  div.innerHTML=`<b>${p.username||"User"} ${tick}</b><p>${formatted}</p><div class="actions"><button class="action-btn" onclick="likePost(this,'${docId}',${p.likes||0})"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.9-10-9.3C.4 8.6 2.2 5 5.5 5c2 0 3.5 1.1 4.5 2.7C11 6.1 12.5 5 14.5 5c3.3 0 5.1 3.6 3.5 6.7C19.5 16.1 12 21 12 21z"/></svg><span>${p.likes||0}</span></button><button class="action-btn" onclick="commentPost(this)">💬 <span>Reply</span></button><button class="action-btn" onclick="repostPost(this)">🔁 <span>Repost</span></button><button class="action-btn" onclick="sharePost(this)">↗️ <span>Share</span></button><button class="action-btn" onclick="savePost(this)">🔖 <span>Save</span></button><button class="action-btn" onclick="sendGift(this)">🎁 <span>Gift</span></button></div><div class="comments"></div>`;
  return div;
}
function listenToPosts(){
  db.collection("posts").orderBy("createdAt","desc").limit(50).onSnapshot(snap=>{
    let feed=document.getElementById("feed");feed.innerHTML="";
    if(snap.empty){feed.innerHTML="<div class='card'><b>Welcome to Fifteen Connect! ⚡</b><p>Be the first to post! Use #FifteenConnect</p></div>";return;}
    snap.forEach(doc=>{feed.appendChild(renderPost(doc.id, doc.data()));});
    document.getElementById("feedStatus").innerText="🌐 Live Feed - "+snap.size+" posts from cloud - Everyone sees same";
  },err=>{console.log(err);document.getElementById("feedStatus").innerText="⚠️ Create Firestore Database in Firebase Console → Test Mode";});
}
async function loadUsersFromCloud(){
  try{let snap=await db.collection("users").limit(20).get();let html="";snap.forEach(d=>{let u=d.data();html+=`<div class="card"><b>${u.username}</b><p>@${(u.username||"").replace(/\s/g,"").toLowerCase()} ${u.verified?"<span style='color:#FFC107'>✓ Gold</span>":""}</p><button class="btn-blue" onclick="toggleFollow(this)">Follow</button></div>`;});if(html){document.getElementById("exploreUsers").innerHTML=html;document.getElementById("adminUsers").innerHTML=html;}}catch(e){console.log(e);}
}
async function likePost(b,docId,oldLikes){let s=b.querySelector("span");if(b.classList.contains("liked")){b.classList.remove("liked");s.innerText=parseInt(s.innerText)-1;try{await db.collection("posts").doc(docId).update({likes:firebase.firestore.FieldValue.increment(-1)});}catch(e){}}else{b.classList.add("liked");s.innerText=parseInt(s.innerText)+1;try{await db.collection("posts").doc(docId).update({likes:firebase.firestore.FieldValue.increment(1)});}catch(e){}addNotif("❤️ <b>Someone</b> liked your post","like");}}
function savePost(b){let card=b.closest(".card");let clone=card.cloneNode(true);clone.querySelectorAll("button").forEach(x=>x.remove());let list=document.getElementById("savedList");if(list.innerText.includes("No saved"))list.innerHTML="";list.prepend(clone);b.classList.add("saved");b.innerHTML="🔖 Saved ✓";alert("Saved!");}
function commentPost(b){let t=prompt("Reply:");if(t){b.closest(".card").querySelector(".comments").innerHTML+=`<p><b>You:</b> ${t}</p>`;}}
function repostPost(b){b.classList.toggle("reposted");alert("Reposted!");}
function sharePost(b){alert("Link copied!");}
function sortFeed(type){let feed=document.getElementById("feed");let cards=[...feed.children];if(type==='liked')cards.sort((a,b)=>parseInt(b.dataset.likes||0)-parseInt(a.dataset.likes||0));else cards.reverse();cards.forEach(c=>feed.appendChild(c));}
async function doSearch(){let q=document.getElementById("searchInput")?.value||"";let el=document.getElementById("searchResults2");if(!el||!q){if(el)el.innerHTML="";return;}try{let snap=await db.collection("users").where("username",">=",q).where("username","<=",q+"\uf8ff").get();let html="";snap.forEach(d=>{let u=d.data();html+=`<div class="card"><b>${u.username}</b><p>@${u.username}</p><button class="btn-blue" onclick="toggleFollow(this)">Follow</button></div>`;});el.innerHTML=html||`<div class="card">No user found for <b>${q}</b></div>`;}catch(e){el.innerHTML=`<div class="card">Results for <b>${q}</b></div>`;}}
function searchTag(tag){showPage('homePage');document.getElementById("postInput").value="#"+tag+" ";alert("Showing #"+tag);}
function sendGift(btn){let g=prompt("Choose Gift:\n1 = 🌹 Rose - KSh 10\n2 = 🔥 Fire - KSh 50\n3 = 👑 Crown - KSh 200\n4 = 💎 Diamond - KSh 500");let gifts={"1":"🌹 Rose - KSh 10","2":"🔥 Fire - KSh 50","3":"👑 Crown - KSh 200","4":"💎 Diamond - KSh 500"};if(gifts[g]){alert("Gift Sent: "+gifts[g]);if(btn)btn.innerHTML="🎁 Sent ✓";addNotif("🎁 <b>Someone</b> sent you "+gifts[g],"gift");}}
function sendGiftChat(){let g=prompt("Send Gift:\n1 = Rose KSh 10\n2 = Fire KSh 50\n3 = Crown KSh 200\n4 = Diamond KSh 500");let gifts={"1":"🌹 Rose","2":"🔥 Fire","3":"👑 Crown","4":"💎 Diamond"};if(gifts[g])document.getElementById("chatBox").innerHTML+=`<div class="msg">🎁 Gift Sent: ${gifts[g]}</div>`;}
function filterNotif(type){document.querySelectorAll("#notifList .card").forEach(c=>{if(type==='all'||c.dataset.type===type)c.style.display="block";else c.style.display="none";});}
function clearNotif(){document.getElementById("notifList").innerHTML="<p>No notifications yet.</p>";document.getElementById("notifBadge").style.display="none";}
function addNotif(text,type){let div=document.createElement("div");div.className="card";div.dataset.type=type;div.innerHTML=text+" • Just now";document.getElementById("notifList").prepend(div);let badge=document.getElementById("notifBadge");badge.style.display="inline";badge.innerText=parseInt(badge.innerText||"0")+1;}
function addStory(){let f=prompt("Story text:");if(!f)return;let d=document.createElement("div");d.className="storyCircle";d.innerHTML=`<div>📸</div>You`;d.onclick=()=>viewStory("You");document.getElementById("storyRow").appendChild(d);alert("Story posted! Expires in 24h");}
function viewStory(name){alert(name+" Story • Viewers: Munga, Kamau • Expires in 24h");}
function openChat(){document.getElementById("chatBox").innerHTML=`<div class="msg other">Hi from ${document.getElementById("chatSelect").value} 👋</div>`;}
function sendChat(){let i=document.getElementById("chatInput");if(!i.value.trim())return;document.getElementById("chatBox").innerHTML+=`<div class="msg">${i.value} <span style="font-size:10px">✔️ Seen</span></div>`;i.value="";}
function sendPhotoChat(){document.getElementById("chatBox").innerHTML+=`<div class="msg">📷 Photo sent</div>`;}
function sendVoiceChat(){document.getElementById("chatBox").innerHTML+=`<div class="msg">🎤 Voice Note (0:12)</div>`;}
function showTyping(){document.getElementById("typing").innerText="Typing...";setTimeout(()=>document.getElementById("typing").innerText="",1000);}
function changePic(e){let u=URL.createObjectURL(e.target.files[0]);let p=document.getElementById("profilePic");p.src=u;p.style.display="block";document.getElementById("profileInitial").style.display="none";}
function changeCover(e){let u=URL.createObjectURL(e.target.files[0]);let c=document.getElementById("coverImg");c.src=u;c.style.display="block";}
function editProfile(){let b=prompt("New bio:",document.getElementById("bioText").innerText);if(b)document.getElementById("bioText").innerText=b;}
function toggleFollow(b){if(b.innerText==="Follow"||b.innerText==="Follow Back"){b.innerText="Following";addNotif("👤 <b>Someone</b> followed you","follow");}else{b.innerText="Follow";}}
function sendEmailOTP(){alert("Demo OTP to "+document.getElementById("emailInput").value+" : 1234");}
function verifyEmail(){if(document.getElementById("emailOTP").value==="1234"){document.getElementById("emailStatus").innerText="✅ Verified";alert("Email Verified!");}else alert("Wrong OTP");}
function sendPhoneOTP(){alert("Demo OTP: 1234");}
function verifyPhone(){if(document.getElementById("phoneOTP").value==="1234"){document.getElementById("phoneStatus").innerText="✅ Verified";alert("Phone Verified!");}else alert("Wrong OTP");}