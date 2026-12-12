/* ===== FUNGUA CREATOR DASHBOARD KWA USAHIHI (BILA KUZUIA APP) ===== */
(function () {
  let prevPageId = "page-profile";

  function showDashboard() {
    const active = document.querySelector(".page.active");
    if (active && active.id && active.id !== "page-creator-dashboard") {
      prevPageId = active.id;
    }

    // Funga menu / sheet ikiwa imefunguka
    document.querySelectorAll(".open, .active").forEach((el) => {
      if (
        el.id &&
        (el.id.includes("menu") || el.id.includes("sheet") || el.id.includes("drawer"))
      ) {
        el.classList.remove("open", "active");
      }
    });

    const dashPage = document.getElementById("page-creator-dashboard");
    if (!dashPage) return;

    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    dashPage.classList.add("active");

    if (typeof window.shaimaRefreshDashboard === "function") {
      window.shaimaRefreshDashboard();
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function findDashboardTrigger(startNode) {
    let cur = startNode;
    let steps = 0;

    while (cur && cur !== document.body && steps < 5) {
      if (cur.id === "dash-back-btn" || cur.id === "dash-refresh-btn") return null;
      if (cur.closest && cur.closest("#page-creator-dashboard")) return null;

      const id = (cur.id || "").toLowerCase();
      if (
        id === "row-creator-dashboard" ||
        id.includes("creator-dashboard") ||
        id.includes("open-dashboard") ||
        id.includes("btn-dashboard")
      ) {
        return cur;
      }

      const tag = cur.tagName ? cur.tagName.toLowerCase() : "";
      if (tag === "button" || tag === "a" || cur.getAttribute("role") === "button" || cur.classList.contains("menu-item") || cur.classList.contains("row")) {
        const txt = (cur.textContent || "").trim().toLowerCase();
        if (txt === "creator dashboard" || txt === "dashboard") {
          return cur;
        }
      }

      cur = cur.parentElement;
      steps++;
    }
    return null;
  }

  document.addEventListener("click", function (e) {
    const trigger = findDashboardTrigger(e.target);
    if (!trigger) return;

    e.preventDefault();
    showDashboard();
  });

  document.addEventListener("click", function (e) {
    const back = e.target.closest("#dash-back-btn");
    if (!back) return;

    e.preventDefault();
    const targetId =
      prevPageId && prevPageId !== "page-creator-dashboard" ? prevPageId : "page-profile";
    const targetPage = document.getElementById(targetId) || document.getElementById("page-home");
    if (!targetPage) return;

    document.querySelectorAll(".page").forEach((p) => p.classList.remove("active"));
    targetPage.classList.add("active");
    window.scrollTo({ top: 0, behavior: "instant" });
  });
})();
