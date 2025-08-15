let currentPage = 1;

async function fetchLocations() {
  const r = await fetch('/api/locations');
  const list = await r.json();
  const sel = document.getElementById('locationSelect');
  list.forEach(loc => {
    const opt = document.createElement('option');
    opt.value = loc;
    opt.textContent = loc;
    sel.appendChild(opt);
  });
}

function fmtDate(dt) {
  const d = new Date(dt);
  return d.toLocaleString();
}

function fmtHours(h) {
  // Show "Xh Ym"
  const totalMin = Math.round(h * 60);
  const hh = Math.floor(totalMin / 60);
  const mm = totalMin % 60;
  return `${hh}h ${mm}m`;
}

async function fetchFlights() {
  const search = document.getElementById('searchInput').value.trim();
  const location = document.getElementById('locationSelect').value;
  const limit = document.getElementById('limitSelect').value;
  const params = new URLSearchParams({ page: currentPage, limit, search, location });
  const r = await fetch(`/api/flights?${params.toString()}`);
  const data = await r.json();
  renderTable(data);
}

function renderTable(res) {
  const tbody = document.getElementById('tbody');
  tbody.innerHTML = '';
  res.data.forEach(row => {
    const tr = document.createElement('tr');
    tr.className = 'border-b hover:bg-gray-50';
    tr.innerHTML = `
      <td class="py-3 px-4">${fmtDate(row.start_time)}</td>
      <td class="py-3 px-4">${fmtHours(row.duration_hours)}</td>
      <td class="py-3 px-4">${row.pilot_name}</td>
      <td class="py-3 px-4">${row.location}</td>
    `;
    tbody.appendChild(tr);
  });
  const from = (res.page - 1) * res.limit + 1;
  const to = Math.min(res.page * res.limit, res.total);
  document.getElementById('from').textContent = res.total ? from : 0;
  document.getElementById('to').textContent = res.total ? to : 0;
  document.getElementById('total').textContent = res.total;

  // Disable buttons
  document.getElementById('prevBtn').disabled = res.page <= 1;
  document.getElementById('nextBtn').disabled = res.page * res.limit >= res.total;
}

document.getElementById('applyBtn').addEventListener('click', () => {
  currentPage = 1;
  fetchFlights();
});
document.getElementById('prevBtn').addEventListener('click', () => {
  if (currentPage > 1) { currentPage--; fetchFlights(); }
});
document.getElementById('nextBtn').addEventListener('click', () => {
  currentPage++; fetchFlights();
});

// initial load
fetchLocations().then(fetchFlights);
