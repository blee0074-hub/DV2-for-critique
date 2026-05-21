console.log("main.js loaded");

const sharedTheme = {
  autosize: { type: "fit", contains: "padding" },
  background: null,
  config: {
    view: { stroke: null },
    font: "Inter, Arial, sans-serif",
    title: {
      anchor: "start",
      fontSize: 19,
      subtitleFontSize: 12,
      color: "#12100e",
      subtitleColor: "#6f675f",
      fontWeight: 800
    },
    axis: {
      labelColor: "#544d46",
      titleColor: "#12100e",
      gridColor: "rgba(18,16,14,0.08)",
      domainColor: "rgba(18,16,14,0.15)",
      tickColor: "rgba(18,16,14,0.15)",
      labelFontSize: 12,
      titleFontSize: 12,
      labelPadding: 6
    },
    legend: {
      labelColor: "#544d46",
      titleColor: "#12100e",
      labelFontSize: 12,
      titleFontSize: 12,
      orient: "bottom"
    },
    header: {
      labelColor: "#12100e",
      titleColor: "#12100e"
    },
    range: {
      category: ["#ff7a1a", "#214e80", "#0d7f86", "#d6a74f", "#7c736b", "#1b1b1b"]
    }
  }
};

const sizeOverrides = {
  "#mode-share": { width: "container", height: 340 },
  "#mode-donut": { width: "container", height: 340 },
  "#freight-timeseries": { width: "container", height: 380 },
  "#route-map": { width: "container", height: 660 },
  "#route-importance": { width: "container", height: 340 },
  "#state-roles": { width: "container", height: 340 },
  "#port-map": { width: "container", height: 360 },
  "#ports-ranking": { width: "container", height: 360 },
  "#congestion-chart": { width: "container", height: 340 },
  "#rail-performance-chart": { width: "container", height: 340 },
  "#future-projection": { width: "container", height: 340 },
  "#future-pressure": { width: "container", height: 340 }
};

let routeMapSpecCache = null;
let routeMapExpandedResult = null;

