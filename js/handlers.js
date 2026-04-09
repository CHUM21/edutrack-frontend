

/* SIDEBAR TOGGLE */

function openSidebar() {
  const sb  = document.getElementById('sidebar');
  const ov  = document.getElementById('sb-overlay');
  if (sb)  sb.classList.add('open');
  if (ov)  ov.classList.add('show');
  document.body.style.overflow = 'hidden';
}

function closeSidebar() {
  const sb  = document.getElementById('sidebar');
  const ov  = document.getElementById('sb-overlay');
  if (sb)  sb.classList.remove('open');
  if (ov)  ov.classList.remove('show');
  document.body.style.overflow = '';
}

/* Close sidebar when a nav item is clicked on mobile */
document.addEventListener('click', e => {
  const item = e.target.closest('.nav-item');
  if (item) closeSidebar();
});



/* ADMIN — User Management */

function delUser(id) {
  const us   = DB.getUsers();
  const user = us.find(u => u.id === id);
  if (!user) return;

  U.confirm(
    `Delete "${user.name}"?`,
    'This action cannot be undone. All their data will be removed.',
    () => {
      DB.setUsers(DB.getUsers().filter(u => u.id !== id));
      DB.setSubs(DB.getSubs().filter(r => r.sid !== id));
      U.toast(`"${user.name}" deleted.`, 'ok');
      App.render();
    }
  );
}

/** Toggle a user's active/inactive status. */
function toggleActive(id) {
  const us = DB.getUsers();
  const i  = us.findIndex(u => u.id === id);
  if (i < 0) return;

  us[i].active = !us[i].active;
  DB.setUsers(us);
  U.toast(`Account ${us[i].active ? 'activated' : 'deactivated'}.`, 'inf');
  App.render();
}

/** Open a modal showing detailed info about a user. */
function showUserInfo(id) {
  const us   = DB.getUsers();
  const user = us.find(u => u.id === id);
  if (!user) return;

  const subs = DB.getSubjects();
  const rs   = DB.getSubs();
  let extra  = '';

  if (user.role === 'teacher') {
    const ms = subs.filter(s => s.tid === id);
    const qc = DB.getQuizzes().filter(q => q.tid === id).length;
    extra = `
      <div class="info-row"><span class="il">Subjects Taught</span><span class="iv">${ms.map(s=>s.name).join(', ') || 'None'}</span></div>
      <div class="info-row"><span class="il">Total Quizzes</span><span class="iv">${qc}</span></div>
      <div class="info-row"><span class="il">Total Students</span><span class="iv">${[...new Set(ms.flatMap(s=>s.enrolled))].length}</span></div>`;
  } else if (user.role === 'student') {
    const en  = subs.filter(s => s.enrolled.includes(id));
    const mr  = rs.filter(r => r.sid === id);
    const avg = mr.length > 0 ? Math.round(mr.reduce((a,r) => a + r.pct, 0) / mr.length) : 0;
    extra = `
      <div class="info-row"><span class="il">Enrolled Subjects</span><span class="iv">${en.map(s=>s.name).join(', ') || 'None'}</span></div>
      <div class="info-row"><span class="il">Quizzes Taken</span><span class="iv">${mr.length}</span></div>
      <div class="info-row"><span class="il">Average Score</span><span class="iv">${avg}%</span></div>`;
  }

  const idLabel = user.role === 'teacher' ? 'Employee ID' : user.role === 'student' ? 'Student ID' : null;

  U.modal('uinfo', 'User Information',
    `<div style="text-align:center;margin-bottom:22px">
       <div class="avatar av-lg ${U.avCls(user.role)}" style="margin:0 auto 12px">${U.ini(user.name)}</div>
       <div style="font-size:20px;font-weight:800">${user.name}</div>
       <span class="badge ${U.bCls(user.role)}" style="margin-top:6px">${user.role}</span>
     </div>
     <div class="divider"></div>
     <div class="info-row"><span class="il">Email</span><span class="iv">${user.email}</span></div>
     ${idLabel && user.idNumber ? `<div class="info-row"><span class="il">${idLabel}</span><span class="iv">${user.idNumber}</span></div>` : ''}
     <div class="info-row"><span class="il">Status</span><span class="iv">
       <span class="badge ${user.active ? 'b-ok' : 'b-err'}">${user.active ? 'Active' : 'Inactive'}</span>
     </span></div>
     <div class="info-row"><span class="il">Joined</span><span class="iv">${U.fmt(user.createdAt)}</span></div>
     ${extra}`,
    `<button class="btn btn-outline" onclick="U.cm('uinfo')">Close</button>`
  );
}

