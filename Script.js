// Select the task form and its input fields
const taskForm = document.getElementById("task-form");

const taskTitle = document.getElementById("task-title");
const dueDate = document.getElementById("due-date");
const subject = document.getElementById("subject");
const priority = document.getElementById("priority");

//filter element
const statusFilter = document.getElementById("status-filter");
const subjectFilter = document.getElementById("subject-filter");

// Select the task list and empty-state message
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");

//EDIT BUTTON
const cancelEditButton = document.getElementById("cancel-edit");
const submitButton = taskForm.querySelector('button[type="submit"]');

// Store all study tasks
let tasks = [];

let editingTask = null;


// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem("studyTasks");

    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}


// Display tasks on the webpage
function renderTasks() {
    // Clear the current task list
    taskList.innerHTML = "";

   // Get the selected filter values
    const selectedStatus = statusFilter.value;
    const selectedSubject = subjectFilter.value.toLowerCase();

    // Filter tasks based on status and subject (FILTEREDTASKS DECLARATION)
    const filteredTasks = tasks.filter(function(task) {
        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "pending" && !task.completed) ||
            (selectedStatus === "completed" && task.completed);

        const matchesSubject =
            task.subject.toLowerCase().includes(selectedSubject);

        return matchesStatus && matchesSubject;
    });


    //Check filteredTasks.length for em[ty state]
    if (filteredTasks.length > 0) {
        emptyState.style.display = "none";
    } else {
        emptyState.style.display = "block";

        if (tasks.length === 0) {
            emptyState.textContent = "No study tasks yet. Add your first task!";
        } else {
            emptyState.textContent = "No tasks match your current filters. Try changing your filters.";
        }
    }

    // Display only the matching tasks (Loop through filteredTasks to create cards)
    filteredTasks.forEach(function(task) {

        // Create a new list item
        const li = document.createElement("li");

        // Add a CSS class to the list item
        li.classList.add("task-card");

        // Create the task title
        const title = document.createElement("h3");
        title.textContent = task.title;

        // Apply completed styling when the task is finished
        if (task.completed) {
            li.classList.add("completed");
        }

        // Create a completion checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // Update task completion status
        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;

            saveTasks();

            renderTasks();
        });

        // Create the subject
        const subjectText = document.createElement("p");
        subjectText.textContent = "Subject: " + task.subject;

        // Create the due date
        const dateText = document.createElement("p");
        dateText.textContent = "Due: " + task.date;

        // Create the priority
        const priorityText = document.createElement("p");
        priorityText.textContent = "Priority: " + task.priority;

        // Create an edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        // Load the task into the form when clicked
        editButton.addEventListener("click", function() {
            taskTitle.value = task.title;
            dueDate.value = task.date;
            subject.value = task.subject;
            priority.value = task.priority;

            editingTask = task;

            submitButton.textContent = "Save Changes";
            cancelEditButton.hidden = false;
        });

        // Create a delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        // Remove the task when clicked
        deleteButton.addEventListener("click", function() {
           
            const confirmed = confirm("Are you sure you want to delete this task?");
            
            if (confirmed) {

                 // Reset editing if the deleted task is currently being edited
                if (editingTask === task) {
                    editingTask = null;
                    taskForm.reset();
                    submitButton.textContent = "Add Task";
                    cancelEditButton.hidden = true;
                }

                //Remove task    
                tasks = tasks.filter(function(currentTask) {
                    return currentTask !== task;
                });
            


                saveTasks();

                renderTasks();

            }
        });

        // Add all elements to the task card
        li.appendChild(checkbox);
        li.appendChild(title);
        li.appendChild(subjectText);
        li.appendChild(dateText);
        li.appendChild(priorityText);
        li.appendChild(editButton);
        li.appendChild(deleteButton);

        // Add the task card to the task list
        taskList.appendChild(li);
    });
}



// Listen for form submissions
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    // Get the values entered by the user
    const title = taskTitle.value;
    const date = dueDate.value;
    const taskSubject = subject.value;
    const taskPriority = priority.value;

    if (editingTask) {
        // Update the existing task
        editingTask.title = title;
        editingTask.date = date;
        editingTask.subject = taskSubject;
        editingTask.priority = taskPriority;

        editingTask = null;

        saveTasks();

    } else {
        // Create a new task
        const newTask = {
            title: title,
            date: date,
            subject: taskSubject,
            priority: taskPriority,
            completed: false
        };


        tasks.push(newTask);

        saveTasks();
    }

    taskForm.reset();
    renderTasks();
});

// Update the task list when filters change
statusFilter.addEventListener("change", renderTasks);
subjectFilter.addEventListener("input", renderTasks);

// Cancel editing
cancelEditButton.addEventListener("click", function() {
    editingTask = null;

    taskForm.reset();

    submitButton.textContent = "Add Task";
    cancelEditButton.hidden = true;
});


// Load saved tasks and display them
loadTasks();
renderTasks();
