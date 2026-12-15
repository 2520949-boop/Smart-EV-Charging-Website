// Queue activity explainer for the verified Python run.
const queueButton = document.getElementById("demoButton");
const queueOutput = document.getElementById("demoOutput");
if (queueButton && queueOutput) {
  queueButton.addEventListener("click", () => {
    queueOutput.innerHTML = "<b>Queue activity:</b><br>1. EV927 was charging on Port P1.<br>2. EV928 was charging on Port P2.<br>3. EV1733 arrived while both ports were busy and joined the queue.<br>4. EV927 completed its session. EV1733 waited 10.85 minutes in total, then started charging on Port P1.";
    queueButton.textContent = "Queue activity shown ✓";
  });
}

// Interactive JavaScript front-end demonstration (separate from the Python backend).
const startButton = document.getElementById("startSimulation");
if (startButton) {
  const cars = [
    {id:"EV927", arrival:0, duration:4, port:"P1"},
    {id:"EV928", arrival:1, duration:3, port:"P2"},
    {id:"EV1733", arrival:2, duration:3, port:"P1"},
    {id:"EV929", arrival:3, duration:2, port:"P2"}
  ];
  const portEls = [document.getElementById("port1"), document.getElementById("port2")];
  const queueList = document.getElementById("queueList");
  const queueCount = document.getElementById("queueCount");
  const log = document.getElementById("activityLog");
  const completedEl = document.getElementById("completedCount");
  const waitedEl = document.getElementById("waitedCount");
  const elapsedEl = document.getElementById("elapsedTime");
  let running = false;

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const addLog = message => {
    const p = document.createElement("p");
    p.innerHTML = message;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  };
  const renderQueue = queue => {
    queueCount.textContent = queue.length;
    queueList.innerHTML = queue.length
      ? queue.map(car => `<div class="queue-item">⏳ <b>${car.id}</b> — Waiting</div>`).join("")
      : '<p class="empty-state">No vehicles waiting</p>';
  };
  const setPort = (index, car, progress=0) => {
    const el = portEls[index];
    el.classList.toggle("busy", Boolean(car));
    el.querySelector(".port-status").textContent = car ? "Charging" : "Available";
    el.querySelector(".port-vehicle").textContent = car ? car.id : "No vehicle";
    el.querySelector(".progress i").style.width = `${progress}%`;
  };

  startButton.addEventListener("click", async () => {
    if (running) return;
    running = true;
    startButton.disabled = true;
    startButton.textContent = "Simulation running…";
    log.innerHTML = "";
    cars.forEach(car => { car.started = false; car.done = false; car.waited = false; });
    let queue = [], active = [null, null], completed = 0, waited = 0;
    renderQueue(queue); setPort(0,null); setPort(1,null);
    addLog("<b>Start:</b> Station is ready. Two ports are available.");

    for (let minute = 0; minute <= 10; minute++) {
      elapsedEl.textContent = `${minute} min`;
      // New arrivals join the line in arrival order.
      cars.filter(car => car.arrival === minute).forEach(car => {
        addLog(`<b>${car.id}</b> arrived at minute ${minute}.`);
        const free = active.findIndex(slot => slot === null);
        if (free >= 0) {
          active[free] = car; car.started = true; car.startedAt = minute;
          addLog(`<b>${car.id}</b> started charging on Port P${free+1}.`);
        } else {
          car.waited = true; waited++; queue.push(car);
          addLog(`<b>${car.id}</b> joined the FIFO waiting queue.`);
        }
      });

      // Advance active charging sessions.
      for (let i=0;i<2;i++) {
        const car = active[i];
        if (car) {
          const elapsed = minute - car.startedAt;
          const progress = Math.min(100, Math.max(8, ((elapsed+1)/car.duration)*100));
          setPort(i,car,progress);
          if (elapsed + 1 >= car.duration) {
            addLog(`<b>${car.id}</b> completed charging on Port P${i+1}.`);
            car.done = true; active[i] = null; completed++;
            setPort(i,null);
          }
        }
      }

      // Assign the first waiting vehicle to any newly available port.
      for (let i=0;i<2;i++) {
        if (!active[i] && queue.length) {
          const next = queue.shift();
          active[i] = next; next.started = true; next.startedAt = minute;
          addLog(`<b>${next.id}</b> left the queue and started on Port P${i+1}.`);
          setPort(i,next,5);
        }
      }
      // Set start time for vehicles that began on arrival.
      active.forEach(car => { if (car && car.startedAt === undefined) car.startedAt = minute; });
      renderQueue(queue);
      completedEl.textContent = `${completed} / 4`;
      waitedEl.textContent = waited;
      if (completed === 4) break;
      await wait(650);
    }
    elapsedEl.textContent = "Complete";
    addLog("<b>Finished:</b> All four demo vehicles have completed their sessions.");
    startButton.disabled = false;
    startButton.textContent = "↻ Run Again";
    running = false;
  });
}