/** Open the Add User modal. */
function showAddUser() {
  U.modal('adduser', 'Add New User',
    `<div class="f-row">
       <div class="f-group">
         <label class="f-label">Full Name</label>
         <input id="nu-n" type="text" class="fc" placeholder="Enter full name">
       </div>
       <div class="f-group">
         <label class="f-label">Role</label>
         <select id="nu-r" class="fc">
           <option value="student">Student</option>
           <option value="teacher">Teacher</option>
           <option value="admin">Admin</option>
         </select>
       </div>
     </div>
     <div class="f-group">
       <label class="f-label">Email Address</label>
       <input id="nu-e" type="email" class="fc" placeholder="Enter email address">
     </div>
     <div class="f-group">
       <label class="f-label">Password</label>
       <input id="nu-p" type="password" class="fc" placeholder="Enter password">
     </div>`,
    `<button class="btn btn-outline" onclick="U.cm('adduser')">Cancel</button>
     <button class="btn btn-primary" onclick="createUser()">Create User</button>`
  );
}

/** Save a new user from the Add User modal. */
function createUser() {
  const name  = document.getElementById('nu-n')?.value.trim();
  const email = document.getElementById('nu-e')?.value.trim();
  const pw    = document.getElementById('nu-p')?.value.trim();
  const role  = document.getElementById('nu-r')?.value;

  if (!name || !email || !pw) { U.toast('Please fill in all fields.', 'err'); return; }

  const us = DB.getUsers();
  if (us.find(u => u.email === email)) { U.toast('Email already exists.', 'err'); return; }

  us.push({
    id: U.uid(), name, email, pw, role,
    createdAt: new Date().toISOString().split('T')[0],
    active: true,
  });

  DB.setUsers(us);
  U.cm('adduser');
  U.toast('User created successfully!', 'ok');
  App.render();
}


/* TEACHER — Quiz Management */

/** Toggle a quiz between active and inactive. */
function toggleQuiz(id) {
  const qs = DB.getQuizzes();
  const i  = qs.findIndex(q => q.id === id);
  if (i < 0) return;

  qs[i].active = !qs[i].active;
  DB.setQuizzes(qs);
  U.toast(`Quiz ${qs[i].active ? 'activated' : 'deactivated'}.`, 'inf');
  App.render();
}

/** Delete a quiz (with confirmation)*/
function delQuiz(id) {
  const qs   = DB.getQuizzes();
  const quiz = qs.find(q => q.id === id);
  if (!quiz) return;

  U.confirm(
    `Delete "${quiz.title}"?`,
    'All submissions for this quiz will also be removed.',
    () => {
      DB.setQuizzes(DB.getQuizzes().filter(q => q.id !== id));
      DB.setSubs(DB.getSubs().filter(r => r.qid !== id));
      U.toast('Quiz deleted.', 'ok');
      App.render();
    }
  );
}

/** Open the Create Quiz modal */
function showCreateQuiz() {
  _qs = [];
  App.editQid = null;

  const me   = Auth.me();
  const subs = DB.getSubjects().filter(s => s.tid === me.id);
  if (subs.length === 0) {
    U.toast('No subjects assigned to you. Contact admin.', 'wrn');
    return;
  }
  _openQuizModal('Create New Quiz', subs, null);
}

/** Open the Edit Quiz modal pre-filled with existing quiz data. */
function showEditQuiz(id) {
  const quiz = DB.getQuizzes().find(q => q.id === id);
  if (!quiz) return;

  App.editQid = id;
  _qs = JSON.parse(JSON.stringify(quiz.qs)); 

  const me   = Auth.me();
  const subs = DB.getSubjects().filter(s => s.tid === me.id);
  _openQuizModal('Edit Quiz', subs, quiz);
}

