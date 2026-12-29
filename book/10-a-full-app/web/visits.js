fetch("/api/visits").then((r) => r.json()).then((d) => { document.getElementById("n").textContent = d.visits; });
