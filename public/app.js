// CONFIG FIREBASE

const firebaseConfig = {
  apiKey: "AIzaSyCq2lQnID4SSkFIKh_ja6paB4aHuq4KU0M",
  authDomain: "proyectercerparcial.firebaseapp.com",
  databaseURL: "https://proyectercerparcial-default-rtdb.firebaseio.com",
  projectId: "proyectercerparcial",
  storageBucket: "proyectercerparcial.appspot.com",
  messagingSenderId: "39792129165",
  appId: "1:39792129165:web:631ce9e0c7fb657a135ec4"
};

firebase.initializeApp(firebaseConfig)

const db = firebase.firestore();
// Usuario global

// =============================
// AUTH
// =============================
firebase.auth().signInWithEmailAndPassword("admin@correo.com","123456")
//firebase.auth().onAuthStateChanged(user => {

cargarDashboard();

// esperar a que el DOM esté listo
setTimeout(() => {
cargarDashboard();
}, 300);

const el = document.getElementById("usuarioActual");
if(el){
}


// =============================
// LOGOUT
// =============================
document.addEventListener("DOMContentLoaded", () => {

const btn = document.getElementById("btnLogout");

if(btn){
btn.addEventListener("click", async () => {

await firebase.auth().signOut();
window.location.href = "index.html";

});
}

});


// =============================
// DASHBOARD
// =============================
function cargarDashboard(){
  cargarCVs();
  cargarUsuariosActivos();
  cargarSesiones();
  cargarGraficaUsuarios();
}


// =============================
// CVs
// =============================
async function cargarCVs(){

  const tabla = document.getElementById("tablaCVs");
  if(!tabla) return;

  const snapshot = await db.collection("analisisCV").get();

  let html = "";

  snapshot.forEach(doc => {

    const data = doc.data();

    let color = "black";
    if(data.estado === "Aprobado") color = "green";
    if(data.estado === "Rechazado") color = "red";

    html += `
    <tr>
      <td><a href="${data.archivo || "#"}" target="_blank">Ver CV</a></td>
      <td>${data.resultado?.perfil || "Sin perfil"}</td>
      <td>${data.resultado?.motivo || "Sin análisis"}</td>
      <td style="color:${color}">${data.estado || "Pendiente"}</td>
      <td>
        <button onclick="aprobarCV('${doc.id}')">Aprobar</button>
        <button onclick="rechazarCV('${doc.id}')">Rechazar</button>
      </td>
    </tr>
    `;
  });

  tabla.innerHTML = html;
}


// =============================
// BOTONES 
// =============================
window.aprobarCV = async function(id){
  await db.collection("analisisCV").doc(id).update({
    estado: "Aprobado"
  });
  cargarCVs();
}

window.rechazarCV = async function(id){
  await db.collection("analisisCV").doc(id).update({
    estado: "Rechazado"
  });
  cargarCVs();
}


// =============================
// USUARIOS
// =============================
async function cargarUsuarios(){

  const tabla = document.getElementById("tablaUsuarios");
  if(!tabla) return;

  const snapshot = await db.collection("usuarios").get();

  let html = "";

  snapshot.forEach(doc => {
    const data = doc.data();

    html += `
    <tr>
      <td>${data.email || "Sin email"}</td>
      <td>${data.logins || 0}</td>
    </tr>
    `;
  });

  tabla.innerHTML = html;
}


// =============================
// Grafica
// =============================
async function cargarUsuariosActivos(){

  const snapshot = await db.collection("usuarios").get();

  const el = document.getElementById("usuariosActivos");
  if(el) el.innerText = snapshot.size;
}


async function cargarSesiones(){

  const snapshot = await db.collection("logs").get();

  let total = 0;

  snapshot.forEach(doc=>{
    if(doc.data().accion === "login") total++;
  });

  const el = document.getElementById("sesionesHoy");
  if(el) el.innerText = total;
}


// =============================
// NAVEGACIÓN
// =============================
window.cambiarSeccion = function(id){

  ["dashboard","seccionUsuarios"].forEach(sec=>{
    const el = document.getElementById(sec);
    if(el) el.style.display = "none";
  });

  const target = document.getElementById(id);
  if(target) target.style.display = "block";
}

window.irUsuarios = function(){
  cambiarSeccion("seccionUsuarios");
  cargarUsuarios();
}

let grafica = null;

async function cargarGraficaUsuarios(){

  const ctx = document.getElementById("graficaUsuarios");

  if(!ctx){
    console.log("No existe canvas");
    return;
  }

  const snapshot = await db.collection("usuarios").get();

  let total = snapshot.size;

  // datos simulados (puedes mejorarlo luego)
  const data = [0, total];

  if(grafica){
    grafica.destroy();
  }

  grafica = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ["Inicio", "Actual"],
      datasets: [{
        label: 'Usuarios',
        data: data,
        tension: 0.3
      }]
    },
    options: {
      responsive: true
    }
  });

}
//Desde aqui estamos viendo lo ultimo del lateral
firebase.auth().onAuthStateChanged(async user => {

  if(user){

    const ref = db.collection("usuarios").doc(user.uid);

    const doc = await ref.get();

    if(doc.exists){

      await ref.update({
        logins: firebase.firestore.FieldValue.increment(1),
        online: true,
        lastLogin: new Date()
      });

    }else{

      await ref.set({
        email: user.email,
        logins: 1,
        online: true,
        uid: user.uid,
        lastLogin: new Date()
      });

    }

  }

});

async function cargarUsuarios(){

  const tabla = document.getElementById("tablaUsuarios");

  if(!tabla) return;

  const snapshot = await db.collection("usuarios").get();

  let html = "";

  snapshot.forEach(doc => {

    const data = doc.data();

    let estado = data.online ? "🟢 Activo" : "🔴 Inactivo";

    html += `
    <tr>
      <td>${data.email || "Sin email"}</td>
      <td>${data.logins || 0}</td>
      <td>${estado}</td>
    </tr>
    `;
  });

  tabla.innerHTML = html;
}

async function cargarUsuarios(){

  const tabla = document.getElementById("tablaUsuarios");

  if(!tabla) return;

  const snapshot = await db.collection("usuarios").get();

  let html = "";

  snapshot.forEach(doc => {

    const data = doc.data();

    let estado = data.online ? "🟢 Activo" : "🔴 Inactivo";

    html += `
    <tr>
      <td>${data.email || "Sin email"}</td>
      <td>${data.logins || 0}</td>
      <td>${estado}</td>
    </tr>
    `;
  });

  tabla.innerHTML = html;
}