/** Internal: build and open the quiz modal for create or edit. */
function _openQuizModal(title, subs, quiz) {
  U.modal('qm', title,
    `<div class="f-row">
       <div class="f-group">
         <label class="f-label">Quiz Title *</label>
         <input id="qm-t" type="text" class="fc" value="${quiz?.title || ''}" placeholder="e.g. Chapter 1 Quiz">
       </div>
       <div class="f-group">
         <label class="f-label">Subject *</label>
         <select id="qm-s" class="fc">
           ${subs.map(s => `<option value="${s.id}" ${quiz?.sid === s.id ? 'selected' : ''}>${s.name}</option>`).join('')}
         </select>
       </div>
     </div>
     <div class="f-row">
       <div class="f-group">
         <label class="f-label">Description</label>
         <input id="qm-d" type="text" class="fc" value="${quiz?.desc || ''}" placeholder="Optional description">
       </div>
       <div class="f-group">
         <label class="f-label">Passing Score (%)</label>
         <input id="qm-p" type="number" class="fc" value="${quiz?.pass || 60}" min="0" max="100">
       </div>
     </div>
     <div class="divider"></div>
     <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
       <div style="font-size:15px;font-weight:700;color:var(--g800)">Questions</div>
       <div style="display:flex;gap:8px">
         <button class="btn btn-outline btn-sm" onclick="addQ('mcq')">+ Multiple Choice</button>
         <button class="btn btn-outline btn-sm" onclick="addQ('truefalse')">+ True / False</button>
       </div>
     </div>
     <div id="qc"></div>
     <div id="qc-empty" style="${_qs.length > 0 ? 'display:none;' : ''}text-align:center;padding:28px;color:var(--g400);font-size:14px">
       No questions yet. Click a button above to add questions.
     </div>`,
    `<button class="btn btn-outline" onclick="U.cm('qm')">Cancel</button>
     <button class="btn btn-success" onclick="saveQuiz()">${quiz ? 'Update Quiz' : 'Create Quiz'}</button>`,
    'lg'
  );

  // Render any pre-existing questions (edit mode)
  _qs.forEach((q, i) => _renderQ(q, i));
}

/** Save (create or update) the quiz from the modal form. */
function saveQuiz() {
  const title = document.getElementById('qm-t')?.value.trim();
  const sid   = document.getElementById('qm-s')?.value;
  const desc  = document.getElementById('qm-d')?.value.trim();
  const pass  = parseInt(document.getElementById('qm-p')?.value) || 60;

  if (!title)              { U.toast('Please enter a quiz title.', 'err'); return; }
  if (_qs.length === 0)    { U.toast('Please add at least one question.', 'err'); return; }
  if (_qs.find(q => !q.text.trim())) { U.toast('Please fill in all question texts.', 'err'); return; }

  const qs = DB.getQuizzes();
  const me = Auth.me();

  if (App.editQid) {
    // Update existing quiz
    const i = qs.findIndex(q => q.id === App.editQid);
    if (i >= 0) {
      qs[i] = { ...qs[i], title, sid, desc, pass, qs: _qs };
      DB.setQuizzes(qs);
      U.toast('Quiz updated!', 'ok');
    }
  } else {
    // Create new quiz (inactive by default — teacher must toggle it on)
    qs.push({
      id: U.uid(),
      title, sid, desc, pass,
      tid: me.id,
      active: false,
      created: new Date().toISOString().split('T')[0],
      qs: _qs,
    });
    DB.setQuizzes(qs);
    U.toast('Quiz created! Toggle active when ready.', 'ok');
  }

  U.cm('qm');
  App.render();
}


/* TEACHER — Quiz Builder helpers */

/** Add a new blank question to _qs and render it. */
function addQ(type) {
  const q = {
    id:   U.uid(),
    text: '',
    type,
    opts: type === 'mcq' ? ['', '', '', ''] : ['True', 'False'],
    ans:  0,
  };
  _qs.push(q);
  _renderQ(q, _qs.length - 1);
  document.getElementById('qc-empty').style.display = 'none';
}

/**
 * Build and append a question block to #qc.
 * @param {object} q   - question object
 * @param {number} idx - its index in _qs
 */
function _renderQ(q, idx) {
  const container = document.getElementById('qc');
  if (!container) return;

  const el = document.createElement('div');
  el.id    = `qb-${q.id}`;
  el.className = 'q-builder';

  const opts = q.type === 'mcq'
    ? ['A','B','C','D'].map((L, oi) => `
        <div class="opt-row">
          <div class="opt-letter ${q.ans === oi ? 'opt-correct' : ''}">${L}</div>
          <input type="text" class="fc" value="${q.opts[oi] || ''}" placeholder="Option ${L}"
            oninput="_upOpt('${q.id}',${oi},this.value)" style="flex:1">
          <button class="btn btn-sm ${q.ans === oi ? 'btn-success' : 'btn-outline'}"
            onclick="_setAns('${q.id}',${oi})" style="white-space:nowrap">
            ${q.ans === oi ? '✓ Correct' : 'Set Correct'}
          </button>
        </div>`).join('')
    : `<div style="display:flex;gap:12px">
         <button class="btn btn-lg ${q.ans === 0 ? 'btn-success' : 'btn-outline'}"
           onclick="_setAns('${q.id}',0)" style="flex:1">✓ True</button>
         <button class="btn btn-lg ${q.ans === 1 ? 'btn-success' : 'btn-outline'}"
           onclick="_setAns('${q.id}',1)" style="flex:1">✗ False</button>
       </div>`;

  el.innerHTML = `
    <div class="q-bhead">
      <span class="q-bnum">Q${idx+1} · ${q.type === 'mcq' ? 'Multiple Choice' : 'True/False'}</span>
      <button class="btn btn-danger btn-sm btn-icon" onclick="_remQ('${q.id}')">✕</button>
    </div>
    <div class="q-bbody">
      <div class="f-group">
        <input type="text" class="fc" value="${q.text}"
          placeholder="Enter your question here…" oninput="_upQT('${q.id}',this.value)">
      </div>
      ${opts}
    </div>`;

  container.appendChild(el);
}