const freightCityStories = {
  Melbourne: {
    eyebrow: "Southern freight hub",
    role: "Container gateway + national distribution centre",
    story:
      "Melbourne anchors one of Australia’s busiest container and interstate freight corridors, linking port flows with road, rail, warehouses and consumer markets across the south-east.",
    chips: ["Port gateway", "Road/Rail", "Consumer freight"]
  },
  Sydney: {
    eyebrow: "East-coast demand hub",
    role: "Major consumer market + port gateway",
    story:
      "Sydney concentrates population, imports and last-mile demand. Freight pressure here is shaped by dense urban consumption, port access and corridor links north and south.",
    chips: ["Port Botany", "Urban freight", "East coast"]
  },
  Brisbane: {
    eyebrow: "Northern east-coast gateway",
    role: "Queensland distribution anchor",
    story:
      "Brisbane connects interstate freight with Queensland’s regional network, acting as a major gateway for goods moving between capital-city markets and northern supply chains.",
    chips: ["Gateway city", "Road/Rail", "Regional link"]
  },
  Adelaide: {
    eyebrow: "Crossroads city",
    role: "Interstate rail and road connector",
    story:
      "Adelaide sits at a strategic junction between eastern markets, Western Australia and the north-south corridor to Darwin, making it more important than its population size suggests.",
    chips: ["Corridor hub", "Interstate rail", "Network bridge"]
  },
  Perth: {
    eyebrow: "Western gateway",
    role: "Remote capital + Indian Ocean freight node",
    story:
      "Perth links Western Australia’s domestic distribution network with long-distance interstate rail and port flows, making distance and corridor resilience especially important.",
    chips: ["Western gateway", "Long distance", "Port link"]
  },
  Darwin: {
    eyebrow: "Northern access point",
    role: "Strategic northern gateway",
    story:
      "Darwin gives the national freight system a northern outlet, connecting remote supply chains, defence logistics and potential Asia-facing trade routes.",
    chips: ["Northern gateway", "Remote freight", "Strategic access"]
  },
  Cairns: {
    eyebrow: "Regional gateway",
    role: "Far North Queensland access point",
    story:
      "Cairns represents the challenge of serving regional and northern communities, where freight networks must stretch far beyond the major capital-city corridor spine.",
    chips: ["Regional freight", "Northern QLD", "Access"]
  },
  "Port Hedland": {
    eyebrow: "Bulk export powerhouse",
    role: "Iron ore and heavy-haul export gateway",
    story:
      "Port Hedland is a reminder that Australia’s freight task is not only supermarket goods. Bulk export corridors can carry enormous volumes over specialised rail and port systems.",
    chips: ["Bulk exports", "Heavy rail", "Mining supply chain"]
  },
  Newcastle: {
    eyebrow: "Bulk freight gateway",
    role: "Coal, bulk and industrial port node",
    story:
      "Newcastle connects inland production regions with global bulk export markets, showing how freight corridors can be built around specialised commodities.",
    chips: ["Bulk gateway", "Hunter corridor", "Export freight"]
  },
  Kalgoorlie: {
    eyebrow: "Inland rail node",
    role: "Transcontinental corridor point",
    story:
      "Kalgoorlie sits along the east-west freight spine, showing how inland nodes keep long-distance supply chains connected across Australia’s vast geography.",
    chips: ["Inland node", "Rail corridor", "East-west spine"]
  }
  ,
  Townsville: {
    eyebrow: "North Queensland freight node",
    role: "Coastal gateway for regional and minerals freight",
    story:
      "Townsville links north Queensland communities, agriculture, minerals and port flows into the national road and rail system.",
    chips: ["Regional gateway", "Port link", "Minerals freight"]
  },
  "Mount Isa": {
    eyebrow: "Inland mining corridor",
    role: "Minerals freight anchor",
    story:
      "Mount Isa shows how inland resource regions depend on long road and rail corridors to reach ports, processing centres and capital-city markets.",
    chips: ["Mining freight", "Inland corridor", "Long distance"]
  },
  Toowoomba: {
    eyebrow: "Inland access point",
    role: "Gateway between Brisbane and inland Queensland",
    story:
      "Toowoomba sits on a strategic inland freight path, helping move agricultural, regional and interstate freight around the south-east Queensland network.",
    chips: ["Inland gateway", "Road freight", "Regional link"]
  },
  "Port Augusta": {
    eyebrow: "National junction",
    role: "Crossroads for east-west and north-south movement",
    story:
      "Port Augusta is a small city with a large network role, sitting near the meeting point of routes to Perth, Darwin, Adelaide and the eastern states.",
    chips: ["Corridor junction", "Rail spine", "Strategic access"]
  },
  "Broken Hill": {
    eyebrow: "Inland connector",
    role: "Minerals and interstate freight node",
    story:
      "Broken Hill highlights the importance of inland freight links that connect production regions with ports and capital-city demand centres.",
    chips: ["Inland node", "Minerals freight", "Interstate route"]
  },
  Geelong: {
    eyebrow: "Southern port node",
    role: "Port, manufacturing and regional freight gateway",
    story:
      "Geelong adds extra capacity to Victoria’s freight network, linking port activity, manufacturing supply chains and regional road corridors.",
    chips: ["Port link", "Manufacturing", "Regional freight"]
  },
  Portland: {
    eyebrow: "Regional bulk port",
    role: "South-west export and bulk freight gateway",
    story:
      "Portland shows how smaller ports can still matter nationally when they specialise in bulk exports and regional production flows.",
    chips: ["Bulk exports", "Regional port", "Road/Rail"]
  },
  Bunbury: {
    eyebrow: "South-west WA node",
    role: "Regional port and distribution point",
    story:
      "Bunbury connects Western Australia’s south-west production regions with port activity and Perth-linked distribution networks.",
    chips: ["Regional port", "WA freight", "Distribution"]
  },
  Albany: {
    eyebrow: "Regional sea gateway",
    role: "Southern WA port and regional access point",
    story:
      "Albany represents the role of regional ports in connecting agricultural and regional economies to wider domestic and export supply chains.",
    chips: ["Regional gateway", "Port link", "Agriculture"]
  },
  Hobart: {
    eyebrow: "Tasmanian southern node",
    role: "Island-state freight demand centre",
    story:
      "Hobart shows that freight resilience is not only mainland corridors; island-state supply chains depend heavily on sea links and internal road networks.",
    chips: ["Island freight", "Consumer freight", "Port access"]
  },
  Launceston: {
    eyebrow: "Tasmanian connector",
    role: "Inland distribution link",
    story:
      "Launceston links Tasmania’s northern ports with inland demand, agriculture and the southern route toward Hobart.",
    chips: ["Inland link", "Regional freight", "Tasmania"]
  },
  Devonport: {
    eyebrow: "Bass Strait gateway",
    role: "Sea freight connection to mainland Australia",
    story:
      "Devonport is a key reminder that some freight corridors are maritime first, connecting Tasmania’s economy with mainland markets across Bass Strait.",
    chips: ["Sea freight", "Port gateway", "Island link"]
  },
  Geraldton: {
    eyebrow: "Mid-west port node",
    role: "Regional export and supply-chain access point",
    story:
      "Geraldton supports mid-west Western Australia by linking regional production, port activity and long-distance road freight routes.",
    chips: ["Regional port", "Export freight", "WA corridor"]
  },
  Katherine: {
    eyebrow: "Northern connector",
    role: "Remote access point on the Darwin corridor",
    story:
      "Katherine helps connect the Northern Territory’s remote supply chains with Darwin and the long north-south freight spine.",
    chips: ["Remote access", "Northern gateway", "Corridor link"]
  }

};


