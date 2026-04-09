const U = {

  /** Generate a short unique ID. */
  uid() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  /**
   * Format an ISO date string as "Jan 1, 2025".
   * @param {string} d
   */
  fmt(d) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
  },

  /**
   * Return up to 2 uppercase initials from a full name.
   * @param {string} name
   */
  ini(name) {
    return name.split(' ').map(p => p[0]).join('').toUpperCase().substr(0, 2);
  },


  cls(pct)  { return pct >= 80 ? 'ok' : pct >= 60 ? 'wrn' : 'err'; },

  pfcls(pct) { return pct >= 80 ? 'pf-ok' : pct >= 60 ? 'pf-wrn' : 'pf-err'; },

  avCls(role) { return role === 'admin' ? 'av-adm' : role === 'teacher' ? 'av-tch' : 'av-stu'; },

  bCls(role)  { return role === 'admin' ? 'b-adm'  : role === 'teacher' ? 'b-tch'  : 'b-stu'; },

  getPhoto(uid) { return localStorage.getItem('edu_photo_' + uid) || null; },

  /** Save (or remove) a user's profile photo in localStorage. */
  setPhoto(uid, data) {
    if (data) localStorage.setItem('edu_photo_' + uid, data);
    else localStorage.removeItem('edu_photo_' + uid);
  },

  /**
   * Return a full avatar <div> — shows the user's photo if one exists,
   * otherwise falls back to initials.
   * @param {object} user      
   * @param {string} cls       
   * @param {string} styleStr
   */
  ava(user, cls = '', styleStr = '') {
    const photo = U.getPhoto(user.id);
    return `<div class="avatar ${cls}" style="${styleStr}">
      ${photo
        ? `<img src="${photo}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit" alt="">`
        : U.ini(user.name)}
    </div>`;
  },


  toast(msg, type = 'ok') {
    const icons = { ok:'✅', err:'❌', wrn:'⚠️', inf:'ℹ️' };
    const container = document.getElementById('tc');
    if (!container) return;

    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span style="font-size:18px">${icons[type]}</span><span class="t-msg">${msg}</span>`;
    container.appendChild(el);

    // Auto-dismiss after 3 s with slide-out animation
    setTimeout(() => {
      el.style.animation = 'slideOut .3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, 3000);
  },

  confirm(title, desc, cb, btnTxt = 'Delete', icon = '🗑️') {
    document.getElementById('cdg')?.remove();

    const el = document.createElement('div');
    el.id = 'cdg';
    el.className = 'cdialog';
    el.innerHTML = `
      <div class="cbox">
        <div class="c-ico">${icon}</div>
        <div class="c-t">${title}</div>
        <div class="c-d">${desc}</div>
        <div class="c-btns">
          <button class="btn btn-outline" onclick="document.getElementById('cdg').remove()">Cancel</button>
          <button class="btn btn-danger" id="cyes">${btnTxt}</button>
        </div>
      </div>`;
    document.body.appendChild(el);

    document.getElementById('cyes').onclick = () => { el.remove(); cb(); };
  },

  modal(id, title, body, foot = '', sz = '') {
    document.getElementById(id)?.remove();

    const el = document.createElement('div');
    el.id = id;
    el.className = 'm-overlay';
    el.innerHTML = `
      <div class="modal ${sz}">
        <div class="m-head">
          <div class="m-title">${title}</div>
          <button class="m-close" onclick="U.cm('${id}')">✕</button>
        </div>
        <div class="m-body">${body}</div>
        ${foot ? `<div class="m-foot">${foot}</div>` : ''}
      </div>`;
    document.body.appendChild(el);

    // Double rAF ensures the transition plays from opacity:0
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  },

  /** Close (and remove) a modal by its element ID. */
  cm(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 200);
    }
  },
};
