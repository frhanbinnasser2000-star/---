// مكتبة sqlite للمتصفح عبر sql.js
// في الهاتف يمكن استخدام مكتبة sql.js لتجربة SQLite في JS

let db;

// تحميل قاعدة البيانات أو إنشاء جديدة
function initDB() {
  db = new SQL.Database();
  // إنشاء جدول المستخدمين (إذا لم يكن موجود)
  db.run(`CREATE TABLE IF NOT EXISTS Users(
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    password TEXT,
    full_name TEXT,
    role TEXT,
    department TEXT
  )`);

  // مثال: إضافة بعض المستخدمين
  db.run(`INSERT INTO Users (username,password,full_name,role,department) VALUES
    ('admin','1234','مدير الموقع','مدير','كل الأقسام'),
    ('sh1','abcd','مسؤول الشؤون الإدارية','مسؤول الشؤون الإدارية','الشؤون الإدارية'),
    ('tu1','abcd','مسؤول شؤون التوظيف','مسؤول شؤون التوظيف','شؤون التوظيف'),
    ('co1','abcd','مسؤول شؤون الدورات','مسؤول شؤون الدورات','شؤون الدورات')`);
}

// التحقق من تسجيل الدخول
function login(username, password) {
  const stmt = db.prepare("SELECT * FROM Users WHERE username = ? AND password = ?");
  stmt.bind([username,password]);
  if(stmt.step()) {
    const user = stmt.getAsObject();
    stmt.free();
    return user; // يرجع بيانات المستخدم
  } else {
    stmt.free();
    return null; // اسم مستخدم أو كلمة مرور خاطئة
  }
}

// اختبار الوظائف
initDB();
------------------------------------------
<script src="sql-wasm.js"></script> <!-- مكتبة sql.js -->
<script src="db.js"></script>
<script>
document.getElementById('loginForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  const user = login(username,password);
  if(user) {
    // حفظ بيانات المستخدم في LocalStorage
    localStorage.setItem('currentUser', JSON.stringify(user));
    // تحويله للصفحة الرئيسية
    window.location.href = 'index.html';
  } else {
    document.getElementById('message').innerText = 'اسم المستخدم أو كلمة المرور خاطئة';
  }
});
</script>
------------------------------------------
<!DOCTYPE html>
<html lang="ar">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>نماذج الشؤون الإدارية</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="content-area">
  <h2>نموذج تعبئة جديد</h2>
  <form id="formForm">
    <label>عنوان النموذج:</label>
    <input type="text" id="title" required>
    <label>محتوى النموذج:</label>
    <textarea id="content" rows="5" required></textarea>
    <button type="submit">إرسال النموذج</button>
  </form>
  <p id="formMessage"></p>
</div>
<script src="db.js"></script>
<script>
document.getElementById('formForm').addEventListener('submit', function(e){
  e.preventDefault();
  const user = JSON.parse(localStorage.getItem('currentUser'));
  const title = document.getElementById('title').value;
  const content = document.getElementById('content').value;
  const created_at = new Date().toLocaleString();

  // حفظ النموذج في SQLite
  db.run("INSERT INTO Forms (title, department, created_by, content, created_at) VALUES (?,?,?,?,?)",
         [title, user.department, user.full_name, content, created_at]);

  document.getElementById('formMessage').innerText = 'تم إرسال النموذج بنجاح!';
});
</script>
</body>
</html>
------------------------------------------
<!DOCTYPE html>
<html lang="ar">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>القرارات الإدارية</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="content-area">
  <h2>رفع قرار جديد</h2>
  <form id="decisionForm">
    <label>عنوان القرار:</label>
    <input type="text" id="title" required>
    <label>المحتوى/ملف القرار:</label>
    <textarea id="content" rows="5" required></textarea>
    <button type="submit">إرسال القرار</button>
  </form>
  <p id="decisionMessage"></p>

  <h3>القرارات السابقة:</h3>
  <ul id="decisionList"></ul>
</div>
<script src="db.js"></script>
<script>
const user = JSON.parse(localStorage.getItem('currentUser'));

function loadDecisions() {
  const stmt = db.prepare("SELECT * FROM Decisions WHERE department=?");
  stmt.bind([user.department]);
  const list = document.getElementById('decisionList');
  list.innerHTML = '';
  while(stmt.step()){
    const d = stmt.getAsObject();
    const li = document.createElement('li');
    li.innerText = d.title + ' - ' + d.uploaded_by + ' (' + d.created_at + ')';
    list.appendChild(li);
  }
  stmt.free();
}
loadDecisions();

document.getElementById('decisionForm').addEventListener('submit', function(e){
  e.preventDefault();
  const title = document.getElementById('title').value;
  const content = document.getElementById('content').value;
  const created_at = new Date().toLocaleString();

  db.run("INSERT INTO Decisions (title, department, uploaded_by, file_path, created_at) VALUES (?,?,?,?,?)",
         [title, user.department, user.full_name, content, created_at]);

  document.getElementById('decisionMessage').innerText = 'تم رفع القرار بنجاح!';
  loadDecisions();
});
</script>
</body>
</html>
------------------------------------------
function showNotification(message) {
  const notif = document.createElement('div');
  notif.className = 'notification';
  notif.innerText = message;
  document.body.appendChild(notif);
  setTimeout(()=> notif.remove(), 4000);
}

// مثال: عند إضافة نموذج
showNotification('تم إرسال النموذج بنجاح!');
------------------------------------------
.notification {
  position: fixed;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  background: #0D47A1;
  color: white;
  padding: 10px 20px;
  border-radius: 5px;
  z-index: 1000;
}
------------------------------------------