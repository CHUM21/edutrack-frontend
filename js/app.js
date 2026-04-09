
const App = {
  view:      'overview',
  qFilter:   'all',
  uFilter:   'all',
  activeQid: null,
  qAnswers:  {},
  editQid:   null,
  selResQid: null,

  render() {
    const user = Auth.me();
    const app  = document.getElementById('app');


    if (!user) {
      window.location.replace('login.html');
      return;
    }

    if (user.role === 'admin') {
      app.innerHTML = Views.adminLayout(Views.adminContent());
    } else if (user.role === 'teacher') {
      app.innerHTML = Views.teacherLayout(Views.teacherContent());
    } else {
      app.innerHTML = Views.studentLayout(Views.studentContent());
    }

    this._bindNav();
    this._injectHamburger();
  },


  navigate(view, params = {}) {
    this.view = view;
    Object.assign(this, params);
    this.render();
    document.querySelector('.main')?.scrollTo(0, 0);
  },


  _injectHamburger() {
    const topbar = document.querySelector('.topbar');
    if (!topbar) return;
    const btn = document.createElement('button');
    btn.className = 'mob-ham';
    btn.setAttribute('aria-label', 'Open menu');
    btn.onclick = openSidebar;
    btn.innerHTML = '<span></span><span></span><span></span>';
    topbar.insertBefore(btn, topbar.firstChild);
  },

 
  _bindNav() {
    document.querySelectorAll('.nav-item').forEach(el => {
      el.addEventListener('click', () => {
        const v = el.dataset.view;
        if (v) App.navigate(v);
      });
    });
  },
};
