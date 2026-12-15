const vehicles = [
  {id:"EV-01",session:"1",arrival:0,energy:4.90},
  {id:"EV-02",session:"1130",arrival:0,energy:10.51},
  {id:"EV-03",session:"1131",arrival:18,energy:12.32},
  {id:"EV-04",session:"2",arrival:22,energy:15.64}
];
const $ = id => document.getElementById(id);
let running = false;
function setPort(port, vehicle, state, progress=0){
  $(`${port.toLowerCase()}-state`).textContent = vehicle ? `${vehicle} · ${state}` : "Available";
  $(`${port.toLowerCase()}-badge`).textContent = vehicle ? "CHARGING" : "IDLE";
  $(`${port.toLowerCase()}-progress`).style.width = `${progress}%`;
  $(`port-${port.toLowerCase()}`).style.borderColor = vehicle ? "#b8d7ff" : "#e4ebf2";
}
function resetUI(){
  setPort("P1",null);setPort("P2",null);
  $("queue-list").textContent="No vehicles waiting";$("queue-count").textContent="0 vehicles";
  $("m-wait").innerHTML='0.0 <i>min</i>';$("m-energy").innerHTML='43.37 <i>kWh</i>';
  $("result-title").textContent="Simulation running";$("result-copy").textContent="Processing the four sample charging sessions.";
  $("sim-status").textContent="Simulation in progress";
  $("vehicle-rows").innerHTML=vehicles.map(v=>`<tr><td>${v.id}</td><td>${v.session}</td><td>${String(v.arrival).padStart(2,"0")} min</td><td>${v.energy.toFixed(2)} kWh</td><td>—</td><td><span class="tag pending">Pending</span></td></tr>`).join("");
}
function wait(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
async function runSimulation(){
  if(running)return;running=true;$("run-btn").disabled=true;$("run-btn").textContent="Running…";resetUI();
  const rows=[...$("vehicle-rows").querySelectorAll("tr")];
  const assignments=["P1","P2","P1","P2"];
  for(let i=0;i<vehicles.length;i++){
    await wait(650);
    const v=vehicles[i],port=assignments[i];
    rows[i].children[4].textContent=port;
    rows[i].children[5].innerHTML='<span class="tag done">Completed</span>';
    setPort(port,v.id,"charging",100);
    $("sim-status").textContent=`${v.id} assigned to ${port}`;
    $("queue-list").textContent="No vehicles waiting";$("queue-count").textContent="0 vehicles";
  }
  await wait(650);setPort("P1",null);setPort("P2",null);
  $("sim-status").textContent="Simulation completed";
  $("result-title").textContent="All 4 vehicles completed charging";
  $("result-copy").textContent="In the selected four-session scenario, no vehicle needed to wait. Both ports are now available.";
  $("m-wait").innerHTML='0.0 <i>min</i>';$("m-energy").innerHTML='43.37 <i>kWh</i>';
  $("run-btn").textContent="↻ Run again";$("run-btn").disabled=false;running=false;
}
$("run-btn").addEventListener("click",runSimulation);
