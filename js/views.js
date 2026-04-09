
const Views = {

  /* ADMIN — Layout */
  adminLayout(content) {
    const me  = Auth.me();
    const nav = [
      { v:'overview', i:'📊', l:'Dashboard' },
      { v:'users',    i:'👥', l:'User Management' },
      { v:'profile',  i:'👤', l:'My Profile' },
    ];
    return `
    <div class="layout">
      <div class="sb-overlay" id="sb-overlay" onclick="closeSidebar()"></div>
      <aside class="sidebar" id="sidebar">
        <button class="sb-close-btn" onclick="closeSidebar()">✕</button>
        <div class="sb-brand">
          <div class="sb-icon adm">👑</div>
          <div class="sb-txt"><h2>EduTrack</h2><span>Admin Panel</span></div>
        </div>
        <nav class="sb-nav">
          <div class="nav-sec">Menu</div>
          ${nav.map(n => `
            <div class="nav-item ${App.view === n.v ? 'act-adm' : ''}" data-view="${n.v}">
              <span class="nav-icon">${n.i}</span>${n.l}
            </div>`).join('')}
        </nav>
        <div class="sb-foot">
          <div class="u-card" onclick="window.location.href='logout.html'">
            <div class="avatar av-adm" style="overflow:hidden;flex-shrink:0">
              ${U.getPhoto(me.id)
                ? `<img src="${U.getPhoto(me.id)}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" alt="">`
                : U.ini(me.name)}
            </div>
            <div class="u-info">
              <div class="un">${me.name}</div>
              <div class="ur">Administrator</div>
            </div>
            <span class="lb" title="Sign Out">↩</span>
          </div>
        </div>
      </aside>
      <main class="main">${content}</main>
    </div>`;
  },

  adminContent() {
    if (App.view === 'users')   return this.adminUsers();
    if (App.view === 'profile') return this.profileView();
    return this.adminOverview();
  },

  /* Admin — Overview */
  adminOverview() {
    const us  = DB.getUsers();
    const adm = us.filter(u => u.role === 'admin');
    const tch = us.filter(u => u.role === 'teacher');
    const stu = us.filter(u => u.role === 'student');
    const act = us.filter(u => u.active);
    const recent = [...us].sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0,5);

    return `
    <div class="topbar">
      <div>
        <div class="pg-title">Dashboard Overview</div>
        <div class="pg-sub">Welcome back, ${Auth.me().name.split(' ')[0]}!</div>
      </div>
      <div class="tb-act">
        <button class="btn btn-primary btn-sm" onclick="App.navigate('users')">Manage Users</button>
      </div>
    </div>
    <div class="content fade-in">
      <div class="stats-grid">
        ${[
          ['👥','#eef2ff', us.length,  'Total Users',     'All registered accounts', "App.navigate('users')"],
          ['👩‍🏫','#ecfdf5', tch.length, 'Teachers',        'Active educators',        "App.navigate('users',{uFilter:'teacher'})"],
          ['👨‍🎓','#f5f3ff', stu.length, 'Students',        'Enrolled learners',       "App.navigate('users',{uFilter:'student'})"],
          ['✅','#fef3c7', act.length,  'Active Accounts', 'Currently active',        "App.navigate('users')"],
        ].map(([i,bg,v,l,s,nav]) => `
          <div class="stat-card stat-card-link" onclick="${nav}" title="View ${l}">
            <div class="stat-ico" style="background:${bg}">${i}</div>
            <div>
              <div class="sv">${v}</div>
              <div class="sl">${l}</div>
              <div class="sc up">${s}</div>
            </div>
          </div>`).join('')}
      </div>

      <div class="g2">
        <!-- User Distribution -->
        <div class="card">
          <div class="card-head">
            <div>
              <div class="card-title">User Distribution</div>
              <div class="card-sub">Breakdown by role</div>
            </div>
          </div>
          <div class="card-body">
            ${[['Admins',adm.length,'pf-inf'],['Teachers',tch.length,'pf-ok'],['Students',stu.length,'pf-pur']].map(([l,n,c]) => `
            <div style="margin-bottom:18px">
              <div class="prog-txt"><span>${l}</span><span>${n} (${Math.round(n/us.length*100)}%)</span></div>
              <div class="prog-bar"><div class="prog-fill ${c}" style="width:${n/us.length*100}%"></div></div>
            </div>`).join('')}
          </div>
        </div>

        <!-- Recent Users -->
        <div class="card">
          <div class="card-head">
            <div>
              <div class="card-title">Recent Users</div>
              <div class="card-sub">Latest registrations</div>
            </div>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('users')">View all →</button>
          </div>
          <div class="card-body" style="padding:0">
            <table><tbody>
              ${recent.map(u => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="avatar av-sm ${U.avCls(u.role)}">${U.ini(u.name)}</div>
                    <div>
                      <div style="font-weight:600;font-size:13px">${u.name}</div>
                      <div style="font-size:12px;color:var(--g500)">${u.email}</div>
                    </div>
                  </div>
                </td>
                <td><span class="badge ${U.bCls(u.role)}">${u.role}</span></td>
                <td style="color:var(--g500);font-size:12px">${U.fmt(u.createdAt)}</td>
              </tr>`).join('')}
            </tbody></table>
          </div>
        </div>
      </div>
    </div>`;
  },

  /* Admin — User Management */
  adminUsers() {
    const us  = DB.getUsers();
    const f   = App.uFilter || 'all';
    const fil = f === 'all' ? us : us.filter(u => u.role === f);
    const me  = Auth.me();

    const tabs = [
      ['all','All',us.length],
      ['admin','Admins',us.filter(u=>u.role==='admin').length],
      ['teacher','Teachers',us.filter(u=>u.role==='teacher').length],
      ['student','Students',us.filter(u=>u.role==='student').length],
    ];

    const emptyState = `
      <div class="empty">
        <div class="empty-ico">👥</div>
        <div class="empty-t">No users found</div>
      </div>`;

    /* ---- Desktop table rows ---- */
    const tableRows = fil.map(u => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:12px">
            <div class="avatar ${U.avCls(u.role)}">${U.ini(u.name)}</div>
            <div>
              <div style="font-weight:600">${u.name}</div>
              <div style="font-size:12px;color:var(--g500)">${u.email}</div>
            </div>
          </div>
        </td>
        <td><span class="badge ${U.bCls(u.role)}">${u.role}</span></td>
        <td style="font-size:13px;color:var(--g600)">${u.idNumber || '<span style="color:var(--g300)">—</span>'}</td>
        <td><span class="badge ${u.active ? 'b-ok' : 'b-err'}">${u.active ? '● Active' : '○ Inactive'}</span></td>
        <td style="color:var(--g500);font-size:13px">${U.fmt(u.createdAt)}</td>
        <td>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="showUserInfo('${u.id}')" title="View info">👁</button>
        </td>
        <td>
          <div style="display:flex;gap:6px">
            <button class="btn btn-ghost btn-sm btn-icon" onclick="toggleActive('${u.id}')"
              title="${u.active ? 'Deactivate' : 'Activate'}">${u.active ? '🔒' : '🔓'}</button>
            ${u.id !== me.id
              ? `<button class="btn btn-danger btn-sm btn-icon" onclick="delUser('${u.id}')" title="Delete">🗑</button>`
              : '<span style="font-size:12px;color:var(--g400)">You</span>'}
          </div>
        </td>
      </tr>`).join('');

    /* ---- Mobile user cards ---- */
    const mobileCards = fil.map(u => `
      <div class="u-mgmt-card">
        <div class="u-mgmt-left">
          <div class="avatar ${U.avCls(u.role)}" style="width:42px;height:42px;font-size:15px;flex-shrink:0">${U.ini(u.name)}</div>
          <div class="u-mgmt-info">
            <div class="u-mgmt-name">${u.name}</div>
            <div class="u-mgmt-email">${u.email}</div>
            <div class="u-mgmt-meta">
              <span class="badge ${U.bCls(u.role)}">${u.role}</span>
              <span class="badge ${u.active ? 'b-ok' : 'b-err'}">${u.active ? '● Active' : '○ Inactive'}</span>
            </div>
            ${u.idNumber ? `<div class="u-mgmt-id">ID: ${u.idNumber}</div>` : ''}
          </div>
        </div>
        <div class="u-mgmt-actions">
          <button class="btn btn-ghost btn-sm btn-icon" onclick="showUserInfo('${u.id}')" title="View info">👁</button>
          <button class="btn btn-ghost btn-sm btn-icon" onclick="toggleActive('${u.id}')"
            title="${u.active ? 'Deactivate' : 'Activate'}">${u.active ? '🔒' : '🔓'}</button>
          ${u.id !== me.id
            ? `<button class="btn btn-danger btn-sm btn-icon" onclick="delUser('${u.id}')" title="Delete">🗑</button>`
            : '<span style="font-size:12px;color:var(--g400)">You</span>'}
        </div>
      </div>`).join('');

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">User Management</div>
        <div class="pg-sub">Manage all system accounts</div>
      </div>
      <div class="tb-act">
        <button class="btn btn-primary btn-sm" onclick="showAddUser()">+ Add User</button>
      </div>
    </div>
    <div class="content fade-in">
      <div class="card">
        <div class="card-head">
          <div class="ftabs">
            ${tabs.map(([v,l,n]) => `
              <button class="ftab ${f===v?'on':''}" onclick="App.navigate('users',{uFilter:'${v}'})">${l} (${n})</button>
            `).join('')}
          </div>
        </div>

        <!-- Desktop: table view -->
        <div class="tbl-wrap desktop-tbl">
          <table>
            <thead>
              <tr>
                <th>User</th><th>Role</th><th>ID Number</th><th>Status</th>
                <th>Joined</th><th>Info</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>${tableRows}</tbody>
          </table>
          ${fil.length === 0 ? emptyState : ''}
        </div>

        <!-- Mobile: card view -->
        <div class="mobile-cards">
          ${fil.length === 0 ? emptyState : mobileCards}
        </div>

      </div>
    </div>`;
  },

  /* TEACHER — Layout */
  teacherLayout(content) {
    const me  = Auth.me();
    const nav = [
      { v:'overview',  i:'📊', l:'Dashboard' },
      { v:'quizzes',   i:'📝', l:'My Quizzes' },
      { v:'results',   i:'📈', l:'Student Results' },
      { v:'subjects',  i:'📚', l:'My Subjects' },
      { v:'profile',   i:'👤', l:'My Profile' },
    ];
    return `
    <div class="layout">
      <div class="sb-overlay" id="sb-overlay" onclick="closeSidebar()"></div>
      <aside class="sidebar" id="sidebar">
        <button class="sb-close-btn" onclick="closeSidebar()">✕</button>
        <div class="sb-brand">
          <div class="sb-icon tch">👩‍🏫</div>
          <div class="sb-txt"><h2>EduTrack</h2><span>Teacher Portal</span></div>
        </div>
        <nav class="sb-nav">
          <div class="nav-sec">Menu</div>
          ${nav.map(n => `
            <div class="nav-item ${App.view === n.v ? 'act-tch' : ''}" data-view="${n.v}">
              <span class="nav-icon">${n.i}</span>${n.l}
            </div>`).join('')}
        </nav>
        <div class="sb-foot">
          <div class="u-card" onclick="window.location.href='logout.html'">
            <div class="avatar av-tch" style="overflow:hidden;flex-shrink:0">
              ${U.getPhoto(me.id)
                ? `<img src="${U.getPhoto(me.id)}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" alt="">`
                : U.ini(me.name)}
            </div>
            <div class="u-info">
              <div class="un">${me.name}</div>
              <div class="ur">Teacher</div>
            </div>
            <span class="lb" title="Sign Out">↩</span>
          </div>
        </div>
      </aside>
      <main class="main">${content}</main>
    </div>`;
  },

  teacherContent() {
    if (App.view === 'quizzes')  return this.tQuizzes();
    if (App.view === 'results')  return this.tResults();
    if (App.view === 'subjects') return this.tSubjects();
    if (App.view === 'profile')  return this.profileView();
    return this.tOverview();
  },

  /* Teacher — Overview */
  tOverview() {
    const me       = Auth.me();
    const subs     = DB.getSubjects().filter(s => s.tid === me.id);
    const qs       = DB.getQuizzes().filter(q => q.tid === me.id);
    const rs       = DB.getSubs();
    const enrolled = [...new Set(subs.flatMap(s => s.enrolled))].length;

    return `
    <div class="topbar">
      <div>
        <div class="pg-title">Teacher Dashboard</div>
        <div class="pg-sub">Hello, ${me.name.split(' ')[0]}! Here's your overview.</div>
      </div>
      <div class="tb-act">
        <button class="btn btn-outline btn-sm" onclick="showCreateSubjectModal()">+ New Subject</button>
        <button class="btn btn-success btn-sm" onclick="showCreateQuiz()">+ Create Quiz</button>
      </div>
    </div>
    <div class="content fade-in">
      <div class="stats-grid">
        ${[
          ['📚','#ecfdf5', subs.length,                   'My Subjects',   "App.navigate('subjects')"],
          ['👨‍🎓','#f0fdf4', enrolled,                      'Total Students',"App.navigate('subjects')"],
          ['📝','#fef9c3', qs.length,                     'Total Quizzes', "App.navigate('quizzes')"],
          ['✅','#dcfce7', qs.filter(q=>q.active).length, 'Active Quizzes',"App.navigate('quizzes',{qFilter:'active'})"],
        ].map(([i,bg,v,l,nav]) => `
          <div class="stat-card stat-card-link" onclick="${nav}" title="View ${l}">
            <div class="stat-ico" style="background:${bg}">${i}</div>
            <div><div class="sv">${v}</div><div class="sl">${l}</div></div>
          </div>`).join('')}
      </div>

      <div class="g2">
        <!-- My Subjects preview -->
        <div class="card">
          <div class="card-head">
            <div class="card-title">My Subjects</div>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('subjects')">View all →</button>
          </div>
          <div class="card-body">
            ${subs.length === 0
              ? '<div class="empty" style="padding:30px"><div class="empty-ico">📚</div><div class="empty-t">No subjects assigned</div></div>'
              : subs.map(s => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--g100)">
                  <div>
                    <div style="font-weight:600;font-size:14px">${s.name}</div>
                    <div style="font-size:12px;color:var(--g500)">${s.enrolled.length} students enrolled</div>
                  </div>
                  <span class="badge b-tch">${qs.filter(q=>q.sid===s.id).length} quizzes</span>
                </div>`).join('')}
          </div>
        </div>

        <!-- Recent Quizzes preview -->
        <div class="card">
          <div class="card-head">
            <div class="card-title">Recent Quizzes</div>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('quizzes')">View all →</button>
          </div>
          <div class="card-body">
            ${qs.length === 0
              ? '<div class="empty" style="padding:30px"><div class="empty-ico">📝</div><div class="empty-t">No quizzes yet</div></div>'
              : qs.slice(0,5).map(q => {
                  const sub = DB.getSubjects().find(s => s.id === q.sid);
                  const cnt = rs.filter(r => r.qid === q.id).length;
                  return `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--g100)">
                    <div>
                      <div style="font-weight:600;font-size:14px">${q.title}</div>
                      <div style="font-size:12px;color:var(--g500)">${sub?.name || ''} · ${q.qs.length} questions</div>
                    </div>
                    <div style="text-align:right">
                      <span class="badge ${q.active ? 'b-ok' : 'b-gray'}">${q.active ? 'Active' : 'Inactive'}</span>
                      <div style="font-size:11px;color:var(--g400);margin-top:3px">${cnt} submissions</div>
                    </div>
                  </div>`;
                }).join('')}
          </div>
        </div>
      </div>
    </div>`;
  },

  /* Teacher — My Quizzes */
  tQuizzes() {
    const me   = Auth.me();
    const qs   = DB.getQuizzes().filter(q => q.tid === me.id);
    const subs = DB.getSubjects().filter(s => s.tid === me.id);
    const rs   = DB.getSubs();
    const f    = App.qFilter || 'all';
    const fil  = f === 'all' ? qs : qs.filter(q => f === 'active' ? q.active : !q.active);

    const tabs = [
      ['all','All',qs.length],
      ['active','Active',qs.filter(q=>q.active).length],
      ['inactive','Inactive',qs.filter(q=>!q.active).length],
    ];

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">My Quizzes</div>
        <div class="pg-sub">Create and manage your questionnaires</div>
      </div>
      <div class="tb-act">
        <button class="btn btn-success btn-sm" onclick="showCreateQuiz()">+ Create Quiz</button>
      </div>
    </div>
    <div class="content fade-in">
      <div style="margin-bottom:20px">
        <div class="ftabs">
          ${tabs.map(([v,l,n]) => `
            <button class="ftab ${f===v?'on':''}" onclick="App.navigate('quizzes',{qFilter:'${v}'})">${l} (${n})</button>
          `).join('')}
        </div>
      </div>

      ${fil.length === 0
        ? `<div class="empty">
             <div class="empty-ico">📝</div>
             <div class="empty-t">No quizzes found</div>
             <div class="empty-d">Create your first quiz to get started</div>
             <br>
             <button class="btn btn-success" onclick="showCreateQuiz()">+ Create Quiz</button>
           </div>`
        : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:20px">
             ${fil.map(q => {
               const sub = subs.find(s => s.id === q.sid);
               const qrs = rs.filter(r => r.qid === q.id);
               const enr = sub ? sub.enrolled.length : 0;
               const pct = enr > 0 ? Math.round(qrs.length / enr * 100) : 0;
               const avg = qrs.length > 0 ? Math.round(qrs.reduce((a,r) => a + r.pct, 0) / qrs.length) : 0;

               return `
               <div class="card" style="display:flex;flex-direction:column">
                 <div class="card-body" style="flex:1">
                   <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
                     <div style="flex:1;min-width:0;padding-right:12px">
                       <div style="font-size:16px;font-weight:700;color:var(--g900);margin-bottom:3px">${q.title}</div>
                       <div style="font-size:12px;color:var(--g500)">${sub?.name || 'No subject'}</div>
                     </div>
                     <!-- Active / Inactive toggle -->
                     <label class="toggle" title="${q.active ? 'Deactivate' : 'Activate'}">
                       <input type="checkbox" ${q.active ? 'checked' : ''} onchange="toggleQuiz('${q.id}')">
                       <span class="tslider"></span>
                     </label>
                   </div>
                   ${q.desc ? `<div style="font-size:13px;color:var(--g500);margin-bottom:12px">${q.desc}</div>` : ''}
                   <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:14px">
                     <span style="font-size:12px;color:var(--g500)">❓ ${q.qs.length} questions</span>
                     <span style="font-size:12px;color:var(--g500)">🎯 Pass: ${q.pass}%</span>
                     <span style="font-size:12px;color:var(--g500)">📅 ${U.fmt(q.created)}</span>
                   </div>
                   <div class="prog-txt">
                     <span style="font-size:12px">Submissions</span>
                     <span style="font-size:12px">${qrs.length}/${enr} students</span>
                   </div>
                   <div class="prog-bar">
                     <div class="prog-fill ${U.pfcls(pct)}" style="width:${pct}%"></div>
                   </div>
                   ${qrs.length > 0 ? `<div style="margin-top:6px;font-size:12px;color:var(--g500)">Avg Score: <strong style="color:var(--g800)">${avg}%</strong></div>` : ''}
                 </div>
                 <div style="padding:12px 20px;border-top:1px solid var(--g100);display:flex;gap:8px;justify-content:flex-end">
                   <button class="btn btn-ghost btn-sm" onclick="App.navigate('results',{selResQid:'${q.id}'})">📊 Results</button>
                   <button class="btn btn-outline btn-sm" onclick="showEditQuiz('${q.id}')">✏️ Edit</button>
                   <button class="btn btn-danger btn-sm"  onclick="delQuiz('${q.id}')">🗑 Delete</button>
                 </div>
               </div>`;
             }).join('')}
           </div>`}
    </div>`;
  },

  /* Teacher — Student Results */
  tResults() {
    const me    = Auth.me();
    const qs    = DB.getQuizzes().filter(q => q.tid === me.id);
    const subs  = DB.getSubjects();
    const us    = DB.getUsers();
    const rs    = DB.getSubs();

    const selId   = App.selResQid || (qs[0]?.id);
    const quiz    = qs.find(q => q.id === selId);
    const subj    = quiz ? subs.find(s => s.id === quiz.sid) : null;
    const enrolled  = subj ? subj.enrolled : [];
    const qrs       = quiz ? rs.filter(r => r.qid === quiz.id) : [];
    const submittedIds = qrs.map(r => r.sid);
    const notSub    = enrolled.filter(id => !submittedIds.includes(id));
    const avg       = qrs.length > 0 ? Math.round(qrs.reduce((a,r) => a + r.pct, 0) / qrs.length) : 0;
    const passC     = qrs.filter(r => r.passed).length;

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">Student Results</div>
        <div class="pg-sub">View student performance per quiz</div>
      </div>
    </div>
    <div class="content fade-in">
      ${qs.length === 0
        ? `<div class="empty">
             <div class="empty-ico">📊</div>
             <div class="empty-t">No quizzes yet</div>
             <div class="empty-d">Create a quiz first to see results</div>
           </div>`
        : `
        <!-- Quiz selector -->
        <div class="card" style="margin-bottom:20px">
          <div class="card-body" style="padding:16px 22px">
            <label class="f-label">Select Quiz</label>
            <select class="fc" style="max-width:420px"
              onchange="App.navigate('results',{selResQid:this.value})">
              ${qs.map(q => `
                <option value="${q.id}" ${q.id === selId ? 'selected' : ''}>
                  ${q.title} — ${subs.find(s=>s.id===q.sid)?.name || 'N/A'}
                </option>`).join('')}
            </select>
          </div>
        </div>

        ${quiz ? `
        <!-- Summary stats -->
        <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
          ${[
            ['👥','#f0fdf4', enrolled.length, 'Enrolled'],
            ['✅','#dbeafe', qrs.length,       'Answered'],
            ['⏳','#fee2e2', notSub.length,    'Not Answered'],
            ['📊','#fef9c3', avg + '%',         'Avg Score'],
          ].map(([i,bg,v,l]) => `
            <div class="stat-card">
              <div class="stat-ico" style="background:${bg}">${i}</div>
              <div><div class="sv">${v}</div><div class="sl">${l}</div></div>
            </div>`).join('')}
        </div>

        ${enrolled.length > 0 ? `
        <!-- Submission rate bar -->
        <div class="card" style="margin-bottom:16px">
          <div class="card-body">
            <div class="prog-txt">
              <span>Submission Rate</span>
              <span>${qrs.length}/${enrolled.length} (${Math.round(qrs.length/enrolled.length*100)}%)</span>
            </div>
            <div class="prog-bar" style="height:12px">
              <div class="prog-fill pf-ok" style="width:${qrs.length/enrolled.length*100}%"></div>
            </div>
            <div style="display:flex;gap:16px;margin-top:8px">
              <span style="font-size:12px;color:var(--success)">✅ Passed: ${passC}</span>
              <span style="font-size:12px;color:var(--danger)">❌ Failed: ${qrs.length - passC}</span>
              <span style="font-size:12px;color:var(--g500)">⏳ Pending: ${notSub.length}</span>
            </div>
          </div>
        </div>

        <!-- Per-student breakdown -->
        <div class="card">
          <div class="card-head">
            <div>
              <div class="card-title">Student Breakdown</div>
              <div class="card-sub">${quiz.title} — Passing score: ${quiz.pass}%</div>
            </div>
          </div>
          <div class="tbl-wrap">
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Score</th><th>Percentage</th>
                  <th>Status</th><th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                ${enrolled.map(sid => {
                  const st = us.find(u => u.id === sid);
                  if (!st) return '';
                  const r = qrs.find(r => r.sid === sid);
                  return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:10px">
                        <div class="avatar av-sm av-stu">${U.ini(st.name)}</div>
                        <div>
                          <div style="font-weight:600;font-size:13px">${st.name}</div>
                          <div style="font-size:12px;color:var(--g500)">${st.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>${r ? `<strong>${r.score}/${r.total}</strong>` : '<span style="color:var(--g400)">—</span>'}</td>
                    <td>
                      ${r
                        ? `<div style="display:flex;align-items:center;gap:8px">
                             <div style="flex:1;min-width:80px">
                               <div class="prog-bar">
                                 <div class="prog-fill ${U.pfcls(r.pct)}" style="width:${r.pct}%"></div>
                               </div>
                             </div>
                             <span style="font-weight:600;font-size:13px">${r.pct}%</span>
                           </div>`
                        : '<span style="color:var(--g400)">Not submitted</span>'}
                    </td>
                    <td>
                      ${r
                        ? `<span class="badge ${r.passed ? 'b-ok' : 'b-err'}">${r.passed ? '✓ Passed' : '✗ Failed'}</span>`
                        : '<span class="badge b-wrn">⏳ Pending</span>'}
                    </td>
                    <td style="color:var(--g500);font-size:13px">${r ? U.fmt(r.date) : '—'}</td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>`
        : '<div class="empty"><div class="empty-ico">👥</div><div class="empty-t">No students enrolled in this subject</div></div>'}
        ` : ''}
      `}
    </div>`;
  },

  /* Teacher — My Subjects */
  tSubjects() {
    const me   = Auth.me();
    const subs = DB.getSubjects().filter(s => s.tid === me.id);
    const qs   = DB.getQuizzes().filter(q => q.tid === me.id);
    const us   = DB.getUsers();

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">My Subjects</div>
        <div class="pg-sub">Subjects you're currently teaching — manage student enrollment below</div>
      </div>
      <div class="tb-act">
        <button class="btn btn-success btn-sm" onclick="showCreateSubjectModal()">+ Create Subject</button>
      </div>
    </div>
    <div class="content fade-in">
      ${subs.length === 0
        ? '<div class="empty"><div class="empty-ico">📚</div><div class="empty-t">No subjects assigned</div></div>'
        : `<div class="g2">
             ${subs.map(s => {
               const squs     = qs.filter(q => q.sid === s.id);
               const activeQ  = squs.filter(q => q.active).length;
               const students = s.enrolled.map(id => us.find(u => u.id === id)).filter(Boolean);
               return `
               <div class="card" style="display:flex;flex-direction:column">
                 <div class="card-head">
                   <div>
                     <div class="card-title">${s.name}</div>
                     <div class="card-sub">${s.desc}</div>
                   </div>
                   <span class="badge b-tch">${squs.length} quizzes</span>
                 </div>
                 <div class="card-body" style="flex:1">
                   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
                     <div style="text-align:center;padding:12px;background:var(--g50);border-radius:10px">
                       <div style="font-size:26px;font-weight:800;color:var(--g900)">${s.enrolled.length}</div>
                       <div style="font-size:12px;color:var(--g500)">Enrolled Students</div>
                     </div>
                     <div style="text-align:center;padding:12px;background:var(--teacher-light);border-radius:10px">
                       <div style="font-size:26px;font-weight:800;color:var(--teacher-color)">${activeQ}</div>
                       <div style="font-size:12px;color:var(--teacher-color)">Active Quizzes</div>
                     </div>
                   </div>
                   <div style="font-size:13px;font-weight:600;color:var(--g700);margin-bottom:8px">Enrolled Students</div>
                   <div style="display:flex;flex-wrap:wrap;gap:6px">
                     ${students.length === 0
                       ? '<span style="font-size:13px;color:var(--g400)">No students enrolled yet</span>'
                       : students.slice(0,6).map(u => `
                           <div style="display:flex;align-items:center;gap:5px;padding:3px 10px;background:var(--g100);border-radius:20px;font-size:12px">
                             <div class="avatar av-sm av-stu" style="width:20px;height:20px;font-size:9px;border-radius:5px">${U.ini(u.name)}</div>
                             ${u.name.split(' ')[0]}
                           </div>`).join('')}
                     ${students.length > 6
                       ? `<div style="padding:3px 10px;background:var(--g100);border-radius:20px;font-size:12px;color:var(--g500)">+${students.length - 6} more</div>`
                       : ''}
                   </div>
                 </div>
                 <!-- Subject action buttons -->
                 <div style="padding:12px 20px;border-top:1px solid var(--g100);display:flex;gap:8px">
                   <button class="btn btn-success btn-sm" style="flex:1" onclick="showEnrollModal('${s.id}')">
                     👥 Manage Enrollment
                   </button>
                   <button class="btn btn-danger btn-sm btn-icon" title="Delete Subject"
                     onclick="deleteSubject('${s.id}')">🗑</button>
                 </div>
               </div>`;
             }).join('')}
           </div>`}
    </div>`;
  },

  /* STUDENT — Layout */
  studentLayout(content) {
    const me  = Auth.me();
    const nav = [
      { v:'overview',   i:'🏠', l:'Dashboard' },
      { v:'quizzes',    i:'📝', l:'Available Quizzes' },
      { v:'my-results', i:'🏆', l:'My Results' },
      { v:'subjects',   i:'📚', l:'Subjects' },
      { v:'profile',    i:'👤', l:'My Profile' },
    ];
    return `
    <div class="layout">
      <div class="sb-overlay" id="sb-overlay" onclick="closeSidebar()"></div>
      <aside class="sidebar" id="sidebar">
        <button class="sb-close-btn" onclick="closeSidebar()">✕</button>
        <div class="sb-brand">
          <div class="sb-icon stu">👨‍🎓</div>
          <div class="sb-txt"><h2>EduTrack</h2><span>Student Portal</span></div>
        </div>
        <nav class="sb-nav">
          <div class="nav-sec">Menu</div>
          ${nav.map(n => `
            <div class="nav-item ${App.view === n.v ? 'act-stu' : ''}" data-view="${n.v}">
              <span class="nav-icon">${n.i}</span>${n.l}
            </div>`).join('')}
        </nav>
        <div class="sb-foot">
          <div class="u-card" onclick="window.location.href='logout.html'">
            <div class="avatar av-stu" style="overflow:hidden;flex-shrink:0">
              ${U.getPhoto(me.id)
                ? `<img src="${U.getPhoto(me.id)}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" alt="">`
                : U.ini(me.name)}
            </div>
            <div class="u-info">
              <div class="un">${me.name}</div>
              <div class="ur">Student</div>
            </div>
            <span class="lb" title="Sign Out">↩</span>
          </div>
        </div>
      </aside>
      <main class="main">${content}</main>
    </div>`;
  },

  studentContent() {
    if (App.view === 'quizzes')    return this.sQuizzes();
    if (App.view === 'take-quiz')  return this.sTakeQuiz();
    if (App.view === 'my-results') return this.sResults();
    if (App.view === 'subjects')   return this.sSubjects();
    if (App.view === 'profile')    return this.profileView();
    return this.sOverview();
  },

  /* Student — Overview */
  sOverview() {
    const me       = Auth.me();
    const subjList = DB.getSubjects().filter(s => s.enrolled.includes(me.id));
    const qs       = DB.getQuizzes();
    const rs       = DB.getSubs().filter(r => r.sid === me.id);
    const avail    = qs.filter(q => {
      const s = subjList.find(s => s.id === q.sid);
      return q.active && s && !rs.find(r => r.qid === q.id);
    });
    const avg    = rs.length > 0 ? Math.round(rs.reduce((a,r) => a + r.pct, 0) / rs.length) : 0;
    const recent = [...rs].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

    return `
    <div class="topbar">
      <div>
        <div class="pg-title">Student Dashboard</div>
        <div class="pg-sub">Welcome back, ${me.name.split(' ')[0]}! Keep learning! 🚀</div>
      </div>
    </div>
    <div class="content fade-in">
      <div class="stats-grid">
        <div class="stat-card stat-card-link" onclick="App.navigate('subjects')" title="Go to My Subjects">
          <div class="stat-ico" style="background:#f5f3ff">📚</div>
          <div><div class="sv">${subjList.length}</div><div class="sl">Enrolled Subjects</div></div>
        </div>
        <div class="stat-card stat-card-link" onclick="App.navigate('quizzes')" title="Go to Available Quizzes">
          <div class="stat-ico" style="background:#dbeafe">📝</div>
          <div>
            <div class="sv">${avail.length}</div>
            <div class="sl">Pending Quizzes</div>
            ${avail.length > 0 ? '<div class="sc dn">⚠ Needs attention</div>' : '<div class="sc up">All done! ✓</div>'}
          </div>
        </div>
        <div class="stat-card stat-card-link" onclick="App.navigate('my-results')" title="Go to My Results">
          <div class="stat-ico" style="background:#dcfce7">✅</div>
          <div><div class="sv">${rs.length}</div><div class="sl">Completed</div></div>
        </div>
        <div class="stat-card stat-card-link" onclick="App.navigate('my-results')" title="Go to My Results">
          <div class="stat-ico" style="background:#fef9c3">🏆</div>
          <div><div class="sv">${avg}%</div><div class="sl">Average Score</div></div>
        </div>
      </div>

      <div class="g2">
        <!-- Pending Quizzes -->
        ${avail.length > 0
          ? `<div class="card">
               <div class="card-head">
                 <div class="card-title">📢 Pending Quizzes</div>
                 <button class="btn btn-ghost btn-sm" onclick="App.navigate('quizzes')">View all →</button>
               </div>
               <div class="card-body">
                 ${avail.slice(0,3).map(q => {
                   const s = DB.getSubjects().find(s => s.id === q.sid);
                   return `
                   <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--g100)">
                     <div>
                       <div style="font-weight:600;font-size:14px">${q.title}</div>
                       <div style="font-size:12px;color:var(--g500)">${s?.name} · ${q.qs.length} questions</div>
                     </div>
                     <button class="btn btn-primary btn-sm"
                       onclick="App.navigate('take-quiz',{activeQid:'${q.id}',qAnswers:{}})">Start →</button>
                   </div>`;
                 }).join('')}
               </div>
             </div>`
          : `<div class="card">
               <div class="card-head"><div class="card-title">📢 Pending Quizzes</div></div>
               <div class="card-body">
                 <div class="empty" style="padding:30px">
                   <div class="empty-ico">🎉</div>
                   <div class="empty-t">All caught up!</div>
                   <div class="empty-d">No pending quizzes</div>
                 </div>
               </div>
             </div>`}

        <!-- Recent Results -->
        <div class="card">
          <div class="card-head">
            <div class="card-title">Recent Results</div>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('my-results')">View all →</button>
          </div>
          <div class="card-body">
            ${recent.length === 0
              ? '<div class="empty" style="padding:30px"><div class="empty-ico">📊</div><div class="empty-t">No results yet</div></div>'
              : recent.map(r => {
                  const q = qs.find(q => q.id === r.qid);
                  const s = q ? DB.getSubjects().find(s => s.id === q.sid) : null;
                  return `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--g100)">
                    <div>
                      <div style="font-weight:600;font-size:14px">${q?.title || 'Quiz'}</div>
                      <div style="font-size:12px;color:var(--g500)">${s?.name || ''} · ${U.fmt(r.date)}</div>
                    </div>
                    <div style="text-align:right">
                      <div style="font-size:17px;font-weight:800;color:${r.passed ? 'var(--success)' : 'var(--danger)'}">${r.pct}%</div>
                      <span class="badge ${r.passed ? 'b-ok' : 'b-err'}" style="font-size:11px">${r.passed ? 'Passed' : 'Failed'}</span>
                    </div>
                  </div>`;
                }).join('')}
          </div>
        </div>
      </div>
    </div>`;
  },

  /* Student — Available Quizzes list */
  sQuizzes() {
    const me       = Auth.me();
    const subjList = DB.getSubjects().filter(s => s.enrolled.includes(me.id));
    const qs       = DB.getQuizzes();
    const rs       = DB.getSubs().filter(r => r.sid === me.id);

    const mine  = qs.filter(q => subjList.some(s => s.id === q.sid));
    const avail = mine.filter(q =>  q.active && !rs.find(r => r.qid === q.id));
    const done  = mine.filter(q =>  rs.find(r => r.qid === q.id));
    const inact = mine.filter(q => !q.active && !rs.find(r => r.qid === q.id));

    const f   = App.qFilter || 'avail';
    const fil = f === 'avail' ? avail : f === 'done' ? done : inact;

    const tabs = [
      ['avail', 'To Answer',   avail.length],
      ['done',  'Completed',   done.length],
      ['inact', 'Unavailable', inact.length],
    ];

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">Available Quizzes</div>
        <div class="pg-sub">Quizzes from your enrolled subjects</div>
      </div>
    </div>
    <div class="content fade-in">
      <div class="ftabs" style="margin-bottom:20px">
        ${tabs.map(([v,l,n]) => `
          <button class="ftab ${f===v?'on':''}" onclick="App.navigate('quizzes',{qFilter:'${v}'})">${l} (${n})</button>
        `).join('')}
      </div>

      ${fil.length === 0
        ? `<div class="empty">
             <div class="empty-ico">${f === 'avail' ? '🎉' : '📝'}</div>
             <div class="empty-t">${f === 'avail' ? 'All quizzes answered!' : f === 'done' ? 'No completed quizzes yet' : 'No unavailable quizzes'}</div>
             <div class="empty-d">${f === 'avail' ? 'Check back later for new quizzes.' : f === 'done' ? 'Complete your first quiz to see results here.' : ''}</div>
           </div>`
        : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px">
             ${fil.map(q => {
               const s = subjList.find(s => s.id === q.sid);
               const r = rs.find(r => r.qid === q.id);
               return `
               <div class="card" style="display:flex;flex-direction:column">
                 <div class="card-body" style="flex:1">
                   <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px">
                     <span class="badge ${q.active ? 'b-ok' : 'b-gray'}">${q.active ? '● Active' : '○ Inactive'}</span>
                     ${r ? `<span class="badge ${r.passed ? 'b-ok' : 'b-err'}">${r.passed ? '✓ Passed' : '✗ Failed'}</span>` : ''}
                   </div>
                   <div style="font-size:17px;font-weight:700;color:var(--g900);margin-bottom:5px">${q.title}</div>
                   <div style="font-size:13px;color:var(--g500);margin-bottom:10px">${s?.name || ''}</div>
                   ${q.desc ? `<div style="font-size:13px;color:var(--g600);margin-bottom:10px">${q.desc}</div>` : ''}
                   <div style="display:flex;gap:14px">
                     <span style="font-size:12px;color:var(--g500)">❓ ${q.qs.length} questions</span>
                     <span style="font-size:12px;color:var(--g500)">🎯 Pass: ${q.pass}%</span>
                   </div>
                   ${r ? `
                   <div style="margin-top:12px;padding:11px;background:${r.passed?'var(--success-light)':'var(--danger-light)'};border-radius:10px">
                     <div style="font-size:13px;font-weight:700;color:${r.passed?'#065f46':'#991b1b'}">Score: ${r.score}/${r.total} (${r.pct}%)</div>
                     <div style="font-size:12px;color:${r.passed?'#065f46':'#991b1b'}">Submitted: ${U.fmt(r.date)}</div>
                   </div>` : ''}
                 </div>
                 <div style="padding:12px 20px;border-top:1px solid var(--g100)">
                   ${!r && q.active
                     ? `<button class="btn btn-primary btn-blk"
                          onclick="App.navigate('take-quiz',{activeQid:'${q.id}',qAnswers:{}})">Start Quiz →</button>`
                     : r
                       ? `<button class="btn btn-outline btn-blk" onclick="showSubDetails('${q.id}')">View Details</button>`
                       : `<button class="btn btn-ghost btn-blk" disabled style="opacity:.5;cursor:not-allowed">Not Available</button>`}
                 </div>
               </div>`;
             }).join('')}
           </div>`}
    </div>`;
  },

  /* Student — Take Quiz */
  sTakeQuiz() {
    const qid  = App.activeQid;
    const quiz = DB.getQuizzes().find(q => q.id === qid);
    if (!quiz) {
      return `<div class="content"><div class="empty"><div class="empty-ico">❓</div><div class="empty-t">Quiz not found</div></div></div>`;
    }

    const subj   = DB.getSubjects().find(s => s.id === quiz.sid);
    const ans    = App.qAnswers || {};
    const ansCnt = Object.keys(ans).length;

    return `
    <div class="topbar">
      <div>
        <div class="pg-title">${quiz.title}</div>
        <div class="pg-sub">${subj?.name || ''} · ${quiz.qs.length} questions · Pass: ${quiz.pass}%</div>
      </div>
      <div class="tb-act">
        <span class="badge b-inf">${ansCnt}/${quiz.qs.length} answered</span>
        <button class="btn btn-outline btn-sm" onclick="App.navigate('quizzes')">← Back</button>
      </div>
    </div>
    <div class="content fade-in">
      <div style="max-width:700px;margin:0 auto">

        <!-- Question navigator -->
        <div class="card" style="margin-bottom:20px">
          <div class="card-body" style="padding:14px 20px">
            <div style="font-size:11px;font-weight:700;color:var(--g500);margin-bottom:8px;text-transform:uppercase;letter-spacing:.8px">
              Question Navigator
            </div>
            <div class="qnav">
              ${quiz.qs.map((q,i) => `
                <button class="qn-btn ${ans[q.id] !== undefined ? 'ans' : ''}"
                  onclick="document.getElementById('q-${q.id}')?.scrollIntoView({behavior:'smooth',block:'center'})">
                  ${i+1}
                </button>`).join('')}
            </div>
            <div style="display:flex;gap:14px;font-size:12px;color:var(--g500);margin-top:7px">
              <span>
                <span style="display:inline-block;width:12px;height:12px;background:var(--admin-light);border:2px solid #6366f1;border-radius:3px;vertical-align:middle;margin-right:3px"></span>
                Answered
              </span>
              <span>
                <span style="display:inline-block;width:12px;height:12px;background:#fff;border:2px solid var(--border);border-radius:3px;vertical-align:middle;margin-right:3px"></span>
                Unanswered
              </span>
            </div>
          </div>
        </div>

        <!-- Questions -->
        ${quiz.qs.map((q,i) => `
        <div class="card" style="margin-bottom:14px" id="q-${q.id}">
          <div class="card-body">
            <div style="display:flex;gap:12px;align-items:flex-start;margin-bottom:14px">
              <div style="min-width:32px;height:32px;border-radius:50%;background:var(--student-light);color:var(--student-color);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;flex-shrink:0">
                ${i+1}
              </div>
              <div style="font-size:15px;font-weight:600;color:var(--g900);padding-top:5px">${q.text}</div>
            </div>
            <div style="padding-left:44px">
              ${q.opts.map((o,oi) => `
                <label class="r-opt ${ans[q.id] === oi ? 'sel' : ''}"
                  onclick="pickAns('${q.id}',${oi},this)" style="user-select:none">
                  <div style="width:20px;height:20px;border-radius:50%;border:2px solid ${ans[q.id]===oi?'#6366f1':'var(--g300)'};background:${ans[q.id]===oi?'#6366f1':'#fff'};display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all .2s">
                    ${ans[q.id] === oi ? '<span style="width:8px;height:8px;background:#fff;border-radius:50%;display:block"></span>' : ''}
                  </div>
                  <span style="font-size:14px">${o}</span>
                </label>`).join('')}
            </div>
          </div>
        </div>`).join('')}

        <!-- Submit row -->
        <div style="display:flex;justify-content:space-between;align-items:center;padding:18px 0" id="submit-row">
          <div id="ans-status" style="font-size:14px;color:${ansCnt < quiz.qs.length ? 'var(--warning)' : 'var(--success)'}">
            ${ansCnt < quiz.qs.length
              ? `⚠ ${quiz.qs.length - ansCnt} question(s) unanswered`
              : '✅ All questions answered!'}
          </div>
          <button class="btn btn-primary btn-lg" onclick="submitQuiz('${quiz.id}')">Submit Quiz</button>
        </div>
      </div>
    </div>`;
  },

  /* Student — My Results */
  sResults() {
    const me    = Auth.me();
    const rs    = DB.getSubs().filter(r => r.sid === me.id);
    const qs    = DB.getQuizzes();
    const subs  = DB.getSubjects();
    const avg   = rs.length > 0 ? Math.round(rs.reduce((a,r) => a + r.pct, 0) / rs.length) : 0;
    const passC = rs.filter(r => r.passed).length;
    const failC = rs.length - passC;

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">My Results</div>
        <div class="pg-sub">Track your academic performance</div>
      </div>
    </div>
    <div class="content fade-in">
      <div class="stats-grid" style="grid-template-columns:repeat(4,1fr)">
        ${[
          ['📋','#f5f3ff', rs.length,  'Quizzes Taken'],
          ['✅','#dcfce7', passC,       'Passed'],
          ['❌','#fee2e2', failC,       'Failed'],
          ['🏆','#fef9c3', avg + '%',   'Average Score'],
        ].map(([i,bg,v,l]) => `
          <div class="stat-card">
            <div class="stat-ico" style="background:${bg}">${i}</div>
            <div><div class="sv">${v}</div><div class="sl">${l}</div></div>
          </div>`).join('')}
      </div>

      ${rs.length === 0
        ? `<div class="empty">
             <div class="empty-ico">📊</div>
             <div class="empty-t">No results yet</div>
             <div class="empty-d">Complete a quiz to see your results here</div>
             <br>
             <button class="btn btn-primary" onclick="App.navigate('quizzes')">Browse Quizzes</button>
           </div>`
        : `<div class="card">
             <div class="card-head"><div class="card-title">All Results</div></div>
             <div class="tbl-wrap">
               <table>
                 <thead>
                   <tr>
                     <th>Quiz</th><th>Subject</th><th>Score</th>
                     <th>Percentage</th><th>Result</th><th>Date</th>
                   </tr>
                 </thead>
                 <tbody>
                   ${[...rs].sort((a,b) => new Date(b.date) - new Date(a.date)).map(r => {
                     const q = qs.find(q => q.id === r.qid);
                     const s = q ? subs.find(s => s.id === q.sid) : null;
                     return `
                     <tr>
                       <td style="font-weight:600">${q?.title || '—'}</td>
                       <td><span class="badge b-stu">${s?.name || '—'}</span></td>
                       <td style="font-weight:700">${r.score}/${r.total}</td>
                       <td>
                         <div style="display:flex;align-items:center;gap:10px">
                           <div style="flex:1;min-width:80px">
                             <div class="prog-bar">
                               <div class="prog-fill ${U.pfcls(r.pct)}" style="width:${r.pct}%"></div>
                             </div>
                           </div>
                           <span style="font-weight:700;min-width:38px">${r.pct}%</span>
                         </div>
                       </td>
                       <td>
                         <span class="badge ${r.passed ? 'b-ok' : 'b-err'}">
                           ${r.passed ? '✓ Passed' : '✗ Failed'}
                         </span>
                       </td>
                       <td style="color:var(--g500);font-size:13px">${U.fmt(r.date)}</td>
                     </tr>`;
                   }).join('')}
                 </tbody>
               </table>
             </div>
           </div>`}
    </div>`;
  },

  /* Student — Subjects (enroll/unenroll) */
  profileView() {
    const me  = Auth.me();
    const nameParts = me.name.split(' ');
    const fname = nameParts[0] || '';
    const lname = nameParts.slice(1).join(' ') || '';
    const idLabel = me.role === 'teacher' ? 'Employee ID Number'
                  : me.role === 'student' ? 'Student ID Number'
                  : null;
    const roleColor = me.role === 'admin' ? 'var(--admin-color)'
                    : me.role === 'teacher' ? 'var(--teacher-color)'
                    : 'var(--student-color)';
    const roleLight = me.role === 'admin' ? 'var(--admin-light)'
                    : me.role === 'teacher' ? 'var(--teacher-light)'
                    : 'var(--student-light)';
    const avCls = U.avCls(me.role);
    const bCls  = U.bCls(me.role);

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">My Profile</div>
        <div class="pg-sub">Manage your personal information and account settings</div>
      </div>
    </div>
    <div class="content fade-in" style="max-width:760px">

      <!-- Profile header card -->
      <div class="card" style="margin-bottom:22px">
        <div class="card-body" style="display:flex;align-items:center;gap:20px;padding:24px">

          <!-- Editable avatar -->
          <div class="av-edit-wrap" onclick="document.getElementById('pf-photo-input').click()" title="Click to change photo">
            <div class="avatar av-lg ${avCls}" style="width:72px;height:72px;font-size:24px;border-radius:18px;flex-shrink:0;overflow:hidden">
              ${U.getPhoto(me.id)
                ? `<img src="${U.getPhoto(me.id)}" style="width:100%;height:100%;object-fit:cover" alt="">`
                : U.ini(me.name)}
            </div>
            <div class="av-edit-overlay" style="border-radius:18px">📷</div>
          </div>
          <input type="file" id="pf-photo-input" accept="image/*" style="display:none"
            onchange="uploadProfilePhoto(this)">

          <div style="flex:1;min-width:0">
            <div style="font-size:22px;font-weight:800;color:var(--g900)">${me.name}</div>
            <div style="display:flex;align-items:center;gap:10px;margin-top:6px;flex-wrap:wrap">
              <span class="badge ${bCls}">${me.role}</span>
              ${me.idNumber ? `<span style="font-size:13px;color:var(--g500)">${idLabel}: <strong style="color:var(--g700)">${me.idNumber}</strong></span>` : ''}
              <span style="font-size:13px;color:var(--g500)">Joined ${U.fmt(me.createdAt)}</span>
            </div>
            ${U.getPhoto(me.id)
              ? `<button class="btn btn-ghost btn-sm" style="margin-top:8px;font-size:12px;color:var(--danger)" onclick="event.stopPropagation();removeProfilePhoto()">🗑 Remove photo</button>`
              : `<div style="font-size:12px;color:var(--g400);margin-top:6px">Click photo to upload</div>`}
          </div>
          <div style="text-align:right;flex-shrink:0">
            <button class="btn btn-outline btn-sm" onclick="window.location.href='logout.html'">↩ Sign Out</button>
          </div>
        </div>
      </div>

      <!-- Personal Info section -->
      <div class="card" style="margin-bottom:22px">
        <div class="card-head">
          <div>
            <div class="card-title">Personal Information</div>
            <div class="card-sub">Update your name and ID number</div>
          </div>
        </div>
        <div class="card-body">
          <div class="f-row" style="margin-bottom:16px">
            <div>
              <label class="f-label">First Name</label>
              <input id="pf-fname" type="text" class="fc" value="${fname}" placeholder="First name" />
            </div>
            <div>
              <label class="f-label">Last Name</label>
              <input id="pf-lname" type="text" class="fc" value="${lname}" placeholder="Last name" />
            </div>
          </div>
          ${idLabel ? `
          <div style="margin-bottom:4px">
            <label class="f-label">${idLabel}</label>
            <input id="pf-idnum" type="text" class="fc" value="${me.idNumber || ''}"
              placeholder="${me.role === 'teacher' ? 'e.g. EMP-2024-001' : 'e.g. 2024-00001'}" />
          </div>` : ''}
          <div style="margin-top:18px;display:flex;justify-content:flex-end">
            <button class="btn btn-primary btn-sm" onclick="saveProfileInfo()">💾 Save Changes</button>
          </div>
        </div>
      </div>

      <!-- Account / Email section -->
      <div class="card" style="margin-bottom:22px">
        <div class="card-head">
          <div>
            <div class="card-title">Account</div>
            <div class="card-sub">Update your email address</div>
          </div>
        </div>
        <div class="card-body">
          <div style="margin-bottom:4px">
            <label class="f-label">Email Address</label>
            <input id="pf-email" type="email" class="fc" value="${me.email}" placeholder="you@example.com" />
          </div>
          <div style="margin-top:18px;display:flex;justify-content:flex-end">
            <button class="btn btn-primary btn-sm" onclick="saveProfileEmail()">💾 Save Email</button>
          </div>
        </div>
      </div>

      <!-- Change Password section -->
      <div class="card">
        <div class="card-head">
          <div>
            <div class="card-title">Change Password</div>
            <div class="card-sub">You must enter your current password to set a new one</div>
          </div>
        </div>
        <div class="card-body">
          <div style="margin-bottom:16px">
            <label class="f-label">Current Password</label>
            <input id="pf-cpw" type="password" class="fc" placeholder="Enter current password" />
          </div>
          <div class="f-row" style="margin-bottom:4px">
            <div>
              <label class="f-label">New Password</label>
              <input id="pf-npw" type="password" class="fc" placeholder="New password (min 6 chars)" />
            </div>
            <div>
              <label class="f-label">Confirm New Password</label>
              <input id="pf-npw2" type="password" class="fc" placeholder="Repeat new password" />
            </div>
          </div>
          <div style="margin-top:18px;display:flex;justify-content:flex-end">
            <button class="btn btn-danger btn-sm" onclick="saveProfilePassword()">🔒 Change Password</button>
          </div>
        </div>
      </div>

    </div>`;
  },

  sSubjects() {
    const me    = Auth.me();
    const all   = DB.getSubjects();
    const us    = DB.getUsers();
    const qs    = DB.getQuizzes();
    const myIds = all.filter(s => s.enrolled.includes(me.id)).map(s => s.id);

    return `
    <div class="topbar">
      <button class="btn btn-ghost btn-sm back-btn" onclick="App.navigate('overview')">← Dashboard</button>
      <div>
        <div class="pg-title">My Subjects</div>
        <div class="pg-sub">Subjects you are enrolled in — enrollment is managed by your teacher</div>
      </div>
    </div>
    <div class="content fade-in">
      <div style="display:flex;align-items:center;gap:10px;padding:12px 16px;background:#fef9c3;border:1px solid #fde68a;border-radius:10px;margin-bottom:20px;font-size:13px;color:#92400e">
        <span style="font-size:18px">ℹ️</span>
        <span>Your enrollment in subjects is managed by your teachers. Contact your teacher to be added to a subject.</span>
      </div>
      <div class="g2">
        ${all.map(s => {
          const teacher = us.find(u => u.id === s.tid);
          const active  = qs.filter(q => q.sid === s.id && q.active).length;
          const isin    = myIds.includes(s.id);
          return `
          <div class="card" style="opacity:${isin ? '1' : '0.65'}">
            <div class="card-body">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px">
                <div>
                  <div style="font-size:17px;font-weight:700;color:var(--g900);margin-bottom:4px">${s.name}</div>
                  <div style="font-size:13px;color:var(--g500)">${s.desc}</div>
                </div>
                <!-- Read-only enrollment status badge -->
                <span class="badge ${isin ? 'b-ok' : 'b-gray'}" style="white-space:nowrap;flex-shrink:0">
                  ${isin ? '✓ Enrolled' : '○ Not Enrolled'}
                </span>
              </div>
              ${teacher ? `
              <div style="display:flex;align-items:center;gap:8px">
                <div class="avatar av-sm av-tch">${U.ini(teacher.name)}</div>
                <div>
                  <div style="font-size:12px;font-weight:600">${teacher.name}</div>
                  <div style="font-size:11px;color:var(--g500)">Teacher</div>
                </div>
              </div>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  },
};