const freightCorridorStories = {
  "Melbourne–Sydney": {
    eyebrow: "High-demand east coast corridor",
    role: "Major population and interstate freight link",
    story:
      "This corridor links Australia’s two largest consumer markets and carries a dense mix of retail, parcels, food, manufacturing and interstate freight.",
    chips: ["Road/Rail", "Capital cities", "High demand"]
  },
  "Sydney–Brisbane": {
    eyebrow: "East coast growth corridor",
    role: "Consumer freight and interstate distribution route",
    story:
      "This route connects New South Wales and Queensland demand centres, with pressure from population growth, ports and long-haul road movement.",
    chips: ["Road/Rail", "Urban demand", "Port access"]
  },
  "Melbourne–Adelaide": {
    eyebrow: "Southern interstate link",
    role: "Capital-city and regional freight corridor",
    story:
      "This corridor moves goods between Victoria and South Australia while also supporting regional towns and manufacturing supply chains along the route.",
    chips: ["Road/Rail", "Regional link", "Interstate"]
  },
  "Adelaide–Perth": {
    eyebrow: "East-west spine",
    role: "Long-distance transcontinental rail corridor",
    story:
      "This route shows the scale problem in Australian freight: enormous distances mean rail becomes critical for resilient interstate supply chains.",
    chips: ["Rail spine", "Long distance", "Interstate"]
  },
  "Adelaide–Darwin": {
    eyebrow: "North-south spine",
    role: "Strategic rail access to northern Australia",
    story:
      "This corridor connects southern markets with the Northern Territory, remote supply chains and strategic northern access.",
    chips: ["Rail spine", "Remote freight", "Strategic access"]
  },
  "Brisbane–Cairns": {
    eyebrow: "Queensland coastal corridor",
    role: "Regional and coastal distribution route",
    story:
      "This corridor stretches freight service beyond the capital-city spine, supporting coastal communities, agriculture, ports and tourism regions.",
    chips: ["Road/Rail", "Regional freight", "Coastal route"]
  },
  "Perth–Kalgoorlie": {
    eyebrow: "Western inland connector",
    role: "WA access to the national east-west spine",
    story:
      "This section links Perth to the transcontinental route, connecting Western Australia’s capital with inland resource and interstate freight flows.",
    chips: ["Rail corridor", "WA freight", "Inland node"]
  },
  "Pilbara heavy-haul": {
    eyebrow: "Bulk export system",
    role: "Specialised mining rail and port corridor",
    story:
      "The Pilbara shows a different freight world: specialised heavy-haul rail moves bulk commodities at massive scale into export ports.",
    chips: ["Bulk exports", "Heavy rail", "Port gateway"]
  },
  "Hunter Valley–Newcastle": {
    eyebrow: "Bulk export corridor",
    role: "Inland production to port movement",
    story:
      "The Hunter route shows how a corridor can be shaped around one dominant flow: moving bulk commodities from inland production areas to export terminals.",
    chips: ["Bulk freight", "Port gateway", "Industrial"]
  },
  "Brisbane–Mount Isa inland route": {
    eyebrow: "Inland Queensland route",
    role: "Remote and minerals freight access corridor",
    story:
      "This route connects Brisbane with inland Queensland towns and resource regions, showing the long reach required to supply remote production zones.",
    chips: ["Road freight", "Mining supply", "Remote access"]
  },
  "Adelaide–Broken Hill–Sydney": {
    eyebrow: "Inland interstate bridge",
    role: "Alternative inland link between south and east",
    story:
      "This corridor highlights how inland routes provide network redundancy and connect mining and regional centres with capital-city freight demand.",
    chips: ["Road/Rail", "Inland link", "Resilience"]
  },
  "Melbourne–Geelong–Portland": {
    eyebrow: "Victorian port chain",
    role: "Regional ports and manufacturing corridor",
    story:
      "This corridor adds regional port capacity and connects south-west Victorian production with Melbourne’s larger distribution system.",
    chips: ["Port link", "Regional freight", "Manufacturing"]
  },
  "Perth–Bunbury–Albany": {
    eyebrow: "South-west WA corridor",
    role: "Regional distribution and port access route",
    story:
      "This route shows how capital-city freight systems branch into regional production and port networks beyond the main interstate spine.",
    chips: ["Road freight", "Regional ports", "WA corridor"]
  },
  "Tasmanian freight spine": {
    eyebrow: "Island-state route",
    role: "Internal freight spine linked to sea freight",
    story:
      "Tasmania’s freight depends on internal road and rail movement plus Bass Strait sea links, making port access and resilience especially important.",
    chips: ["Road/Rail", "Sea freight", "Tasmania"]
  },
  "Townsville–Mount Isa minerals route": {
    eyebrow: "North Queensland minerals route",
    role: "Inland resource freight to coastal gateway",
    story:
      "This route links inland mining regions with coastal port and processing gateways, showing how freight geography follows production geography.",
    chips: ["Rail corridor", "Mining freight", "Port access"]
  },
  "Perth–Geraldton regional route": {
    eyebrow: "Mid-west WA access route",
    role: "Regional export and supply corridor",
    story:
      "This route links Perth with mid-west regional production and port activity, adding detail beyond the major capital-to-capital corridors.",
    chips: ["Road freight", "Regional port", "WA access"]
  },
  "Darwin–Katherine access route": {
    eyebrow: "Northern access route",
    role: "Remote supply-chain connector",
    story:
      "This route shows the early section of the northern freight spine, connecting Darwin with remote communities and inland supply chains.",
    chips: ["Road/Rail", "Remote access", "Northern gateway"]
  }
};