function _upQT(id, v)    { const q = _qs.find(q => q.id === id); if (q) q.text      = v; }
function _upOpt(id, i, v){ const q = _qs.find(q => q.id === id); if (q) q.opts[i]   = v; }


function _setAns(id, i) {
  const q = _qs.find(q => q.id === id);
  if (!q) return;
  q.ans = i;

  
  const idx       = _qs.findIndex(q => q.id === id);
  const container = document.getElementById('qc');
  const oldEl     = document.getElementById(`qb-${id}`);
  if (!container || !oldEl) return;

  const newEl      = document.createElement('div');
  newEl.id         = `qb-${id}`;
  newEl.className  = 'q-builder';

  const opts = q.type === 'mcq'
    ? ['A','B','C','D'].map((L, oi) => `
        <div class="opt-row">
          <div class="opt-letter ${q.ans === oi ? 'opt-correct' : ''}">${L}</div>
          <input type="text" class="fc" value="${q.opts[oi] || ''}" placeholder="Option ${L}"
            oninput="_upOpt('${id}',${oi},this.value)" style="flex:1">
          <button class="btn btn-sm ${q.ans === oi ? 'btn-success' : 'btn-outline'}"
            onclick="_setAns('${id}',${oi})" style="white-space:nowrap">
            ${q.ans === oi ? '✓ Correct' : 'Set Correct'}
          </button>
        </div>`).join('')
    : `<div style="display:flex;gap:12px">
         <button class="btn btn-lg ${q.ans === 0 ? 'btn-success' : 'btn-outline'}"
           onclick="_setAns('${id}',0)" style="flex:1">✓ True</button>
         <button class="btn btn-lg ${q.ans === 1 ? 'btn-success' : 'btn-outline'}"
           onclick="_setAns('${id}',1)" style="flex:1">✗ False</button>
       </div>`;

  newEl.innerHTML = `
    <div class="q-bhead">
      <span class="q-bnum">Q${idx+1} · ${q.type === 'mcq' ? 'Multiple Choice' : 'True/False'}</span>
      <button class="btn btn-danger btn-sm btn-icon" onclick="_remQ('${id}')">✕</button>
    </div>
    <div class="q-bbody">
      <div class="f-group">
        <input type="text" class="fc" value="${q.text}"
          placeholder="Enter your question here…" oninput="_upQT('${id}',this.value)">
      </div>
      ${opts}
    </div>`;

  container.insertBefore(newEl, oldEl);
  oldEl.remove();
}

/** Remove a question from _qs and from the DOM. */
function _remQ(id) {
  _qs = _qs.filter(q => q.id !== id);
  document.getElementById(`qb-${id}`)?.remove();

  if (_qs.length === 0) {
    document.getElementById('qc-empty').style.display = '';
  }

  // Renumber remaining question headers
  _qs.forEach((q, i) => {
    const h = document.querySelector(`#qb-${q.id} .q-bnum`);
    if (h) h.textContent = `Q${i+1} · ${q.type === 'mcq' ? 'Multiple Choice' : 'True/False'}`;
  });
}


/* STUDENT — Quiz Taking */

/**
 * Record a student's answer choice and update the UI without a full re-render.
 * @param {string} qid  - question ID
 * @param {number} ai   - answer option index
 */
