import {loadTasks, saveTasks} from "./storage.js";


// I, Aiden, am using JSDoc for type definitions here.
// I prefer TypeScript, but I assume that wouldn't be allowed for this class.
/**
 * In-memory representation of tasks
 * @typedef {Object} Task
 * @property {string} id - The internal ID of the task
 * @property {string} title - The title of the task
 * @property {string} [description] - The description of the task
 * @property {Date} [due] - The timestamp of the due date of the task
 * @property {number} priority - The priority of the task
 * @property {boolean} completed - If the task is marked completed or not
 */

/**
 * @type {Task[]}
 */
let tasks = [];

/**
 * The ID of the task currently being edited, if any
 * @type {string | null}
 */
let editing = null;
let filter = "";

/**
 * @type {"due" | "priority"}
 */
let sort = "due";

const clearSearchButton = document.getElementById("clear-search");

/**
 * Renders the tasks to the UI
 */
function renderTasks() {
    if(sort === "due") tasks.sort((a, b) => (b.due?.getTime() ?? 0) - (a.due?.getTime() ?? 0));
    if(sort === "priority") tasks.sort((a, b) => b.priority - a.priority);
    clearSearchButton.className = filter ? "" : "invisible";
    let html = "";
    for (let task of tasks) {
        if(
            filter &&
            !(task.title.toLowerCase().includes(filter) || task.description?.toLowerCase().includes(filter))
        ) continue;
        if(task.id === editing) {
            html += `
            <div class="task editing">
                <input type="text" name="edit-title" placeholder="Task title" value="${escapeAttribute(task.title)}" required>
                <input type="text" name="edit-description" placeholder="Task description" value="${escapeAttribute(task.description || "")}">
                <input type="datetime-local" name="edit-due" value="${task.due ? toDateTimeLocal(task.due) : ""}">
                <input type="number" name="edit-priority" min="1" max="5" value="${task.priority}">
                <button class="save" onclick='saveEdit()'>Save</button>
                <button class="cancel" onclick='cancelEdit()'>Cancel</button>
            </div>
            `;
            continue;
        }
        html += `
        <div class="task ${task.completed ? 'completed' : ''}">
            <div class="title">${escapeHtml(task.title)}</div>
            <div class="description">${escapeHtml(task.description || "")}</div>
            <div class="priority">Priority: ${escapeHtml(task.priority+"")}</div>
            ${task.due ? `<div class="due">Due: ${escapeHtml(task.due.toLocaleString())}</div>` : ''}
            <button class="delete" onclick='deleteTask(${JSON.stringify(task.id)})'>X</button>
            <button class="edit" onclick='editTask(${JSON.stringify(task.id)})'>Edit</button>
            <button class="delete" onclick='completed(${JSON.stringify(task.id)}, ${!task.completed})'>
                ${task.completed ? "Un-Complete" : "Complete"}
            </button>
        </div>
        `;
    }
    document.getElementById("tasks").innerHTML = html;
}

/**
 * @param {string} id
 */
window.deleteTask = (id) => {
    if(editing === id) editing = null;
    tasks = tasks.filter(task => task.id !== id);
    saveTasks(tasks);
    renderTasks();
}

/**
 * @param {string} id
 */
window.editTask = (id) => {
    editing = id;
    renderTasks();
}

window.cancelEdit = () => {
    editing = null;
    renderTasks();
}

window.saveEdit = () => {
    const index = tasks.findIndex(task => task.id === editing);
    if(index === -1) return;

    const title = document.getElementsByName("edit-title")[0];
    const description = document.getElementsByName("edit-description")[0];
    const due = document.getElementsByName("edit-due")[0];
    const priority = document.getElementsByName("edit-priority")[0];

    if(!title.value) return;

    tasks[index] = {
        ...tasks[index],
        title: title.value,
        description: description.value || undefined,
        due: (due.value && new Date(due.value)) || undefined,
        priority: Number(priority.value),
    }

    editing = null;
    saveTasks(tasks);
    renderTasks();
}

window.completed = (id, completed) => {
    const index = tasks.findIndex(task => task.id === id);
    if(index === -1) return;
    tasks[index].completed = completed;
    saveTasks(tasks);
    renderTasks();
}

/**
 * @param {string} dirty
 * @return {string} clean
 */
function escapeHtml(dirty) {
    const span = document.createElement("span");
    span.innerText = dirty;
    return span.innerHTML;
}

/**
 * @param {string} dirty
 * @return {string} clean
 */
function escapeAttribute(dirty) {
    return escapeHtml(dirty).replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

/**
 * @param {Date} date
 * @return {string} the date formatted for a datetime-local input
 */
function toDateTimeLocal(date) {
    const pad = n => n.toString().padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

document.getElementById("create-task").onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementsByName("title")[0];
    const description = document.getElementsByName("description")[0];
    const due = document.getElementsByName("due")[0];
    const priority = document.getElementsByName("priority")[0];

    const id = Date.now().toString(36);

    /**
     * @type {Task}
     */
    const newTask = {
        id,
        title: title.value,
        description: description.value || undefined,
        due: (due.value && new Date(due.value)) || undefined,
        priority: Number(priority.value),
        completed: false,
    }

    tasks.push(newTask);
    saveTasks(tasks);
    renderTasks();

    title.value = "";
    description.value = "";
    due.value = "";
    priority.value = "1";
}

let filterDebounce;
document.getElementById("search").oninput = e => {
    if(filterDebounce) clearTimeout(filterDebounce);
    filterDebounce = setTimeout(() => {
        filter = e.target.value?.toLowerCase() || "";
        renderTasks();
    }, 150);
}

document.getElementById("sort").onchange = e => {
    sort = e.target.value;
    renderTasks();
}

clearSearchButton.onclick = e => {
    document.getElementById("search").value = "";
    filter = "";
    renderTasks();
}

// firefox likes to restore the value, so read it when we start
sort = document.getElementById("sort").value;
filter = document.getElementById("search").value?.toLowerCase() || "";


tasks = loadTasks();
renderTasks();