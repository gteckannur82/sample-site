// Dashboard logic for dashboard.html: auth guard, task CRUD, and stats
let tasks = [];

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelectorAll(".year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  if (!db) {
    document.getElementById("config-warning").hidden = false;
    return;
  }

  // Auth guard: send visitors who are not signed in to the login page.
  const { data } = await db.auth.getSession();
  if (!data.session) {
    location.replace("login.html");
    return;
  }

  document.getElementById("user-email").textContent = data.session.user.email;

  // If the session ends in another tab or expires, leave the dashboard.
  db.auth.onAuthStateChange((event, session) => {
    if (!session) location.replace("login.html");
  });

  document.getElementById("logout-btn").addEventListener("click", async () => {
    await db.auth.signOut();
    location.replace("login.html");
  });

  setupTaskForm();
  await loadTasks();
});

function setStatus(message, kind) {
  const status = document.getElementById("task-status");
  status.textContent = message;
  status.className = "status" + (kind ? " " + kind : "");
}

async function loadTasks() {
  setStatus("Loading tasks...");
  const { data, error } = await db
    .from("tasks")
    .select("id, title, is_done, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    setStatus("Could not load tasks: " + error.message, "fail");
    return;
  }

  tasks = data;
  setStatus("");
  render();
}

function setupTaskForm() {
  const form = document.getElementById("task-form");
  const input = document.getElementById("task-title");
  const errorEl = document.getElementById("task-error");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const title = input.value.trim();

    if (title.length < 1) {
      errorEl.textContent = "Please enter a task title.";
      return;
    }
    errorEl.textContent = "";

    // user_id is filled in by the database (auth.uid()), so it isn't sent here.
    const { data, error } = await db
      .from("tasks")
      .insert({ title })
      .select("id, title, is_done, created_at")
      .single();

    if (error) {
      setStatus("Could not add task: " + error.message, "fail");
      return;
    }

    tasks.unshift(data);
    input.value = "";
    setStatus("Task added.", "success");
    render();
  });
}

async function toggleTask(task) {
  const { error } = await db.from("tasks").update({ is_done: !task.is_done }).eq("id", task.id);
  if (error) {
    setStatus("Could not update task: " + error.message, "fail");
    return;
  }
  task.is_done = !task.is_done;
  setStatus("");
  render();
}

async function deleteTask(task) {
  const { error } = await db.from("tasks").delete().eq("id", task.id);
  if (error) {
    setStatus("Could not delete task: " + error.message, "fail");
    return;
  }
  tasks = tasks.filter((t) => t.id !== task.id);
  setStatus("Task deleted.", "success");
  render();
}

function render() {
  const list = document.getElementById("task-list");
  list.replaceChildren();

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task-item" + (task.is_done ? " done" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.is_done;
    checkbox.setAttribute("aria-label", "Mark as done: " + task.title);
    checkbox.addEventListener("change", () => toggleTask(task));

    const label = document.createElement("span");
    label.className = "task-title";
    label.textContent = task.title; // textContent keeps user input safe from HTML injection

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-icon";
    remove.setAttribute("aria-label", "Delete task: " + task.title);
    remove.textContent = "Delete";
    remove.addEventListener("click", () => deleteTask(task));

    li.append(checkbox, label, remove);
    list.appendChild(li);
  });

  document.getElementById("empty-state").hidden = tasks.length > 0;

  // Stats
  const total = tasks.length;
  const done = tasks.filter((t) => t.is_done).length;
  const pending = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  document.getElementById("stat-total").textContent = total;
  document.getElementById("stat-done").textContent = done;
  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-percent").textContent = percent + "%";
  document.getElementById("progress-bar").style.width = percent + "%";
}
