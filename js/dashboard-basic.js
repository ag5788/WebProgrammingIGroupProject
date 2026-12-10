import {loadTasks, saveTasks} from "../../js/storage.js";

let tasks = [];
let taskFilter = "all";
//calculates project statistics
function getStats() {
    let total = tasks.length;
    let done = 0;
    let rate = 0;

    for (let task of tasks) 
    {
        if (task.completed) 
        {
            done++;
        }
    }

    let todo = total - done;

    if (total > 0) 
    {
        rate = Math.round((done / total) * 100);
    }

    return {
        total,
        done,
        todo,
        rate
    };
}

// display project summary 
function renderSummary(s) {
    document.getElementById("stat-total").textContent = s.total;
    document.getElementById("stat-todo").textContent = s.todo;
    document.getElementById("stat-done").textContent = s.done;
    document.getElementById("activity-total").textContent = s.total;
    document.getElementById("activity-rate").textContent = s.rate + "%";
}


//diplay the bar graph 
function renderChart(s) {
    //starting with hegiht of zero 
    let pending = 0;
    let completed = 0;

    if (s.total > 0) 
    {
        pending = (s.todo / s.total) * 120;
        completed = (s.done / s.total) * 120;
    }
    //change height 
    document.getElementById("pending-bar").style.height = pending + "px";
    document.getElementById("completed-bar").style.height = completed + "px";
}

//user input displayed as text and not HTML code 
function escapeHtml(text) {
    const span = document.createElement("span");
    span.textContent = text;
    return span.innerHTML;
}

//diplsy and filter tasks
function renderTaskList(s) {
    document.getElementById("count-all").textContent = s.total;
    document.getElementById("count-todo").textContent = s.todo;
    document.getElementById("count-done").textContent = s.done;

    const buttons = document.querySelectorAll(".filters [data-filter]");
    //the loop checks which button matches the current fulter and 
    // and adds the CSS class active     
    for (let button of buttons) 
    {
        if (button.dataset.filter === taskFilter) 
        {
            button.classList.add("active");
        } 
        else 
        {
            button.classList.remove("active");
        }
    }

    const clearButton = document.getElementById("clear-search");

    if (taskFilter === "all") 
    {
        clearButton.classList.add("invisible");
    } 
    else 
    {
        clearButton.classList.remove("invisible");
    }

    //filter the tasks
    let html = "";

    for (let task of tasks) 
    {
        let showTask = false;
        if (taskFilter === "all") 
        {
            showTask = true;
        }
        else if(taskFilter === "todo" && !task.completed) 
        {
            showTask = true;
        }
        else if(taskFilter === "done" && task.cpleted)
        {
            showTask = true;
        }
        if(showTask)
        {

            html += `
                <div class="task ${task.completed ? "completed" : ""}">
                    <div class="title">${escapeHtml(task.title)}</div>
                    <div class="description">${escapeHtml(task.description || "")}</div>
                    <div class="priority">Priority: ${escapeHtml(String(task.priority))}</div>
                    ${task.due ? `<div class="due">Due: ${escapeHtml(task.due.toLocaleString())}</div>` : ""}
                    <button onclick='deleteTask(${JSON.stringify(task.id)})'>X</button>
                    <button onclick='toggleTask(${JSON.stringify(task.id)})'>
                        ${task.completed ? "Un-Complete" : "Complete"}
                    </button>
                </div>
            `;
        }
    }

    if (html === "") 
    {
        html = '<p class="empty">No tasks available.</p>';
    }

    document.getElementById("task-list").innerHTML = html;
}

window.toggleTask = (id) => {
    for (let task of tasks) 
    {
        if (task.id === id) 
        {
            task.completed = !task.completed;
            break;
        }
    }

    saveTasks(tasks);
    render();
}

window.deleteTask = (id) => {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks(tasks);
    render();
}

function render() {
    const s = getStats();

    renderSummary(s);
    renderChart(s);
    renderTaskList(s);
}

function reload() {
    tasks = loadTasks();
    render();
}

const navButtons = document.querySelectorAll("button.nav-btn");

for (let button of navButtons) {
    button.onclick = () => {
        for (let b of navButtons) 
        {
            b.classList.remove("active");
        }

        button.classList.add("active");

        if (button.dataset.view === "dashboard") 
        {
            document.getElementById("view-dashboard").hidden = false;
            document.getElementById("view-tasks").hidden = true;
        } 
        else 
        {
            document.getElementById("view-dashboard").hidden = true;
            document.getElementById("view-tasks").hidden = false;
        }
    };
}

const filterButtons = document.querySelectorAll(".filters [data-filter]");

for (let button of filterButtons) {
    button.onclick = () => {
        taskFilter = button.dataset.filter;
        render();
    };
}

document.getElementById("clear-search").onclick = () => {
    taskFilter = "all";
    render();
};

window.addEventListener("storage", reload);
window.addEventListener("pageshow", reload);

reload();