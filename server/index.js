const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = path.join(__dirname, "data", "tasks.json");

//  JSON file se data read karne ke liye
const readTasks = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, "utf8");
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
};

//  JSON file me data write karne ke liye
const writeTasks = (tasks) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), "utf8");
};


app.get("/api/tasks", (req, res) => {
    const tasks = readTasks();
    // Sorted by creation date (newest first)
    const sortedTasks = tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedTasks);
});


app.post("/api/tasks", (req, res) => {
    const { title, description, dueDate } = req.body;
    
    
    if (!title || title.trim() === "") {
        return res.status(400).json({ error: "Title is required" });
    }

    const tasks = readTasks();
    const newTask = {
        id: Date.now().toString(), 
        title,
        description: description || "",
        dueDate: dueDate || null,
        completed: false,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    writeTasks(tasks);
    res.status(201).json(newTask);
});

app.put("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    const { title, description, dueDate, completed } = req.body;
    
    let tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === id);

    if (taskIndex === -1) {
        return res.status(404).json({ error: "Task not found" });
    }

    if (title !== undefined) tasks[taskIndex].title = title;
    if (description !== undefined) tasks[taskIndex].description = description;
    if (dueDate !== undefined) tasks[taskIndex].dueDate = dueDate;
    if (completed !== undefined) tasks[taskIndex].completed = completed;

    writeTasks(tasks);
    res.json(tasks[taskIndex]);
});

// 4. DELETE: Task delete karna 
app.delete("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    let tasks = readTasks();
    
    const taskExists = tasks.some(t => t.id === id);
    if (!taskExists) {
        return res.status(404).json({ error: "Task not found" });
    }

    tasks = tasks.filter(t => t.id !== id);
    writeTasks(tasks);
    res.json({ message: "Task deleted successfully" });
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    
    const dir = path.join(__dirname, "data");
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir);
    }
});