function pickAns(qid, ai) {
  App.qAnswers = App.qAnswers || {};
  App.qAnswers[qid] = ai;

  // Update radio-option highlight
  const qDiv = document.getElementById(`q-${qid}`);
  if (qDiv) {
    qDiv.querySelectorAll('.r-opt').forEach((opt, i) => {
      const circle = opt.querySelector('div');
      if (i === ai) {
        opt.classList.add('sel');
        if (circle) {
          circle.style.borderColor = '#6366f1';
          circle.style.background  = '#6366f1';
          circle.innerHTML = '<span style="width:8px;height:8px;background:#fff;border-radius:50%;display:block"></span>';
        }
      } else {
        opt.classList.remove('sel');
        if (circle) {
          circle.style.borderColor = 'var(--g300)';
          circle.style.background  = '#fff';
          circle.innerHTML = '';
        }
      }
    });
  }

  // Update question navigator button
  const quiz = DB.getQuizzes().find(q => q.qs.some(qq => qq.id === qid));
  if (!quiz) return;

  const qi = quiz.qs.findIndex(qq => qq.id === qid);
  document.querySelectorAll('.qn-btn')[qi]?.classList.add('ans');

  // Update answered-count badge and status message
  const cnt   = Object.keys(App.qAnswers).length;
  const badge = document.querySelector('.badge.b-inf');
  if (badge) badge.textContent = `${cnt}/${quiz.qs.length} answered`;

  const st = document.getElementById('ans-status');
  if (st) {
    if (cnt >= quiz.qs.length) {
      st.style.color  = 'var(--success)';
      st.textContent  = '✅ All questions answered!';
    } else {
      st.style.color  = 'var(--warning)';
      st.textContent  = `⚠ ${quiz.qs.length - cnt} question(s) unanswered`;
    }
  }
}

/**
 * Grade and submit the quiz. Shows a confirmation dialog if any questions
 * are unanswered, then opens a result modal on completion.
 * @param {string} qid - quiz ID
 */
function submitQuiz(qid) {
  const quiz = DB.getQuizzes().find(q => q.id === qid);
  if (!quiz) return;

  const ans        = App.qAnswers || {};
  const unanswered = quiz.qs.filter(q => ans[q.id] === undefined).length;

  const doSubmit = () => {
    // Grade
    let score = 0;
    const arr = quiz.qs.map(q => {
      const a = ans[q.id] ?? -1;
      if (a === q.ans) score++;
      return a;
    });

    const total  = quiz.qs.length;
    const pct    = Math.round(score / total * 100);
    const passed = pct >= quiz.pass;

    // Persist submission
    const record = {
      id:      U.uid(),
      sid:     Auth.me().id,
      qid,
      answers: arr,
      score, total, pct, passed,
      date: new Date().toISOString().split('T')[0],
    };
    const rs = DB.getSubs();
    rs.push(record);
    DB.setSubs(rs);
    App.qAnswers = {};

    // Result modal
    U.modal('res-modal', 'Quiz Submitted! 🎉',
      `<div style="text-align:center">
         <div class="score-c ${passed ? 'sc-pass' : 'sc-fail'}" style="width:100px;height:100px;font-size:26px">
           ${pct}%
         </div>
         <div style="font-size:22px;font-weight:800;margin-bottom:8px;color:${passed ? 'var(--success)' : 'var(--danger)'}">
           ${passed ? '🎉 Congratulations! You Passed!' : '😔 You did not pass this time.'}
         </div>
         <div style="font-size:15px;color:var(--g600);margin-bottom:20px">
           ${passed
             ? `Great work! You scored above the ${quiz.pass}% passing mark.`
             : `You needed ${quiz.pass}% to pass. Keep practicing!`}
         </div>
         <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
           <div style="padding:14px;background:var(--g50);border-radius:12px">
             <div style="font-size:24px;font-weight:800;color:var(--g900)">${score}/${total}</div>
             <div style="font-size:12px;color:var(--g500)">Correct</div>
           </div>
           <div style="padding:14px;background:${passed ? 'var(--success-light)' : 'var(--danger-light)'};border-radius:12px">
             <div style="font-size:24px;font-weight:800;color:${passed ? '#065f46' : '#991b1b'}">${pct}%</div>
             <div style="font-size:12px;color:${passed ? '#065f46' : '#991b1b'}">Your Score</div>
           </div>
           <div style="padding:14px;background:var(--g50);border-radius:12px">
             <div style="font-size:24px;font-weight:800;color:var(--g900)">${quiz.pass}%</div>
             <div style="font-size:12px;color:var(--g500)">Passing</div>
           </div>
         </div>
       </div>`,
      `<button class="btn btn-outline" onclick="U.cm('res-modal');App.navigate('quizzes')">Back to Quizzes</button>
       <button class="btn btn-primary"  onclick="U.cm('res-modal');App.navigate('my-results')">View All Results</button>`
    );
  };

  if (unanswered > 0) {
    U.confirm(
      `${unanswered} question(s) unanswered`,
      'Unanswered questions will be marked incorrect. Submit anyway?',
      doSubmit,
      'Submit Anyway',
      '❓'
    );
  } else {
    doSubmit();
  }
}


