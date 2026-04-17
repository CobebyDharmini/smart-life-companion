// Smart Daily Life Companion - JavaScript

// DOM Elements
const themeToggle = document.getElementById('theme-toggle');
const moodButtons = document.querySelectorAll('.mood-btn');
const moodMessage = document.getElementById('mood-message');
const taskInput = document.getElementById('task-input');
const addTaskBtn = document.getElementById('add-task-btn');
const taskList = document.getElementById('task-list');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const suggestionDiv = document.getElementById('suggestion');
const newQuoteBtn = document.getElementById('new-quote-btn');
const quoteDiv = document.getElementById('quote');

// Data Storage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentMood = localStorage.getItem('currentMood') || null;

// Motivational Quotes
const quotes = [
    "The only way to do great work is to love what you do. – Steve Jobs",
    "Believe you can and you're halfway there. – Theodore Roosevelt",
    "The future belongs to those who believe in the beauty of their dreams. – Eleanor Roosevelt",
    "You miss 100% of the shots you don't take. – Wayne Gretzky",
    "The best way to predict the future is to create it. – Peter Drucker",
    "Don't watch the clock; do what it does. Keep going. – Sam Levenson",
    "The only limit to our realization of tomorrow will be our doubts of today. – Franklin D. Roosevelt",
    "Your time is limited, so don't waste it living someone else's life. – Steve Jobs"
];

// Mood Suggestions
const moodSuggestions = {
    happy: [
        "Great mood! Why not share your happiness with someone?",
        "Feeling good? Try learning something new today!",
        "Happiness is contagious. Spread some joy!"
    ],
    productive: [
        "You're on fire! Keep up the momentum!",
        "Productive day? Reward yourself with a break soon.",
        "Efficiency is key. You're doing amazing!"
    ],
    stressed: [
        "Take a deep breath. Everything will be okay.",
        "Stressed? Try a 5-minute meditation or walk outside.",
        "Remember: This too shall pass. You've got this!"
    ],
    tired: [
        "Rest is important. Consider a short nap or early bedtime.",
        "Tired? Hydrate and take it easy today.",
        "Listen to your body. Rest when you need it."
    ],
    neutral: [
        "A balanced day. How about trying something new?",
        "Neutral mood? Reflect on what could make you happier.",
        "Every day is a new opportunity. Make it count!"
    ]
};

// Initialize App
function init() {
    loadTheme();
    loadMood();
    renderTasks();
    updateProgress();
    updateSuggestion();
    loadQuote();
}

// Theme Toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
});

function loadTheme() {
    const theme = localStorage.getItem('theme');
    if (theme === 'dark') {
        document.body.classList.add('dark');
        themeToggle.textContent = '☀️';
    } else {
        themeToggle.textContent = '🌙';
    }
}

// Mood Tracker
moodButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const mood = btn.dataset.mood;
        setMood(mood);
        moodButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        updateSuggestion();
        playSound('click');
    });
});

function setMood(mood) {
    currentMood = mood;
    localStorage.setItem('currentMood', mood);

    // Change background based on mood
    const gradients = {
        happy: 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)',
        productive: 'linear-gradient(135deg, #32CD32 0%, #228B22 100%)',
        stressed: 'linear-gradient(135deg, #87CEEB 0%, #4682B4 100%)',
        tired: 'linear-gradient(135deg, #DDA0DD 0%, #BA55D3 100%)',
        neutral: 'linear-gradient(135deg, #F0F8FF 0%, #B0C4DE 100%)'
    };

    document.body.style.background = gradients[mood];

    // Show mood message
    const messages = {
        happy: "🌟 You're radiating positivity! Keep that smile!",
        productive: "💪 You're crushing it today! Stay focused!",
        stressed: "🧘 Take a moment to breathe. You've got this.",
        tired: "😴 Rest is productive too. Take care of yourself.",
        neutral: "🤔 A calm day ahead. Make it meaningful."
    };

    moodMessage.textContent = messages[mood];
    moodMessage.style.opacity = '1';
}

function loadMood() {
    if (currentMood) {
        const activeBtn = document.querySelector(`[data-mood="${currentMood}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
            setMood(currentMood);
        }
    }
}

// Task Management
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

function addTask() {
    const text = taskInput.value.trim();
    if (text) {
        const task = {
            id: Date.now(),
            text: text,
            completed: false
        };
        tasks.push(task);
        saveTasks();
        renderTasks();
        updateProgress();
        taskInput.value = '';
        playSound('add');
    }
}

function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
            <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
            <div class="task-actions">
                <button class="edit-btn" data-id="${task.id}">✏️</button>
                <button class="delete-btn" data-id="${task.id}">🗑️</button>
            </div>
        `;
        taskList.appendChild(li);
    });

    // Add event listeners
    document.querySelectorAll('.task-checkbox').forEach(cb => {
        cb.addEventListener('change', toggleTask);
    });
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', editTask);
    });
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', deleteTask);
    });
}

function toggleTask(e) {
    const id = parseInt(e.target.dataset.id);
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = e.target.checked;
        saveTasks();
        updateProgress();
        renderTasks();
        playSound('complete');
    }
}

function editTask(e) {
    const id = parseInt(e.target.dataset.id);
    const task = tasks.find(t => t.id === id);
    if (task) {
        const newText = prompt('Edit task:', task.text);
        if (newText && newText.trim()) {
            task.text = newText.trim();
            saveTasks();
            renderTasks();
        }
    }
}

function deleteTask(e) {
    const id = parseInt(e.target.dataset.id);
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
    updateProgress();
    playSound('delete');
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Progress Tracker
function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `${percentage}% Complete`;

    // Animate progress bar
    progressFill.style.transition = 'width 0.5s ease';
}

// Suggestion Box
function updateSuggestion() {
    if (currentMood && moodSuggestions[currentMood]) {
        const suggestions = moodSuggestions[currentMood];
        const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
        suggestionDiv.textContent = randomSuggestion;
    } else {
        suggestionDiv.textContent = "Set your mood to get personalized suggestions!";
    }
}

// Motivational Quotes
newQuoteBtn.addEventListener('click', () => {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteDiv.textContent = `"${randomQuote}"`;
    playSound('quote');
});

function loadQuote() {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    quoteDiv.textContent = `"${randomQuote}"`;
}

// Sound Effects (subtle)
function playSound(type) {
    // Using Web Audio API for subtle sounds
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        const frequencies = {
            click: 800,
            add: 600,
            complete: 1000,
            delete: 400,
            quote: 700
        };

        oscillator.frequency.setValueAtTime(frequencies[type] || 600, audioContext.currentTime);
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Silently fail if Web Audio API is not supported
    }
}

// Initialize the app
init();