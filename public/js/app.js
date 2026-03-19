// ── API 호출 헬퍼 ──
async function api(path, params = {}) {
  const url = new URL(`/api/${path}`, location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v != null) url.searchParams.set(k, v);
  });
  showLoading(true);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API 오류: ${res.status}`);
    return await res.json();
  } finally {
    showLoading(false);
  }
}

// ── 로딩 ──
function showLoading(show) {
  document.getElementById('loading').classList.toggle('hidden', !show);
}

// ── 날짜 포맷 ──
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ko-KR');
}

// ── 네비게이션 ──
const navBtns = document.querySelectorAll('.nav-btn');
navBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    navBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${btn.dataset.view}`).classList.add('active');
  });
});

// ── 프로젝트 ──
async function loadProjects() {
  const data = await api('projects');
  const container = document.getElementById('projects-list');

  if (!data.projects || data.projects.length === 0) {
    container.innerHTML = '<div class="empty">등록된 프로젝트가 없습니다.</div>';
    return;
  }

  container.innerHTML = data.projects.map(p => `
    <div class="card" onclick="selectProject(${p.id}, '${p.identifier}')">
      <h3>${escapeHtml(p.name)}</h3>
      <p>${escapeHtml(p.description || '설명 없음')}</p>
      <div class="card-meta">
        <span>ID: ${p.identifier}</span>
        <span>생성일: ${formatDate(p.created_on)}</span>
      </div>
    </div>
  `).join('');

  // 필터 드롭다운에도 프로젝트 추가
  populateProjectFilters(data.projects);
}

function populateProjectFilters(projects) {
  const selects = ['filter-project', 'filter-time-project'];
  selects.forEach(id => {
    const el = document.getElementById(id);
    const options = projects.map(p =>
      `<option value="${p.id}">${escapeHtml(p.name)}</option>`
    ).join('');
    el.innerHTML = '<option value="">전체 프로젝트</option>' + options;
  });
}

function selectProject(id, identifier) {
  document.getElementById('filter-project').value = id;
  document.querySelector('[data-view="issues"]').click();
  loadIssues();
}

// ── 이슈 ──
let issueOffset = 0;
const issueLimit = 25;

async function loadIssues() {
  const projectId = document.getElementById('filter-project').value;
  const statusId = document.getElementById('filter-status').value;

  const data = await api('issues', {
    project_id: projectId,
    status_id: statusId,
    limit: issueLimit,
    offset: issueOffset,
    sort: 'updated_on:desc'
  });

  const tbody = document.getElementById('issues-tbody');

  if (!data.issues || data.issues.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">이슈가 없습니다.</td></tr>';
    document.getElementById('issues-pagination').innerHTML = '';
    return;
  }

  tbody.innerHTML = data.issues.map(i => `
    <tr>
      <td><a href="${getRedmineIssueUrl(i.id)}" target="_blank">#${i.id}</a></td>
      <td>${escapeHtml(i.project?.name || '-')}</td>
      <td>${escapeHtml(i.subject)}</td>
      <td><span class="badge ${i.status?.is_closed ? 'badge-closed' : 'badge-open'}">${escapeHtml(i.status?.name || '-')}</span></td>
      <td><span class="badge badge-${getPriorityClass(i.priority?.name)}">${escapeHtml(i.priority?.name || '-')}</span></td>
      <td>${escapeHtml(i.assigned_to?.name || '-')}</td>
      <td>${formatDate(i.updated_on)}</td>
    </tr>
  `).join('');

  renderPagination(data.total_count, data.offset, data.limit, 'issues-pagination', (offset) => {
    issueOffset = offset;
    loadIssues();
  });
}

function getRedmineIssueUrl(id) {
  return `https://issue.oz4cs.com/issues/${id}`;
}

function getPriorityClass(name) {
  if (!name) return 'normal';
  const n = name.toLowerCase();
  if (n.includes('urgent') || n.includes('긴급')) return 'urgent';
  if (n.includes('high') || n.includes('높음')) return 'high';
  if (n.includes('low') || n.includes('낮음')) return 'low';
  return 'normal';
}

// 필터 이벤트
document.getElementById('filter-project').addEventListener('change', () => { issueOffset = 0; loadIssues(); });
document.getElementById('filter-status').addEventListener('change', () => { issueOffset = 0; loadIssues(); });

// ── 시간 기록 ──
async function loadTimeEntries() {
  const projectId = document.getElementById('filter-time-project').value;
  const from = document.getElementById('filter-from').value;
  const to = document.getElementById('filter-to').value;

  const data = await api('time-entries', {
    project_id: projectId,
    from,
    to,
    limit: 100
  });

  const tbody = document.getElementById('time-tbody');

  if (!data.time_entries || data.time_entries.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty">시간 기록이 없습니다.</td></tr>';
    document.getElementById('time-total').innerHTML = '';
    return;
  }

  tbody.innerHTML = data.time_entries.map(t => `
    <tr>
      <td>${formatDate(t.spent_on)}</td>
      <td>${escapeHtml(t.project?.name || '-')}</td>
      <td>${t.issue?.id ? `<a href="${getRedmineIssueUrl(t.issue.id)}" target="_blank">#${t.issue.id}</a>` : '-'}</td>
      <td>${escapeHtml(t.user?.name || '-')}</td>
      <td>${escapeHtml(t.activity?.name || '-')}</td>
      <td>${t.hours}h</td>
      <td>${escapeHtml(t.comments || '-')}</td>
    </tr>
  `).join('');

  const totalHours = data.time_entries.reduce((sum, t) => sum + t.hours, 0);
  document.getElementById('time-total').innerHTML = `총 시간: <strong>${totalHours.toFixed(2)}h</strong>`;
}

document.getElementById('btn-filter-time').addEventListener('click', loadTimeEntries);

// ── 페이지네이션 ──
function renderPagination(total, offset, limit, containerId, callback) {
  const container = document.getElementById(containerId);
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `<button ${currentPage === 1 ? 'disabled' : ''} onclick="void(0)">◀ 이전</button>`;
  const startPage = Math.max(1, currentPage - 2);
  const endPage = Math.min(totalPages, currentPage + 2);

  for (let i = startPage; i <= endPage; i++) {
    html += `<button class="${i === currentPage ? 'active' : ''}">${i}</button>`;
  }

  html += `<button ${currentPage === totalPages ? 'disabled' : ''}>다음 ▶</button>`;
  container.innerHTML = html;

  container.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.textContent.trim();
      let page;
      if (text.includes('이전')) page = currentPage - 1;
      else if (text.includes('다음')) page = currentPage + 1;
      else page = parseInt(text);
      if (page >= 1 && page <= totalPages) {
        callback((page - 1) * limit);
      }
    });
  });
}

// ── 유틸 ──
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ── 초기 로드 ──
loadProjects();