/* STUDENT — Result Details */

/**
 * Open a modal showing the student's answers vs correct answers for a quiz.
 * @param {string} qid - quiz ID
 */
function showSubDetails(qid) {
  const me   = Auth.me();
  const r    = DB.getSubs().find(r => r.sid === me.id && r.qid === qid);
  const quiz = DB.getQuizzes().find(q => q.id === qid);
  if (!r || !quiz) return;

  const subj = DB.getSubjects().find(s => s.id === quiz.sid);

  U.modal('sub-det', 'Result Details',
    `<div style="text-align:center;margin-bottom:20px">
       <div class="score-c ${r.passed ? 'sc-pass' : 'sc-fail'}" style="width:88px;height:88px;font-size:20px">
         ${r.pct}%
       </div>
       <div style="font-size:19px;font-weight:800">${quiz.title}</div>
       <div style="font-size:13px;color:var(--g500)">${subj?.name || ''}</div>
     </div>
     <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px">
       <div style="padding:12px;background:var(--g50);border-radius:10px;text-align:center">
         <div style="font-size:20px;font-weight:800">${r.score}/${r.total}</div>
         <div style="font-size:12px;color:var(--g500)">Correct Answers</div>
       </div>
       <div style="padding:12px;background:${r.passed?'var(--success-light)':'var(--danger-light)'};border-radius:10px;text-align:center">
         <span class="badge ${r.passed ? 'b-ok' : 'b-err'}" style="font-size:14px;padding:6px 16px">
           ${r.passed ? '✓ PASSED' : '✗ FAILED'}
         </span>
       </div>
     </div>
     <div class="divider"></div>
     <div style="font-size:14px;font-weight:700;color:var(--g700);margin-bottom:12px">Answer Review</div>
     ${quiz.qs.map((q, i) => {
       const sa = r.answers[i];
       const ok = sa === q.ans;
       return `
       <div style="padding:11px;margin-bottom:8px;border-radius:10px;
         border:1px solid ${ok ? 'var(--success)' : 'var(--danger)'};
         background:${ok ? 'var(--success-light)' : 'var(--danger-light)'}">
         <div style="font-size:13px;font-weight:600;color:var(--g800);margin-bottom:5px">
           ${i+1}. ${q.text}
         </div>
         <div style="font-size:12px">
           <span style="color:var(--g600)">Your answer: </span>
           <strong style="color:${ok ? '#065f46' : '#991b1b'}">
             ${sa >= 0 && sa < q.opts.length ? q.opts[sa] : 'Not answered'}
           </strong>
         </div>
         ${!ok ? `<div style="font-size:12px;margin-top:3px">
           <span style="color:var(--g600)">Correct: </span>
           <strong style="color:#065f46">${q.opts[q.ans]}</strong>
         </div>` : ''}
       </div>`;
     }).join('')}`,
    `<button class="btn btn-primary" onclick="U.cm('sub-det')">Close</button>`
  );
}


/* TEACHER — Student Enrollment Management */

/**
 * Open a modal that lets a teacher enroll or unenroll students
 * in one of their subjects.
 * @param {string} sid - subject ID
 */
function showEnrollModal(sid) {
  const subj = DB.getSubjects().find(s => s.id === sid);
  if (!subj) return;

  const allStudents = DB.getUsers()
    .filter(u => u.role === 'student' && u.active)
    .sort((a, b) => a.name.localeCompare(b.name));

  const enrolledCount = subj.enrolled.length;

  const listHtml = allStudents.length === 0
    ? '<div class="empty"><div class="empty-ico">👥</div><div class="empty-t">No students registered yet</div></div>'
    : `<div style="margin-bottom:16px">
         <input id="enroll-search" type="text" class="fc"
           placeholder="🔍 Search students by name or ID…"
           oninput="filterEnrollList(this.value)" />
       </div>
       <div id="enroll-count-wrap" style="font-size:13px;color:var(--g500);margin-bottom:12px">
         <span id="enroll-count-${sid}">${enrolledCount}</span> of ${allStudents.length} students enrolled
       </div>
       <div id="enroll-list">
         ${allStudents.map(u => {
           const isIn = subj.enrolled.includes(u.id);
           return `
           <div class="enroll-row" data-name="${u.name.toLowerCase()}" data-id="${(u.idNumber||'').toLowerCase()}"
             style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--g100)">
             <div class="avatar av-stu" style="width:36px;height:36px;border-radius:10px;font-size:13px;flex-shrink:0">
               ${U.ini(u.name)}
             </div>
             <div style="flex:1;min-width:0">
               <div style="font-weight:600;font-size:14px;color:var(--g900)">${u.name}</div>
               <div style="font-size:12px;color:var(--g500)">${u.email}${u.idNumber ? ' · ID: ' + u.idNumber : ''}</div>
             </div>
             <button
               data-uid="${u.id}" data-sid="${sid}"
               class="enroll-btn ${isIn ? 'in' : 'out'}"
               onclick="toggleStudentEnroll('${sid}','${u.id}')">
               ${isIn ? '✓ Enrolled' : '+ Enroll'}
             </button>
           </div>`;
         }).join('')}
       </div>`;

  U.modal(
    'enroll-modal',
    `👥 Manage Enrollment — ${subj.name}`,
    listHtml,
    `<button class="btn btn-primary" onclick="U.cm('enroll-modal');App.render()">Done</button>`,
    'lg'
  );
}

