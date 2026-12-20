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
const auth = firebase.auth();
const db = firebase.firestore();
auth.useDeviceLanguage();

window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', { 'size': 'normal' });

let confirmationResult = null;
let currentUser = null;
let myProfile = null;

function showLogin(type){
  document.getElementById('phoneLogin').classList.toggle('hidden', type !== 'phone');
  document.getElementById('emailLogin').classList.toggle('hidden', type !== 'email');
  document.getElementById('phoneTabBtn').classList.toggle('sec', type !== 'phone');
  document.getElementById('emailTabBtn').classList.toggle('sec', type !== 'email');
}

function formatPhone(p){
  p = p.trim().replace(/\s/g,'');
  if(p.startsWith('0')) return '+254' + p.slice(1);
  if(p.startsWith('254')) return '+' + p;
  return p;
}

// --- PHONE ---
async function sendOTP(){
  const phone = formatPhone(document.getElementById('phone').value);
  document.getElementById('status').innerText = 'Sending real SMS to ' + phone + '...';
  try{
    confirmationResult = await auth.signInWithPhoneNumber(phone, window.recaptchaVerifier);
    document.getElementById('otpBox').classList.remove('hidden');
    document.getElementById('status').innerText = '✅ SMS sent! Check phone.';
  }catch(e){ document.getElementById('status').innerText = '❌ ' + e.message; }
}

async function verifyOTP(){
  const code = document.getElementById('otp').value.trim();
  try{
    const r = await confirmationResult.confirm(code);
    currentUser = r.user;
    checkProfile();
  }catch(e){ document.getElementById('status').innerText = '❌ Wrong code: ' + e.message; }
}

// --- EMAIL ---
async function emailSignup(){
  const email = document.getElementById('email').value.trim();
  const pass = document.getElementById('emailPass').value;
  if(!email || pass.length < 6){ document.getElementById('status').innerText = '❌ Enter valid email + 6+ password'; return; }
  document.getElementById('status').innerText = 'Creating email account...';
  try{
    const r = await auth.createUserWithEmailAndPassword(email, pass);
    currentUser = r.user;
    document.getElementById('status').innerText = '✅ Email account created!';
    checkProfile();
  }catch(e){ document.getElementById('status').innerText = '❌ ' + e.message; }
}

async function emailLogin(){
  const email = document.getElementById('email').value.trim();
  const pass = document.getElementById('emailPass').value;
  if(!email || !pass){ document.getElementById('status').innerText = '❌ Enter email + password'; return; }
  document.getElementById('status').innerText = 'Logging in...';
  try{
    const r = await auth.signInWithEmailAndPassword(email, pass);
    currentUser = r.user;
    checkProfile();
  }catch(e){ document.getElementById('status').innerText = '❌ ' + e.message; }
}

// --- SHARED: PROFILE / POSTS / CHAT ---
async function checkProfile(){
  const doc = await db.collection('users').doc(currentUser.uid).get();
  document.getElementById('loginBox').classList.add('hidden');
  document.getElementById('app').classList.remove('hidden');
  if(doc.exists){
    myProfile = doc.data();
    document.getElementById('myName').innerText = '@' + myProfile.username;
  } else {
    document.getElementById('profileBox').classList.remove('hidden');
  }
  loadPosts();
  loadChat();
}

async function saveProfile(){
  const name = document.getElementById('displayName').value.trim();
  const username = document.getElementById('username').value.trim().toLowerCase().replace(/\s/g,'');
  if(!name || !username){ alert('Fill name and username'); return; }
  myProfile = { name, username, phone: currentUser.phoneNumber || '', email: currentUser.email || '', createdAt: firebase.firestore.FieldValue.serverTimestamp() };
  await db.collection('users').doc(currentUser.uid).set(myProfile);
  document.getElementById('profileBox').classList.add('hidden');
  document.getElementById('myName').innerText = '@' + username;
  alert('✅ Account saved in Firebase!');
}

async function createPost(){
  const text = document.getElementById('postText').value.trim();
  if(!text) return;
  await db.collection('posts').add({ text, name: myProfile.name, username: myProfile.username, uid: currentUser.uid, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  document.getElementById('postText').value = '';
}

function loadPosts(){
  db.collection('posts').orderBy('createdAt','desc').limit(30).onSnapshot(snap=>{
    let html = '';
    snap.forEach(d=>{ const p = d.data(); html += `<div class="post"><b>${p.name||'User'}</b> <span style="color:#94a3b8">@${p.username||''}</span><p>${p.text}</p></div>`; });
    document.getElementById('posts').innerHTML = html || '<p>No posts yet. Be first!</p>';
  });
}

async function sendMessage(){
  const text = document.getElementById('chatInput').value.trim();
  if(!text) return;
  await db.collection('messages').add({ text, name: myProfile.name, username: myProfile.username, uid: currentUser.uid, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  document.getElementById('chatInput').value = '';
}

function loadChat(){
  db.collection('messages').orderBy('createdAt','asc').limit(50).onSnapshot(snap=>{
    let html = '';
    snap.forEach(d=>{ const m = d.data(); const isMe = m.uid === currentUser.uid; html += `<div class="msg ${isMe?'me':''}"><b>${m.name}</b>: ${m.text}</div>`; });
    const el = document.getElementById('messages');
    el.innerHTML = html;
    el.scrollTop = el.scrollHeight;
  });
}

function showTab(t){
  document.getElementById('feedTab').classList.toggle('hidden', t !== 'feed');
  document.getElementById('chatTab').classList.toggle('hidden', t !== 'chat');
}

function logout(){ auth.signOut().then(()=>location.reload()); }

auth.onAuthStateChanged(u=>{ if(u){ currentUser = u; checkProfile(); } });