function deepMerge(target, source) {
  const output = { ...target };

  if (typeof target === "object" && typeof source === "object") {
    Object.keys(source).forEach((key) => {
      if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
        output[key] = deepMerge(target[key] || {}, source[key]);
      } else {
        output[key] = source[key];
      }
    });
  }

  return output;
}

function getDefaultInspectorMarkup() {
  return `
    <div class="route-map-inspector__eyebrow">Network inspector</div>
    <h4>Hover a route or node</h4>
    <p class="route-map-inspector__role">Freight role will appear here</p>
    <p class="route-map-inspector__story">Move across the map to inspect how corridors, ports, rail links and inland nodes connect the national freight system.</p>
    <div class="route-map-inspector__meta">
      <span>Road</span><span>Rail</span><span>Ports</span>
    </div>
  `;
}

function getMapInspector(selector) {
  const inspector = document.querySelector(selector);

  if (!inspector) {
    return null;
  }

  if (!inspector.dataset.defaultMarkup) {
    inspector.dataset.defaultMarkup = getDefaultInspectorMarkup();
  }

  return inspector;
}

function getChipClass(chip) {
  const lower = chip.toLowerCase();

  if (lower.includes("rail") || lower.includes("corridor") || lower.includes("spine")) {
    return "blue";
  }

  if (lower.includes("port") || lower.includes("gateway") || lower.includes("access")) {
    return "teal";
  }

  return "";
}

function renderFreightInspector(inspector, title, storyData) {
  if (!inspector) {
    return;
  }

  inspector.innerHTML = `
    <div class="route-map-inspector__eyebrow">${storyData.eyebrow}</div>
    <h4>${title}</h4>
    <p class="route-map-inspector__role">${storyData.role}</p>
    <p class="route-map-inspector__story">${storyData.story}</p>
    <div class="route-map-inspector__meta">
      ${storyData.chips
        .map((chip) => `<span class="${getChipClass(chip)}">${chip}</span>`)
        .join("")}
    </div>
  `;

  inspector.classList.add("is-active");
}

