function checkBadges() {
  if (document.querySelector(".badge-pop")) return; // so they goone at a time
  Progress.data.badges = Progress.data.badges || [];
  const u = UNITS.findIndex((_, i) => Progress.unitDone(i) && !Progress.data.badges.includes(i));
  if (u < 0) return;
  Progress.data.badges.push(u); Progress.save();
  const box = document.createElement("dialog");
  box.className = "badge-pop";
  box.setAttribute("aria-labelledby", "badge-name");
  box.innerHTML = `${ICON.badge}<p>Badge earned</p><h2 id="badge-name">${UNITS[u].badge}</h2>
    <p>You finished Unit ${u + 1}: ${UNITS[u].title}.</p>
    <form method="dialog"><button class="btn">Keep going</button></form>`;
  box.addEventListener("close", () => { box.remove(); checkBadges(); });
  document.body.append(box);
  box.showModal();
}