/**
 * Filter the enrollment list by name or student ID.
 * Called from the search input inside the enrollment modal.
 * @param {string} query
 */
function filterEnrollList(query) {
  const q = query.toLowerCase().trim();
  document.querySelectorAll('.enroll-row').forEach(row => {
    const name = row.dataset.name || '';
    const id   = row.dataset.id   || '';
    row.style.display = (!q || name.includes(q) || id.includes(q)) ? '' : 'none';
  });
}

/**
 * Toggle a single student's enrollment inside the open enrollment modal.
 * Updates the DB and refreshes the button + count in-place (no modal close).
 * @param {string} sid - subject ID
 * @param {string} uid - student user ID
 */
function toggleStudentEnroll(sid, uid) {
  const subs = DB.getSubjects();
  const i    = subs.findIndex(s => s.id === sid);
  if (i < 0) return;

  const isIn = subs[i].enrolled.includes(uid);
  if (isIn) {
    subs[i].enrolled = subs[i].enrolled.filter(id => id !== uid);
  } else {
    subs[i].enrolled.push(uid);
  }
  DB.setSubjects(subs);

  const newIsIn   = !isIn;
  const student   = DB.getUsers().find(u => u.id === uid);
  const firstName = student?.name.split(' ')[0] || 'Student';

  /* Update the button in-place */
  const btn = document.querySelector(`[data-uid="${uid}"][data-sid="${sid}"]`);
  if (btn) {
    btn.className   = `enroll-btn ${newIsIn ? 'in' : 'out'}`;
    btn.textContent = newIsIn ? '✓ Enrolled' : '+ Enroll';
  }

  /* Update enrolled count text */
  const countEl = document.getElementById(`enroll-count-${sid}`);
  if (countEl) {
    const newCount = DB.getSubjects().find(s => s.id === sid)?.enrolled.length || 0;
    countEl.textContent = String(newCount);
  }

  U.toast(`${firstName} ${newIsIn ? 'enrolled ✓' : 'unenrolled'}`, newIsIn ? 'ok' : 'inf');
}


/* PROFILE — edit personal info, email, and password */

function saveProfileInfo() {
  const fname = document.getElementById('pf-fname')?.value.trim();
  const lname = document.getElementById('pf-lname')?.value.trim();
  const idnum = document.getElementById('pf-idnum')?.value.trim(); 

  if (!fname || !lname) { U.toast('First and last name are required.', 'err'); return; }

  const me  = Auth.me();
  const us  = DB.getUsers();
  const idx = us.findIndex(u => u.id === me.id);
  if (idx < 0) return;

  us[idx].name = fname + ' ' + lname;
  if (idnum !== null && idnum !== undefined) us[idx].idNumber = idnum;

  DB.setUsers(us);

  /* Refresh the session object */
  const updated = { ...me, name: us[idx].name, idNumber: us[idx].idNumber };
  sessionStorage.setItem('edu_cu', JSON.stringify(updated));

  U.toast('Profile updated successfully! ✓', 'ok');
  App.render();
}

/**
 * Save email address change.
 * Checks for duplicate emails before saving.
 */
function saveProfileEmail() {
  const email = document.getElementById('pf-email')?.value.trim();
  if (!email || !email.includes('@')) { U.toast('Please enter a valid email.', 'err'); return; }

  const me  = Auth.me();
  const us  = DB.getUsers();

  /* Check duplicate (exclude self) */
  if (us.find(u => u.email.toLowerCase() === email.toLowerCase() && u.id !== me.id)) {
    U.toast('That email is already in use by another account.', 'err');
    return;
  }

  const idx = us.findIndex(u => u.id === me.id);
  if (idx < 0) return;
  us[idx].email = email;
  DB.setUsers(us);

  const updated = { ...me, email };
  sessionStorage.setItem('edu_cu', JSON.stringify(updated));

  U.toast('Email updated successfully! ✓', 'ok');
  App.render();
}

