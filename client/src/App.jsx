import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("All"); 
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState(null);

  // 1. Fetch all tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL);
      setTasks(response.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // 2. Add or Edit Task
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert("Bhai, Title daalna zaroori hai!");

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, { title, description, dueDate });
        setEditingId(null);
      } else {
        await axios.post(API_URL, { title, description, dueDate });
      }
      setTitle("");
      setDescription("");
      setDueDate("");
      fetchTasks();
    } catch (error) {
      console.error("Error saving task:", error);
    }
  };

  // 3. Toggle Complete / Incomplete
  const handleToggleComplete = async (task) => {
    try {
      await axios.put(`${API_URL}/${task.id}`, { completed: !task.completed });
      fetchTasks();
    } catch (error) {
      console.error("Error toggling task:", error);
    }
  };

  // 4. Delete Task (With confirmation prompt)
  const handleDelete = async (id) => {
    if (window.confirm("Bhai, pakka is task ko delete karna hai?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchTasks();
      } catch (error) {
        console.error("Error deleting task:", error);
      }
    }
  };

  // 5. Populate fields for editing
  const startEdit = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description);
    setDueDate(task.dueDate ? task.dueDate.substring(0, 10) : "");
  };

  // Active vs Completed counts
  const totalActive = tasks.filter((t) => !t.completed).length;
  const totalCompleted = tasks.filter((t) => t.completed).length;

  // Filter & Search Logic
  const filteredTasks = tasks
    .filter((task) => {
      if (filter === "Active") return !task.completed;
      if (filter === "Completed") return task.completed;
      return true;
    })
    .filter((task) =>
      task.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // Check if task is overdue
  const isOverdue = (task) => {
    if (!task.dueDate || task.completed) return false;
    return new Date(task.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));
  };

  return (
    <div className="app-container">
      <h2>📋 Personal Task Manager</h2>

      {/* Counts Display */}
      <div className="stats-panel">
        <span>Active Tasks: {totalActive}</span>
        <span>Completed Tasks: {totalCompleted}</span>
      </div>

      {/* Form Section */}
      <form onSubmit={handleSubmit} className="task-form">
        <h3>{editingId ? "✏️ Edit Task" : "➕ Add New Task"}</h3>
        <input
          type="text"
          placeholder="Task Title (Required)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <textarea
          placeholder="Description (Optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button type="submit" className="btn btn-success">
          {editingId ? "Update Task" : "Add Task"}
        </button>
        {editingId && (
          <button
            type="button"
            className="btn btn-danger"
            style={{ marginTop: "5px" }}
            onClick={() => {
              setEditingId(null);
              setTitle("");
              setDescription("");
              setDueDate("");
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      {/* Search Input */}
      <input
        type="text"
        className="search-bar"
        placeholder="🔍 Search tasks by title..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />

      {/* Filter Buttons */}
      <div className="filters">
        {["All", "Active", "Completed"].map((status) => (
          <button
            key={status}
            className={filter === status ? "active" : ""}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Render Tasks */}
      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">Bhai koi task nahi mila! Kuch naya add kar lo.</div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`task-item ${task.completed ? "completed" : ""} ${
                isOverdue(task) ? "overdue" : ""
              }`}
            >
              <div>
                <h3>
                  {task.title}
                  {isOverdue(task) && <span className="overdue-badge">⚠️ OVERDUE</span>}
                </h3>
                <p>{task.description}</p>
                {task.dueDate && (
                  <small>📅 Due Date: {new Date(task.dueDate).toLocaleDateString()}</small>
                )}
              </div>
              <div className="actions">
                <button
                  className="btn btn-success"
                  onClick={() => handleToggleComplete(task)}
                >
                  {task.completed ? "Mark Active" : "Complete"}
                </button>
                <button className="btn btn-edit" onClick={() => startEdit(task)}>
                  Edit
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(task.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;