function resetFreightInspector(inspector) {
  if (!inspector) {
    return;
  }

  inspector.innerHTML = inspector.dataset.defaultMarkup || getDefaultInspectorMarkup();
  inspector.classList.remove("is-active");
}

function attachFreightMapInfoCards(view, options = {}) {
  const inspectorSelector = options.inspectorSelector || "#route-map-inspector";
  const containerSelector = options.containerSelector || "#route-map";
  const inspector = getMapInspector(inspectorSelector);

  resetFreightInspector(inspector);

  view.addEventListener("mousemove", (event, item) => {
    const datum = item && item.datum;
    const placeName = datum && datum.place;
    const corridorName = datum && datum.corridor;

    if (placeName && freightCityStories[placeName]) {
      renderFreightInspector(inspector, placeName, freightCityStories[placeName]);
      return;
    }

    if (corridorName && freightCorridorStories[corridorName]) {
      renderFreightInspector(inspector, corridorName, freightCorridorStories[corridorName]);
      return;
    }
  });

  const routeMapContainer = document.querySelector(containerSelector);

  if (routeMapContainer) {
    routeMapContainer.addEventListener("mouseleave", () => {
      resetFreightInspector(inspector);
    });
  }
}


async function loadChart(selector, specPath) {
  try {
    const response = await fetch(specPath);

    if (!response.ok) {
      throw new Error(`Could not load ${specPath}. Status: ${response.status}`);
    }

    const spec = await response.json();

    let finalSpec = deepMerge(spec, sharedTheme);

    if (sizeOverrides[selector]) {
      finalSpec = { ...finalSpec, ...sizeOverrides[selector] };
    }

    if (selector === "#route-map") {
      routeMapSpecCache = JSON.parse(JSON.stringify(finalSpec));
    }

    const embedOptions = {
      actions: false,
      renderer: "svg"
    };

    if (selector === "#route-map") {
      embedOptions.tooltip = false;
    }

    const result = await vegaEmbed(selector, finalSpec, embedOptions);

    if (selector === "#route-map") {
      attachFreightMapInfoCards(result.view, { inspectorSelector: "#route-map-inspector", containerSelector: "#route-map" });
    }

    console.log(`${specPath} loaded`);
  } catch (error) {
    console.error(`${specPath} error:`, error);

    const container = document.querySelector(selector);

    if (container) {
      container.innerHTML = `
        <div style="
          padding: 22px;
          border-radius: 18px;
          background: rgba(255, 122, 26, 0.08);
          border: 1px solid rgba(255, 122, 26, 0.25);
          color: #4a2608;
          font: 14px/1.5 system-ui, sans-serif;
        ">
          <strong>Chart loading issue:</strong><br>
          ${specPath}<br>
          <small>${error.message || "Check the browser console for details."}</small>
        </div>
      `;
    }
  }
}

const charts = [
  ["#mode-share", "charts/mode_share.json"],
  ["#mode-donut", "charts/mode_donut.json"],
  ["#freight-timeseries", "charts/freight_timeseries.json"],
  ["#route-map", "charts/route_map.json"],
  ["#route-importance", "charts/route_importance.json"],
  ["#state-roles", "charts/state_roles.json"],
  ["#port-map", "charts/port_map.json"],
  ["#ports-ranking", "charts/ports_ranking.json"],
  ["#congestion-chart", "charts/congestion_chart.json"],
  ["#rail-performance-chart", "charts/rail_performance_chart.json"],
  ["#future-projection", "charts/future_projection.json"],
  ["#future-pressure", "charts/future_pressure.json"]
];