/** Change password. */
function saveProfilePassword() {
  const current = document.getElementById('pf-cpw')?.value;
  const npw     = document.getElementById('pf-npw')?.value;
  const npw2    = document.getElementById('pf-npw2')?.value;

  if (!current) { U.toast('Please enter your current password.', 'err'); return; }

  const me  = Auth.me();
  const us  = DB.getUsers();
  const idx = us.findIndex(u => u.id === me.id);
  if (idx < 0) return;

  if (us[idx].pw !== current) { U.toast('Current password is incorrect.', 'err'); return; }
  if (!npw || npw.length < 6) { U.toast('New password must be at least 6 characters.', 'err'); return; }
  if (npw !== npw2) { U.toast('New passwords do not match.', 'err'); return; }

  us[idx].pw = npw;
  DB.setUsers(us);
  U.toast('Password changed successfully! 🔒', 'ok');

  /* Clear password fields */
  ['pf-cpw','pf-npw','pf-npw2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
}


/* PROFILE PHOTO — Upload / Remove */

/**
 * Read the selected image file as a base64 data URL and save it
 * to localStorage as this user's profile photo, then re-render.
 * @param {HTMLInputElement} input
 */
function uploadProfilePhoto(input) {
  const file = input.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    U.toast('Please select an image file (JPG, PNG, etc.).', 'err');
    return;
  }

  const reader = new FileReader();
  reader.onload = e => {
    U.setPhoto(Auth.me().id, e.target.result);
    U.toast('Profile photo updated! ✓', 'ok');
    App.render();
  };
  reader.readAsDataURL(file);
}

/** Remove the current user's profile photo (with confirmation). */
function removeProfilePhoto() {
  U.confirm(
    'Remove profile photo?',
    'Your profile photo will be removed and replaced with your initials.',
    () => {
      U.setPhoto(Auth.me().id, null);
      U.toast('Photo removed.', 'inf');
      App.render();
    },
    'Remove',
    '🖼️'
  );
}


/* TEACHER — Create / Edit / Delete Subjects */

/** create a new subject. */
function showCreateSubjectModal() {
  U.modal('sub-modal', 'Create New Subject',
    `<div class="f-group">
       <label class="f-label">Subject Name *</label>
       <input id="sm-name" type="text" class="fc" placeholder="e.g. Mathematics" />
     </div>
     <div class="f-group">
       <label class="f-label">Description</label>
       <textarea id="sm-desc" class="fc" placeholder="Brief description of the subject…" rows="3"></textarea>
     </div>`,
    `<button class="btn btn-outline" onclick="U.cm('sub-modal')">Cancel</button>
     <button class="btn btn-success" onclick="createSubject()">Create Subject</button>`
  );
}

/** Save the new subject created by the teacher. */
function createSubject() {
  const name = document.getElementById('sm-name')?.value.trim();
  const desc = document.getElementById('sm-desc')?.value.trim();

  if (!name) { U.toast('Please enter a subject name.', 'err'); return; }

  const me   = Auth.me();
  const subs = DB.getSubjects();

  subs.push({
    id:       U.uid(),
    name,
    desc:     desc || '',
    tid:      me.id,
    enrolled: [],
  });

  DB.setSubjects(subs);
  U.cm('sub-modal');
  U.toast(`Subject "${name}" created!`, 'ok');
  App.render();
}

/** Delete a subject (with confirmation) */
function deleteSubject(sid) {
  const subs = DB.getSubjects();
  const subj = subs.find(s => s.id === sid);
  if (!subj) return;

  U.confirm(
    `Delete "${subj.name}"?`,
    'All quizzes and submissions in this subject will be permanently removed.',
    () => {
      /* Remove subject */
      DB.setSubjects(DB.getSubjects().filter(s => s.id !== sid));
      /* Remove quizzes belonging to this subject */
      const remainingQids = DB.getQuizzes().filter(q => q.sid !== sid).map(q => q.id);
      DB.setQuizzes(DB.getQuizzes().filter(q => q.sid !== sid));
      /* Remove submissions for those quizzes */
      DB.setSubs(DB.getSubs().filter(r => remainingQids.includes(r.qid)));
      U.toast(`Subject "${subj.name}" deleted.`, 'ok');
      App.render();
    },
    'Delete Subject',
    '📚'
  );
}

/*  App Initialisation */
DB.seed();

if (!Auth.me()) {
  window.location.replace('login.html');
} else {
  App.render();
}
