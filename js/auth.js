
const Auth = {

  /**
   * Attempt login. Returns the user object on success, null on failure.
   * @param {string} email
   * @param {string} password
   */
  login(email, password) {
    const user = DB.getUsers().find(
      u => u.email === email && u.pw === password && u.active
    );
    if (user) {
      sessionStorage.setItem('edu_cu', JSON.stringify(user));
      return user;
    }
    return null;
  },

  /** Clear session and redirect to the login page. */
  logout() {
    sessionStorage.removeItem('edu_cu');
    window.location.href = 'login.html';
  },

  /**
   * Returns the currently logged-in user object, or null if not logged in.
   * @returns {object|null}
   */
  me() {
    try { return JSON.parse(sessionStorage.getItem('edu_cu')); }
    catch { return null; }
  },
};