function createRouteMapModal() {
  let modal = document.querySelector("#route-map-modal");

  if (modal) {
    return modal;
  }

  modal = document.createElement("section");
  modal.id = "route-map-modal";
  modal.className = "route-map-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.setAttribute("aria-label", "Expanded freight corridor map");

  modal.innerHTML = `
    <div class="route-map-modal__panel" role="dialog" aria-modal="true" aria-labelledby="route-map-modal-title">
      <header class="route-map-modal__header">
        <div>
          <h3 id="route-map-modal-title">Expanded national freight corridor map</h3>
          <p>Hover a corridor or freight node to inspect its role. Press Esc or the × button to close.</p>
        </div>
        <button class="route-map-modal__close" type="button" aria-label="Close expanded map">×</button>
      </header>
      <div class="route-map-modal__body">
        <div class="route-map-modal__workspace">
          <div id="route-map-expanded"></div>
          <aside id="route-map-expanded-inspector" class="route-map-inspector route-map-inspector--modal" aria-live="polite">
            <div class="route-map-inspector__eyebrow">Network inspector</div>
            <h4>Hover a route or node</h4>
            <p class="route-map-inspector__role">Freight role will appear here</p>
            <p class="route-map-inspector__story">Move across the expanded map to inspect corridors in more detail.</p>
            <div class="route-map-inspector__meta">
              <span>Road</span><span>Rail</span><span>Ports</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector(".route-map-modal__close").addEventListener("click", closeRouteMapModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeRouteMapModal();
    }
  });

  return modal;
}

function getExpandedRouteMapSpec() {
  if (!routeMapSpecCache) {
    return null;
  }

  const spec = JSON.parse(JSON.stringify(routeMapSpecCache));
  const expandedContainer = document.querySelector("#route-map-expanded");
  const rawWidth = expandedContainer ? expandedContainer.clientWidth - 18 : window.innerWidth * 0.82;
  const rawHeight = expandedContainer ? expandedContainer.clientHeight - 18 : window.innerHeight * 0.68;
  const availableWidth = Math.max(900, Math.round(rawWidth));
  const availableHeight = Math.max(520, Math.round(rawHeight));
  const fitRatio = Math.min(availableWidth / 940, availableHeight / 660);
  const projectionScale = Math.max(660, Math.min(880, Math.round(790 * fitRatio)));

  spec.width = availableWidth;
  spec.height = availableHeight;
  spec.projection = {
    ...(spec.projection || {}),
    scale: projectionScale,
    center: [134.5, -28.6]
  };

  return spec;
}

async function renderExpandedRouteMap() {
  const expandedContainer = document.querySelector("#route-map-expanded");
  const expandedSpec = getExpandedRouteMapSpec();

  if (!expandedContainer || !expandedSpec) {
    return;
  }

  expandedContainer.innerHTML = "";

  routeMapExpandedResult = await vegaEmbed("#route-map-expanded", expandedSpec, {
    actions: false,
    renderer: "svg",
    tooltip: false
  });

  attachFreightMapInfoCards(routeMapExpandedResult.view, { inspectorSelector: "#route-map-expanded-inspector", containerSelector: "#route-map-expanded" });
}

async function openRouteMapModal() {
  const modal = createRouteMapModal();
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("map-modal-open");

  await new Promise((resolve) => requestAnimationFrame(resolve));
  renderExpandedRouteMap();
}

function closeRouteMapModal() {
  const modal = document.querySelector("#route-map-modal");
  const infoCard = document.querySelector(".freight-info-card");

  if (modal) {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  if (infoCard) {
    hideFreightInfoCard(infoCard);
  }

  document.body.classList.remove("map-modal-open");
}

function setupRouteMapFullscreen() {
  const button = document.querySelector("#expand-route-map");

  if (!button) {
    return;
  }

  button.addEventListener("click", openRouteMapModal);

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeRouteMapModal();
    }
  });

  window.addEventListener("resize", () => {
    const modal = document.querySelector("#route-map-modal");

    if (modal && modal.classList.contains("is-open")) {
      renderExpandedRouteMap();
    }
  });
}

charts.forEach(([selector, spec]) => loadChart(selector, spec));
setupRouteMapFullscreen();

const progressBar = document.querySelector("#scroll-progress");

function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

  if (progressBar) {
    progressBar.style.width = `${progress}%`;
  }
}

window.addEventListener("scroll", updateScrollProgress);
updateScrollProgress();

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.14 }
);

revealElements.forEach((element) => revealObserver.observe(element));

const navLinks = document.querySelectorAll(".mini-nav a");

const navSections = [...navLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");

        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });
  },
  {
    rootMargin: "-35% 0px -55% 0px",
    threshold: 0
  }
);

navSections.forEach((section) => navObserver.observe(section));

const chartCards = document.querySelectorAll(".chart-card");

const cardObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-active", entry.isIntersecting);
    });
  },
  {
    rootMargin: "-28% 0px -42% 0px",
    threshold: 0.2
  }
);

chartCards.forEach((card) => cardObserver.observe(card));