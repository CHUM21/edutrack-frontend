
const DB = {

  /* --- Private helpers --- */
  _g(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch { return null; }
  },
  _s(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  /* --- Users --- */
  getUsers()   { return this._g('edu_u') || []; },
  setUsers(v)  { this._s('edu_u', v); },

  /* --- Subjects --- */
  getSubjects()  { return this._g('edu_s') || []; },
  setSubjects(v) { this._s('edu_s', v); },

  /* --- Quizzes --- */
  getQuizzes()  { return this._g('edu_q') || []; },
  setQuizzes(v) { this._s('edu_q', v); },

  /* --- Submissions (results) --- */
  getSubs()  { return this._g('edu_r') || []; },
  setSubs(v) { this._s('edu_r', v); },

  /* --- Seed check --- */
  isSeeded() { return !!this._g('edu_seed'); },


  seed() {
    if (this.isSeeded()) return;

    /* ---- Users ---- */
    this.setUsers([
      { id:'u1', name:'Alex Johnson',   email:'admin@demo.com',    pw:'admin123',   role:'admin',   createdAt:'2025-01-01', active:true },
      { id:'u2', name:'Sarah Williams', email:'teacher1@demo.com', pw:'teacher123', role:'teacher', createdAt:'2025-01-05', active:true },
      { id:'u3', name:'Michael Chen',   email:'teacher2@demo.com', pw:'teacher123', role:'teacher', createdAt:'2025-01-07', active:true },
      { id:'u4', name:'Emma Davis',     email:'student1@demo.com', pw:'student123', role:'student', createdAt:'2025-01-10', active:true },
      { id:'u5', name:'Liam Brown',     email:'student2@demo.com', pw:'student123', role:'student', createdAt:'2025-01-11', active:true },
      { id:'u6', name:'Olivia Wilson',  email:'student3@demo.com', pw:'student123', role:'student', createdAt:'2025-01-12', active:true },
      { id:'u7', name:'Noah Martinez',  email:'student4@demo.com', pw:'student123', role:'student', createdAt:'2025-01-13', active:true },
      { id:'u8', name:'Ava Anderson',   email:'student5@demo.com', pw:'student123', role:'student', createdAt:'2025-01-14', active:true },
    ]);

    /* ---- Subjects ---- */
    this.setSubjects([
      { id:'s1', name:'Mathematics',        tid:'u2', desc:'Algebra, Geometry & Calculus fundamentals', enrolled:['u4','u5','u6','u7'] },
      { id:'s2', name:'Science',            tid:'u3', desc:'Physics, Chemistry & Biology basics',       enrolled:['u4','u5','u6','u8'] },
      { id:'s3', name:'English Literature', tid:'u3', desc:'Reading, writing & literary analysis',      enrolled:['u5','u7','u8'] },
    ]);

    /* ---- Quizzes ---- */
    this.setQuizzes([
      {
        id:'q1', title:'Algebra Fundamentals', sid:'s1', tid:'u2',
        desc:'Test your knowledge of basic algebra', pass:60, active:true, created:'2025-02-01',
        qs:[
          { id:'qq1',  text:'What is x in: 2x + 4 = 12?',               type:'mcq',       opts:['x = 2','x = 4','x = 6','x = 8'],            ans:1 },
          { id:'qq2',  text:'Simplify: 3(x + 2) − 2x',                  type:'mcq',       opts:['x + 6','x + 2','5x + 6','x − 6'],           ans:0 },
          { id:'qq3',  text:'(a + b)² = a² + 2ab + b² is always true?',  type:'truefalse', opts:['True','False'],                              ans:0 },
          { id:'qq4',  text:'What is the slope of y = 3x − 7?',          type:'mcq',       opts:['7','−7','3','−3'],                           ans:2 },
          { id:'qq5',  text:'Solve for y: y / 4 = 5',                    type:'mcq',       opts:['y = 1.25','y = 9','y = 20','y = 40'],        ans:2 },
        ],
      },
      {
        id:'q2', title:'Geometry Basics', sid:'s1', tid:'u2',
        desc:'Angles, shapes and theorems', pass:70, active:false, created:'2025-02-15',
        qs:[
          { id:'qq6',  text:'Sum of interior angles in a triangle?', type:'mcq',       opts:['90°','180°','270°','360°'], ans:1 },
          { id:'qq7',  text:'A square is a rectangle.',               type:'truefalse', opts:['True','False'],             ans:0 },
          { id:'qq8',  text:'Area of a circle with radius r?',        type:'mcq',       opts:['2πr','πr²','2πr²','πd'],   ans:1 },
        ],
      },
      {
        id:'q3', title:"Physics: Forces & Motion", sid:'s2', tid:'u3',
        desc:"Newton's laws and kinematics", pass:60, active:true, created:'2025-02-10',
        qs:[
          { id:'qq9',  text:"Newton's First Law is also called?",    type:'mcq',       opts:['Law of Gravity','Law of Inertia','Law of Action-Reaction','Law of Force'], ans:1 },
          { id:'qq10', text:"F = ma represents Newton's Second Law.", type:'truefalse', opts:['True','False'],                              ans:0 },
          { id:'qq11', text:'SI unit of force?',                      type:'mcq',       opts:['Joule','Watt','Newton','Pascal'],            ans:2 },
          { id:'qq12', text:'Speed of light in vacuum ≈?',            type:'mcq',       opts:['3×10⁶ m/s','3×10⁸ m/s','3×10¹⁰ m/s','3×10⁵ m/s'], ans:1 },
        ],
      },
      {
        id:'q4', title:'English Grammar Quiz', sid:'s3', tid:'u3',
        desc:'Grammar rules and sentence structure', pass:75, active:true, created:'2025-02-20',
        qs:[
          { id:'qq13', text:'Which sentence is grammatically correct?', type:'mcq',       opts:["She don't like apples.","She doesn't likes apples.","She doesn't like apples.","She not like apples."], ans:2 },
          { id:'qq14', text:'"Their" is a possessive pronoun.',          type:'truefalse', opts:['True','False'],                    ans:0 },
          { id:'qq15', text:'Plural of "mouse" is?',                    type:'mcq',       opts:['mouses','mices','mice','mouse'],   ans:2 },
        ],
      },
    ]);

    /* ---- Submissions ---- */
    this.setSubs([
      { id:'r1', sid:'u4', qid:'q1', answers:[1,0,0,2,2], score:5, total:5, pct:100, passed:true,  date:'2025-02-10' },
      { id:'r2', sid:'u5', qid:'q1', answers:[1,0,0,2,3], score:4, total:5, pct:80,  passed:true,  date:'2025-02-11' },
      { id:'r3', sid:'u6', qid:'q1', answers:[0,0,0,2,2], score:3, total:5, pct:60,  passed:true,  date:'2025-02-11' },
      { id:'r4', sid:'u4', qid:'q3', answers:[1,0,2,1],   score:3, total:4, pct:75,  passed:true,  date:'2025-02-15' },
      { id:'r5', sid:'u8', qid:'q3', answers:[0,0,2,0],   score:2, total:4, pct:50,  passed:false, date:'2025-02-16' },
      { id:'r6', sid:'u5', qid:'q4', answers:[2,0,2],     score:3, total:3, pct:100, passed:true,  date:'2025-02-22' },
    ]);

    this._s('edu_seed', true);
  },
};
