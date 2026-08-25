/**
 * To-Do List Pro — Application Logic & Productivity Suite
 * Ultra-robuste, 100% autonome (fonctionne sur file:/// et web), Zéro dépendance externe
 */

(function () {
    'use strict';

    // ==========================================================================
    // INITIALISATION SÉCURISÉE
    // ==========================================================================
    window.addEventListener('DOMContentLoaded', initApp);

    function initApp() {
        // --- 1. SÉLECTEURS DU DOM AVEC VÉRIFICATION ---
        const $ = (id) => document.getElementById(id);
        const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

        const projectTabs = $('project-tabs');
        const addProjectBtn = $('add-project-btn');
        const currentListTitle = $('current-list-title');
        const currentListSubtitle = $('current-list-subtitle');

        const taskForm = $('task-form');
        const taskInput = $('task-input');
        const taskDate = $('task-date');
        const taskCategory = $('task-category');
        const taskPriority = $('task-priority');
        const voiceBtn = $('voice-btn');
        const searchInput = $('search-input');
        const taskList = $('task-list');

        const statusFilters = $('status-filters');
        const categoryFilters = $('category-filters');
        const sortUrgencyBtn = $('sort-urgency-btn');
        const printBtn = $('print-btn');

        const progressBar = $('progress-bar');
        const progressAria = $('progress-aria');
        const progressText = $('progress-text');
        const progressDetails = $('progress-details');
        const taskCounter = $('task-counter');
        const clearCompletedBtn = $('clear-completed-btn');
        const clearAllBtn = $('clear-all-btn');

        const emptyState = $('empty-state');
        const emptyIllustration = $('empty-illustration');
        const emptyTitle = $('empty-title');
        const emptySubtitle = $('empty-subtitle');

        const themeToggle = $('theme-toggle');
        const pwaInstallBtn = $('pwa-install-btn');
        const pomodoroBtn = $('pomodoro-btn');
        const pomodoroTimerBadge = $('pomodoro-timer-badge');
        const statsBtn = $('stats-btn');
        const streakCounterBadge = $('streak-counter-badge');
        const dataBtn = $('data-btn');
        const notifyBtn = $('notify-btn');
        const shortcutsBtn = $('shortcuts-btn');
        const toast = $('toast');

        const pomodoroModal = $('pomodoro-modal');
        const statsModal = $('stats-modal');
        const dataModal = $('data-modal');
        const shortcutsModal = $('shortcuts-modal');

        const pomoTime = $('pomo-time');
        const pomoTaskName = $('pomo-task-name');
        const pomoStartBtn = $('pomo-start-btn');
        const pomoResetBtn = $('pomo-reset-btn');

        const exportJsonBtn = $('export-json-btn');
        const exportCsvBtn = $('export-csv-btn');
        const exportMdBtn = $('export-md-btn');
        const importFileInput = $('import-file-input');
        const importStatus = $('import-status');

        // --- 2. ÉTAT DE L'APPLICATION AVEC VALIDATION RIGOUREUSE ---
        let state = loadAppDataSafe();
        let currentStatusFilter = 'all'; // 'all' | 'active' | 'completed'
        let currentCategoryFilter = 'all'; // 'all' | 'Travail' | 'Personnel' | 'Urgent'
        let currentSearchQuery = '';

        let pomodoroState = {
            mode: 'work',
            duration: 25 * 60,
            timeLeft: 25 * 60,
            isRunning: false,
            timerInterval: null
        };

        let deferredInstallPrompt = null;

        // --- 3. DÉMARRAGE DES SOUS-SYSTÈMES ---
        initTheme();
        initPWA();
        updateStreaks();
        renderAll();

        // ==========================================================================
        // GESTION DES DONNÉES (LOCALSTORAGE SÉCURISÉ)
        // ==========================================================================
        function loadAppDataSafe() {
            try {
                const saved = localStorage.getItem('todo_pro_suite_v2');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed && Array.isArray(parsed.lists) && parsed.lists.length > 0) {
                        // Assainissement des données
                        parsed.lists.forEach((l) => {
                            if (!Array.isArray(l.tasks)) l.tasks = [];
                            l.tasks.forEach((t) => {
                                if (!Array.isArray(t.subtasks)) t.subtasks = [];
                                if (typeof t.completed !== 'boolean') t.completed = false;
                                if (!t.priority) t.priority = 'medium';
                                if (!t.category) t.category = 'Travail';
                            });
                        });
                        if (!parsed.stats) parsed.stats = { streakDays: 0, lastActiveDate: '', totalCompleted: 0, history: {} };
                        return parsed;
                    }
                }

                // Données de démonstration initiales conviviales
                const initialTasks = [
                    {
                        id: 1,
                        text: 'Découvrir les fonctionnalités de To-Do Pro ✨',
                        date: new Date().toISOString().split('T')[0],
                        category: 'Travail',
                        priority: 'high',
                        completed: false,
                        subtasks: [
                            { id: 101, text: 'Tester la saisie vocale 🎙️', completed: false },
                            { id: 102, text: 'Lancer une session Pomodoro 🍅', completed: false },
                            { id: 103, text: 'Basculer le thème sombre 🌙', completed: false }
                        ],
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: 2,
                        text: 'Faire une pause café et planifier ma semaine ☕',
                        date: '',
                        category: 'Personnel',
                        priority: 'medium',
                        completed: false,
                        subtasks: [],
                        createdAt: new Date().toISOString()
                    }
                ];

                return {
                    activeListId: 'default',
                    lists: [
                        { id: 'default', name: 'Général', icon: '📝', tasks: initialTasks },
                        { id: 'work', name: 'Travail', icon: '💼', tasks: [] },
                        { id: 'personal', name: 'Personnel', icon: '🏠', tasks: [] }
                    ],
                    stats: {
                        streakDays: 1,
                        lastActiveDate: new Date().toISOString().split('T')[0],
                        totalCompleted: 0,
                        history: {}
                    }
                };
            } catch (err) {
                console.warn('Erreur chargement LocalStorage:', err);
                return {
                    activeListId: 'default',
                    lists: [{ id: 'default', name: 'Général', icon: '📝', tasks: [] }],
                    stats: { streakDays: 0, lastActiveDate: '', totalCompleted: 0, history: {} }
                };
            }
        }

        function saveAppDataSafe() {
            try {
                localStorage.setItem('todo_pro_suite_v2', JSON.stringify(state));
            } catch (err) {
                console.error('Erreur sauvegarde LocalStorage:', err);
            }
        }

        function getActiveList() {
            let list = state.lists.find((l) => l.id === state.activeListId);
            if (!list) {
                list = state.lists[0];
                if (!list) {
                    list = { id: 'default', name: 'Général', icon: '📝', tasks: [] };
                    state.lists = [list];
                }
                state.activeListId = list.id;
            }
            if (!Array.isArray(list.tasks)) list.tasks = [];
            return list;
        }

        // ==========================================================================
        // AJOUT DE TÂCHE
        // ==========================================================================
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const text = taskInput ? taskInput.value.trim() : '';
                if (!text) return;

                const currentList = getActiveList();
                const newTask = {
                    id: Date.now(),
                    text: text,
                    date: (taskDate && taskDate.value) ? taskDate.value : '',
                    category: (taskCategory && taskCategory.value) ? taskCategory.value : 'Travail',
                    priority: (taskPriority && taskPriority.value) ? taskPriority.value : 'medium',
                    completed: false,
                    subtasks: [],
                    createdAt: new Date().toISOString()
                };

                currentList.tasks.unshift(newTask);
                saveAppDataSafe();
                renderTasks();
                renderProjectTabs();

                if (taskInput) {
                    taskInput.value = '';
                    taskInput.focus();
                }
                if (taskDate) taskDate.value = '';
                showToast('Tâche ajoutée avec succès !');
            });
        }

        // ==========================================================================
        // PROJETS ET NAVIGATION
        // ==========================================================================
        if (projectTabs) {
            projectTabs.addEventListener('click', (e) => {
                const deleteBtn = e.target.closest('.delete-list-btn');
                if (deleteBtn) {
                    e.stopPropagation();
                    const tab = deleteBtn.closest('.project-tab-btn');
                    if (!tab) return;
                    const listId = tab.dataset.listId;
                    if (listId === 'default') {
                        showToast('La liste principale ne peut être supprimée.');
                        return;
                    }
                    const toDelete = state.lists.find((l) => l.id === listId);
                    if (confirm(`Supprimer la liste "${toDelete ? toDelete.name : ''}" et toutes ses tâches ?`)) {
                        state.lists = state.lists.filter((l) => l.id !== listId);
                        state.activeListId = 'default';
                        saveAppDataSafe();
                        renderAll();
                        showToast('Liste supprimée.');
                    }
                    return;
                }

                const btn = e.target.closest('.project-tab-btn');
                if (btn) {
                    state.activeListId = btn.dataset.listId;
                    saveAppDataSafe();
                    renderAll();
                }
            });
        }

        if (addProjectBtn) {
            addProjectBtn.addEventListener('click', () => {
                const name = prompt('Nom de votre nouvelle liste (ex: Projets, Santé, Voyages) :');
                if (!name || !name.trim()) return;

                const emojis = ['🎯', '💼', '🏠', '🚀', '📚', '🛒', '💡', '✈️', '⚡', '🏋️', '🎨'];
                const icon = emojis[Math.floor(Math.random() * emojis.length)];

                const newList = {
                    id: 'list_' + Date.now(),
                    name: name.trim(),
                    icon: icon,
                    tasks: []
                };

                state.lists.push(newList);
                state.activeListId = newList.id;
                saveAppDataSafe();
                renderAll();
                showToast(`Liste "${newList.name}" créée !`);
            });
        }

        // ==========================================================================
        // FILTRES ET TRI
        // ==========================================================================
        if (statusFilters) {
            statusFilters.addEventListener('click', (e) => {
                const btn = e.target.closest('.filter-btn');
                if (!btn) return;

                $$('.filter-btn', statusFilters).forEach((b) => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                currentStatusFilter = btn.dataset.filter || 'all';
                renderTasks();
            });
        }

        if (categoryFilters) {
            categoryFilters.addEventListener('click', (e) => {
                const btn = e.target.closest('.tag-filter-btn');
                if (!btn) return;

                $$('.tag-filter-btn', categoryFilters).forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                currentCategoryFilter = btn.dataset.category || 'all';
                renderTasks();
            });
        }

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                currentSearchQuery = e.target.value.toLowerCase().trim();
                renderTasks();
            });
        }

        if (sortUrgencyBtn) {
            sortUrgencyBtn.addEventListener('click', () => {
                const currentList = getActiveList();
                const prioWeight = { high: 0, medium: 1, low: 2 };

                currentList.tasks.sort((a, b) => {
                    if (a.completed !== b.completed) return a.completed ? 1 : -1;

                    const pDiff = (prioWeight[a.priority] ?? 1) - (prioWeight[b.priority] ?? 1);
                    if (pDiff !== 0) return pDiff;

                    if (a.date && b.date) return new Date(a.date) - new Date(b.date);
                    if (a.date && !b.date) return -1;
                    if (!a.date && b.date) return 1;

                    return 0;
                });

                saveAppDataSafe();
                renderTasks();
                showToast('Tâches classées par priorité et date !');
            });
        }

        if (printBtn) {
            printBtn.addEventListener('click', () => window.print());
        }

        // ==========================================================================
        // DÉLÉGATION D'ÉVÉNEMENTS SUR LA LISTE DE TÂCHES
        // ==========================================================================
        if (taskList) {
            // Changement d'état des cases à cocher (Change Event)
            taskList.addEventListener('change', (e) => {
                const item = e.target.closest('.task-item');
                if (!item) return;
                const taskId = parseInt(item.dataset.id, 10);
                const currentList = getActiveList();
                const task = currentList.tasks.find((t) => t.id === taskId);
                if (!task) return;

                // Case à cocher principale
                if (e.target.classList.contains('task-checkbox')) {
                    task.completed = e.target.checked;
                    if (task.completed) {
                        launchConfetti();
                        recordDailyStreak();
                        const allDone = currentList.tasks.length > 0 && currentList.tasks.every((t) => t.completed);
                        if (allDone) setTimeout(launchMegaCelebration, 350);
                    }
                    saveAppDataSafe();
                    renderTasks();
                    renderProjectTabs();
                }
                // Case à cocher de sous-tâche
                else if (e.target.classList.contains('subtask-checkbox')) {
                    const subId = parseInt(e.target.dataset.subId, 10);
                    const sub = task.subtasks.find((s) => s.id === subId);
                    if (sub) {
                        sub.completed = e.target.checked;
                        saveAppDataSafe();
                        renderTasks();
                        renderProjectTabs();
                    }
                }
            });

            // Actions au clic (Suppression, Édition, Pomodoro, Déplier)
            taskList.addEventListener('click', (e) => {
                const item = e.target.closest('.task-item');
                if (!item) return;
                const taskId = parseInt(item.dataset.id, 10);
                const currentList = getActiveList();
                const task = currentList.tasks.find((t) => t.id === taskId);
                if (!task) return;

                // Supprimer la tâche
                if (e.target.closest('.btn-delete')) {
                    item.classList.add('slide-out');
                    setTimeout(() => {
                        currentList.tasks = currentList.tasks.filter((t) => t.id !== taskId);
                        saveAppDataSafe();
                        renderAll();
                    }, 240);
                }
                // Modifier le texte
                else if (e.target.closest('.btn-edit')) {
                    startInlineEditing(item, task);
                }
                // Définir comme cible Pomodoro
                else if (e.target.closest('.btn-pomo-task')) {
                    if (pomoTaskName) pomoTaskName.textContent = '🎯 Focus sur : ' + task.text;
                    openModal(pomodoroModal);
                }
                // Basculer l'affichage des sous-tâches
                else if (e.target.closest('.btn-toggle-subtasks')) {
                    const container = item.querySelector('.subtasks-container');
                    if (container) {
                        container.classList.toggle('hidden');
                        if (!container.classList.contains('hidden')) {
                            const subInput = container.querySelector('.add-subtask-input');
                            if (subInput) subInput.focus();
                        }
                    }
                }
                // Supprimer une sous-tâche
                else if (e.target.closest('.subtask-delete-btn')) {
                    const subId = parseInt(e.target.closest('.subtask-delete-btn').dataset.subId, 10);
                    task.subtasks = task.subtasks.filter((s) => s.id !== subId);
                    saveAppDataSafe();
                    renderTasks();
                    renderProjectTabs();
                }
            });

            // Double-clic sur le texte pour éditer
            taskList.addEventListener('dblclick', (e) => {
                if (e.target.classList.contains('task-text')) {
                    const item = e.target.closest('.task-item');
                    if (!item) return;
                    const taskId = parseInt(item.dataset.id, 10);
                    const task = getActiveList().tasks.find((t) => t.id === taskId);
                    if (task) startInlineEditing(item, task);
                }
            });

            // Soumission de sous-tâche
            taskList.addEventListener('submit', (e) => {
                if (e.target.classList.contains('add-subtask-form')) {
                    e.preventDefault();
                    const input = e.target.querySelector('.add-subtask-input');
                    const text = input ? input.value.trim() : '';
                    if (!text) return;

                    const item = e.target.closest('.task-item');
                    if (!item) return;
                    const taskId = parseInt(item.dataset.id, 10);
                    const task = getActiveList().tasks.find((t) => t.id === taskId);
                    if (task) {
                        if (!Array.isArray(task.subtasks)) task.subtasks = [];
                        task.subtasks.push({
                            id: Date.now(),
                            text: text,
                            completed: false
                        });
                        saveAppDataSafe();
                        renderTasks();
                        renderProjectTabs();
                    }
                }
            });
        }

        // ==========================================================================
        // NETTOYAGE & VIDAGE
        // ==========================================================================
        if (clearCompletedBtn) {
            clearCompletedBtn.addEventListener('click', () => {
                const currentList = getActiveList();
                currentList.tasks = currentList.tasks.filter((t) => !t.completed);
                saveAppDataSafe();
                renderAll();
                showToast('Tâches terminées nettoyées !');
            });
        }

        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                const currentList = getActiveList();
                if (currentList.tasks.length === 0) return;
                if (confirm(`Vider entièrement la liste "${currentList.name}" ?`)) {
                    currentList.tasks = [];
                    saveAppDataSafe();
                    renderAll();
                    showToast('Liste vidée.');
                }
            });
        }

        // ==========================================================================
        // SAISIE VOCALE (SPEECH-TO-TEXT)
        // ==========================================================================
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRec && voiceBtn) {
            let recognition = null;
            try {
                recognition = new SpeechRec();
                recognition.lang = 'fr-FR';
                recognition.continuous = false;

                recognition.onstart = () => {
                    voiceBtn.classList.add('listening');
                    showToast('🎙️ Dictée active : parlez...');
                };

                recognition.onresult = (ev) => {
                    const phrase = ev.results[0][0].transcript;
                    if (taskInput) {
                        taskInput.value = phrase;
                        taskInput.focus();
                    }
                    voiceBtn.classList.remove('listening');
                    showToast(`Dicté : "${phrase}"`);
                };

                recognition.onerror = () => {
                    voiceBtn.classList.remove('listening');
                    showToast('Dictée vocale indisponible ou annulée.');
                };

                recognition.onend = () => {
                    voiceBtn.classList.remove('listening');
                };

                voiceBtn.addEventListener('click', () => {
                    try {
                        recognition.start();
                    } catch {
                        recognition.stop();
                    }
                });
            } catch {
                voiceBtn.style.display = 'none';
            }
        } else if (voiceBtn) {
            voiceBtn.style.opacity = '0.4';
            voiceBtn.title = 'Reconnaissance vocale non supportée par ce navigateur';
        }

        // ==========================================================================
        // DRAG & DROP DES TÂCHES
        // ==========================================================================
        if (taskList) {
            taskList.addEventListener('dragstart', (e) => {
                const item = e.target.closest('.task-item');
                if (!item) return;
                item.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });

            taskList.addEventListener('dragend', (e) => {
                const item = e.target.closest('.task-item');
                if (item) item.classList.remove('dragging');
                syncDOMOrderToState();
            });

            taskList.addEventListener('dragover', (e) => {
                e.preventDefault();
                const dragging = document.querySelector('.dragging');
                if (!dragging) return;

                const siblings = $$('.task-item:not(.dragging)', taskList);
                const nextSibling = siblings.find((sibling) => {
                    const box = sibling.getBoundingClientRect();
                    return e.clientY - box.top - box.height / 2 < 0;
                });

                taskList.insertBefore(dragging, nextSibling || null);
            });
        }

        function syncDOMOrderToState() {
            const domIds = $$('.task-item', taskList).map((li) => parseInt(li.dataset.id, 10));
            const currentList = getActiveList();
            currentList.tasks.sort((a, b) => {
                const idxA = domIds.indexOf(a.id);
                const idxB = domIds.indexOf(b.id);
                if (idxA === -1 || idxB === -1) return 0;
                return idxA - idxB;
            });
            saveAppDataSafe();
        }

        // ==========================================================================
        // ÉDITION INLINE
        // ==========================================================================
        function startInlineEditing(itemElement, task) {
            if (task.completed) return;
            const textSpan = itemElement.querySelector('.task-text');
            if (!textSpan) return;

            const oldText = task.text;
            const input = document.createElement('input');
            input.type = 'text';
            input.value = oldText;
            input.className = 'inline-edit-input';
            input.setAttribute('aria-label', 'Modifier le texte de la tâche');

            textSpan.replaceWith(input);
            input.focus();
            input.select();

            let finished = false;
            const finish = (save) => {
                if (finished) return;
                finished = true;
                const newText = input.value.trim();
                if (save && newText && newText !== oldText) {
                    task.text = newText;
                    saveAppDataSafe();
                }
                renderTasks();
            };

            input.addEventListener('blur', () => finish(true));
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    finish(true);
                } else if (e.key === 'Escape') {
                    finish(false);
                }
            });
        }

        // ==========================================================================
        // MINUTEUR POMODORO
        // ==========================================================================
        if (pomodoroBtn) pomodoroBtn.addEventListener('click', () => openModal(pomodoroModal));

        $$('.pomo-mode-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                $$('.pomo-mode-btn').forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');

                const mode = btn.dataset.mode;
                pomodoroState.mode = mode;
                if (mode === 'work') pomodoroState.duration = 25 * 60;
                else if (mode === 'shortBreak') pomodoroState.duration = 5 * 60;
                else if (mode === 'longBreak') pomodoroState.duration = 15 * 60;

                resetPomodoro();
            });
        });

        if (pomoStartBtn) {
            pomoStartBtn.addEventListener('click', () => {
                if (pomodoroState.isRunning) pausePomodoro();
                else startPomodoro();
            });
        }

        if (pomoResetBtn) pomoResetBtn.addEventListener('click', resetPomodoro);

        function startPomodoro() {
            pomodoroState.isRunning = true;
            if (pomoStartBtn) pomoStartBtn.textContent = 'Pause';
            if (pomodoroBtn) pomodoroBtn.classList.add('active');

            pomodoroState.timerInterval = setInterval(() => {
                if (pomodoroState.timeLeft > 0) {
                    pomodoroState.timeLeft--;
                    updatePomodoroDisplay();
                } else {
                    finishPomodoro();
                }
            }, 1000);
        }

        function pausePomodoro() {
            pomodoroState.isRunning = false;
            if (pomoStartBtn) pomoStartBtn.textContent = 'Reprendre';
            clearInterval(pomodoroState.timerInterval);
        }

        function resetPomodoro() {
            pausePomodoro();
            pomodoroState.timeLeft = pomodoroState.duration;
            if (pomoStartBtn) pomoStartBtn.textContent = 'Démarrer';
            if (pomodoroBtn) pomodoroBtn.classList.remove('active');
            updatePomodoroDisplay();
        }

        function finishPomodoro() {
            pausePomodoro();
            playChimeSound();
            launchMegaCelebration();
            showToast('🍅 Session Pomodoro terminée ! Prenez une pause.');
            resetPomodoro();
        }

        function updatePomodoroDisplay() {
            const m = Math.floor(pomodoroState.timeLeft / 60);
            const s = pomodoroState.timeLeft % 60;
            const str = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
            if (pomoTime) pomoTime.textContent = str;
            if (pomodoroTimerBadge) pomodoroTimerBadge.textContent = str;
        }

        function playChimeSound() {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = new AudioCtx();
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
                gain.gain.setValueAtTime(0.3, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 0.8);
            } catch {
                // Ignore audio restriction
            }
        }

        // ==========================================================================
        // STATISTIQUES & STREAKS
        // ==========================================================================
        if (statsBtn) {
            statsBtn.addEventListener('click', () => {
                renderStatsView();
                openModal(statsModal);
            });
        }

        function updateStreaks() {
            const today = getTodayStr();
            const last = state.stats.lastActiveDate;
            if (last && last !== today) {
                const diffDays = Math.round((new Date(today) - new Date(last)) / (1000 * 60 * 60 * 24));
                if (diffDays > 1) state.stats.streakDays = 0;
            }
            if (streakCounterBadge) streakCounterBadge.textContent = (state.stats.streakDays || 0) + ' j';
            saveAppDataSafe();
        }

        function recordDailyStreak() {
            const today = getTodayStr();
            state.stats.totalCompleted = (state.stats.totalCompleted || 0) + 1;
            if (!state.stats.history) state.stats.history = {};
            state.stats.history[today] = (state.stats.history[today] || 0) + 1;

            if (state.stats.lastActiveDate !== today) {
                state.stats.streakDays = (state.stats.streakDays || 0) + 1;
                state.stats.lastActiveDate = today;
            }
            if (streakCounterBadge) streakCounterBadge.textContent = (state.stats.streakDays || 0) + ' j';
            saveAppDataSafe();
        }

        function renderStatsView() {
            const statStreak = $('stat-streak');
            const statTotal = $('stat-total-completed');
            const statRate = $('stat-completion-rate');
            const barsContainer = $('streak-bars-container');

            if (statStreak) statStreak.textContent = (state.stats.streakDays || 0) + ' 🔥';
            if (statTotal) statTotal.textContent = state.stats.totalCompleted || 0;

            let totalTasks = 0;
            state.lists.forEach((l) => totalTasks += l.tasks.length);
            const totalDone = state.stats.totalCompleted || 0;
            const rate = (totalTasks + totalDone === 0) ? 100 : Math.round((totalDone / (totalTasks + totalDone)) * 100);
            if (statRate) statRate.textContent = rate + '%';

            if (barsContainer) {
                barsContainer.innerHTML = '';
                const history = state.stats.history || {};
                const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
                const now = new Date();

                for (let i = 6; i >= 0; i--) {
                    const d = new Date();
                    d.setDate(now.getDate() - i);
                    const dStr = d.toISOString().split('T')[0];
                    const count = history[dStr] || 0;
                    const maxVal = Math.max(...Object.values(history), 4);
                    const heightPct = Math.min(100, Math.round((count / maxVal) * 80) + 10);

                    const col = document.createElement('div');
                    col.className = 'streak-bar-col';
                    col.innerHTML = `
                        <div class="streak-bar-fill" style="height: ${count > 0 ? heightPct : 6}px;" title="${count} tâche(s) faite(s)"></div>
                        <span class="streak-bar-day">${days[d.getDay()]}</span>
                    `;
                    barsContainer.appendChild(col);
                }
            }
        }

        function getTodayStr() {
            return new Date().toISOString().split('T')[0];
        }

        // ==========================================================================
        // SAUVEGARDE, EXPORT & IMPORT
        // ==========================================================================
        if (dataBtn) dataBtn.addEventListener('click', () => openModal(dataModal));

        if (exportJsonBtn) {
            exportJsonBtn.addEventListener('click', () => {
                const data = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
                triggerDownload(data, `todo_pro_${getTodayStr()}.json`);
                showToast('Sauvegarde JSON téléchargée !');
            });
        }

        if (exportCsvBtn) {
            exportCsvBtn.addEventListener('click', () => {
                let csv = "Liste,Tâche,Date,Catégorie,Priorité,Statut\n";
                state.lists.forEach((list) => {
                    list.tasks.forEach((t) => {
                        const status = t.completed ? "Complétée" : "Active";
                        const safeText = '"' + t.text.replace(/"/g, '""') + '"';
                        csv += `"${list.name}",${safeText},"${t.date || ''}","${t.category}","${t.priority}","${status}"\n`;
                    });
                });
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                triggerDownload(URL.createObjectURL(blob), `todo_pro_${getTodayStr()}.csv`);
                showToast('Export CSV prêt !');
            });
        }

        if (exportMdBtn) {
            exportMdBtn.addEventListener('click', () => {
                let md = `# 📝 To-Do List Pro — Export (${getTodayStr()})\n\n`;
                state.lists.forEach((list) => {
                    md += `## ${list.icon} ${list.name}\n\n`;
                    if (list.tasks.length === 0) {
                        md += `*Aucune tâche*\n\n`;
                    } else {
                        list.tasks.forEach((t) => {
                            const check = t.completed ? '[x]' : '[ ]';
                            const date = t.date ? ` (📅 ${t.date})` : '';
                            md += `- ${check} **${t.text}** [${t.category}]${date}\n`;
                            (t.subtasks || []).forEach((s) => {
                                md += `  - ${s.completed ? '[x]' : '[ ]'} ${s.text}\n`;
                            });
                        });
                        md += `\n`;
                    }
                });
                const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
                triggerDownload(URL.createObjectURL(blob), `todo_pro_${getTodayStr()}.md`);
                showToast('Export Markdown téléchargé !');
            });
        }

        if (importFileInput) {
            importFileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (!file) return;

                const reader = new FileReader();
                reader.onload = (ev) => {
                    try {
                        const imported = JSON.parse(ev.target.result);
                        if (imported && Array.isArray(imported.lists) && imported.lists.length > 0) {
                            state = imported;
                            saveAppDataSafe();
                            renderAll();
                            if (importStatus) {
                                importStatus.textContent = '✅ Données restaurées avec succès !';
                                importStatus.style.color = 'var(--success-color)';
                            }
                            showToast('Données importées avec succès !');
                        } else {
                            throw new Error('Format invalide');
                        }
                    } catch {
                        if (importStatus) {
                            importStatus.textContent = '❌ Fichier invalide. Veuillez fournir un JSON valide.';
                            importStatus.style.color = 'var(--danger-color)';
                        }
                    }
                };
                reader.readAsText(file);
            });
        }

        function triggerDownload(url, filename) {
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }

        // ==========================================================================
        // NOTIFICATIONS WEB
        // ==========================================================================
        if (notifyBtn) {
            notifyBtn.addEventListener('click', () => {
                if (!('Notification' in window)) {
                    showToast('Notifications non supportées par ce navigateur.');
                    return;
                }
                try {
                    Notification.requestPermission().then((perm) => {
                        if (perm === 'granted') {
                            notifyBtn.classList.add('active');
                            showToast('🔔 Notifications d\'échéance activées !');
                            checkDueTasks();
                        } else {
                            showToast('Notifications non autorisées.');
                        }
                    });
                } catch {
                    showToast('Impossible d\'activer les notifications ici.');
                }
            });
        }

        function checkDueTasks() {
            try {
                if ('Notification' in window && Notification.permission === 'granted') {
                    if (notifyBtn) notifyBtn.classList.add('active');
                    const today = getTodayStr();
                    let count = 0;
                    state.lists.forEach((l) => {
                        l.tasks.forEach((t) => {
                            if (!t.completed && t.date === today) count++;
                        });
                    });
                    if (count > 0) {
                        new Notification('To-Do List Pro ⏰', {
                            body: `Vous avez ${count} tâche(s) à réaliser aujourd'hui !`,
                            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏰</text></svg>'
                        });
                    }
                }
            } catch {
                // Ignore restrictions
            }
        }

        // ==========================================================================
        // RACCOURCIS CLAVIER GLOBAUX
        // ==========================================================================
        if (shortcutsBtn) shortcutsBtn.addEventListener('click', () => openModal(shortcutsModal));

        document.addEventListener('keydown', (e) => {
            const tag = document.activeElement ? document.activeElement.tagName : '';
            const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

            if (e.key === 'Escape') {
                closeAllModals();
            } else if (!isTyping) {
                if (e.key === '/') {
                    e.preventDefault();
                    if (searchInput) searchInput.focus();
                } else if (e.key.toLowerCase() === 'n') {
                    e.preventDefault();
                    if (taskInput) taskInput.focus();
                } else if (e.key.toLowerCase() === 'p') {
                    e.preventDefault();
                    toggleModal(pomodoroModal);
                } else if (e.key.toLowerCase() === 's') {
                    e.preventDefault();
                    renderStatsView();
                    toggleModal(statsModal);
                } else if (e.key === '?') {
                    e.preventDefault();
                    toggleModal(shortcutsModal);
                }
            }
        });

        // ==========================================================================
        // GESTION DES MODALES
        // ==========================================================================
        $$('.modal-close-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const modalId = btn.dataset.close;
                const modal = $(modalId);
                if (modal) closeModal(modal);
            });
        });

        $$('.modal-overlay').forEach((modal) => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeModal(modal);
            });
        });

        function openModal(modal) {
            if (modal) modal.classList.remove('hidden');
        }

        function closeModal(modal) {
            if (modal) modal.classList.add('hidden');
        }

        function toggleModal(modal) {
            if (!modal) return;
            if (modal.classList.contains('hidden')) openModal(modal);
            else closeModal(modal);
        }

        function closeAllModals() {
            $$('.modal-overlay').forEach((m) => m.classList.add('hidden'));
        }

        // ==========================================================================
        // GESTION DU THÈME & PWA
        // ==========================================================================
        function initTheme() {
            try {
                const saved = localStorage.getItem('todo_theme');
                const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.setAttribute('data-theme', saved || (sysDark ? 'dark' : 'light'));
            } catch {
                document.documentElement.setAttribute('data-theme', 'light');
            }
        }

        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || 'light';
                const next = current === 'dark' ? 'light' : 'dark';
                document.documentElement.setAttribute('data-theme', next);
                try {
                    localStorage.setItem('todo_theme', next);
                } catch { }
            });
        }

        function initPWA() {
            // N'activer le service worker que sur protocole HTTP/HTTPS pour éviter les SecurityError en local file://
            if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
                navigator.serviceWorker.register('./sw.js').catch(() => { });
            }

            window.addEventListener('beforeinstallprompt', (e) => {
                e.preventDefault();
                deferredInstallPrompt = e;
                if (pwaInstallBtn) pwaInstallBtn.classList.remove('hidden');
            });

            if (pwaInstallBtn) {
                pwaInstallBtn.addEventListener('click', () => {
                    if (deferredInstallPrompt) {
                        deferredInstallPrompt.prompt();
                        deferredInstallPrompt.userChoice.then((choice) => {
                            if (choice.outcome === 'accepted') {
                                pwaInstallBtn.classList.add('hidden');
                            }
                            deferredInstallPrompt = null;
                        });
                    }
                });
            }
        }

        // ==========================================================================
        // CONFETTIS (AVEC REPLI PUR VANILLA JS)
        // ==========================================================================
        function launchConfetti() {
            if (typeof window.confetti === 'function') {
                window.confetti({
                    particleCount: 50,
                    spread: 60,
                    origin: { y: 0.75 },
                    colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6']
                });
            }
        }

        function launchMegaCelebration() {
            if (typeof window.confetti === 'function') {
                window.confetti({
                    particleCount: 120,
                    spread: 100,
                    origin: { y: 0.6 }
                });
            }
        }

        function showToast(msg) {
            if (!toast) return;
            toast.textContent = msg;
            toast.classList.remove('hidden');
            clearTimeout(toast._timer);
            toast._timer = setTimeout(() => toast.classList.add('hidden'), 2600);
        }

        // ==========================================================================
        // RENDU DE L'INTERFACE
        // ==========================================================================
        function renderAll() {
            renderProjectTabs();
            renderTasks();
        }

        function renderProjectTabs() {
            if (!projectTabs) return;
            projectTabs.innerHTML = '';

            state.lists.forEach((list) => {
                const activeTasks = (list.tasks || []).filter((t) => !t.completed).length;
                const btn = document.createElement('button');
                btn.className = 'project-tab-btn ' + (list.id === state.activeListId ? 'active' : '');
                btn.dataset.listId = list.id;

                const isCustom = list.id !== 'default';
                const deleteIcon = isCustom ? '<span class="delete-list-btn" title="Supprimer la liste">✕</span>' : '';

                btn.innerHTML = `
                    <span>${list.icon}</span>
                    <span>${escapeHTML(list.name)}</span>
                    <span class="project-badge">${activeTasks}</span>
                    ${deleteIcon}
                `;
                projectTabs.appendChild(btn);
            });

            const active = getActiveList();
            if (currentListTitle) currentListTitle.textContent = `${active.icon} ${active.name}`;
        }

        function renderTasks() {
            if (!taskList) return;
            taskList.innerHTML = '';
            const currentList = getActiveList();
            let tasks = currentList.tasks || [];

            // Filtrage par Statut
            if (currentStatusFilter === 'active') tasks = tasks.filter((t) => !t.completed);
            else if (currentStatusFilter === 'completed') tasks = tasks.filter((t) => t.completed);

            // Filtrage par Catégorie
            if (currentCategoryFilter !== 'all') tasks = tasks.filter((t) => t.category === currentCategoryFilter);

            // Recherche en direct
            if (currentSearchQuery) {
                tasks = tasks.filter((t) => (t.text || '').toLowerCase().includes(currentSearchQuery));
            }

            // Gestion de l'Empty State
            if (emptyState) {
                if (tasks.length === 0) {
                    emptyState.classList.remove('hidden');
                    renderEmptyStateText();
                } else {
                    emptyState.classList.add('hidden');
                }
            }

            // Construction du DOM des tâches
            tasks.forEach((task) => {
                const li = document.createElement('li');
                li.className = 'task-item ' + (task.completed ? 'completed' : '');
                li.dataset.id = task.id;
                li.draggable = true;

                const catNormalized = (task.category || 'travail').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                const catClass = 'tag-' + catNormalized;
                const dueInfo = getDueStatus(task.date);
                const dueHTML = dueInfo ? `<span class="due-badge ${dueInfo.class}">${dueInfo.text}</span>` : '';

                const prioLabels = { high: '🔴 Haute', medium: '🟡 Moyenne', low: '🟢 Basse' };
                const prioClass = 'prio-' + (task.priority || 'medium');

                const subtasks = task.subtasks || [];
                const subDone = subtasks.filter((s) => s.completed).length;
                const subTotal = subtasks.length;
                const subPct = subTotal === 0 ? 0 : Math.round((subDone / subTotal) * 100);

                const subItemsHTML = subtasks.map((s) => `
                    <div class="subtask-item ${s.completed ? 'completed' : ''}">
                        <div class="subtask-left">
                            <input type="checkbox" class="subtask-checkbox" data-sub-id="${s.id}" ${s.completed ? 'checked' : ''} aria-label="Compléter la sous-étape">
                            <span>${escapeHTML(s.text)}</span>
                        </div>
                        <button class="subtask-delete-btn" data-sub-id="${s.id}" title="Supprimer la sous-étape">✕</button>
                    </div>
                `).join('');

                const subtasksHTML = `
                    <div class="subtasks-container ${subTotal === 0 ? 'hidden' : ''}">
                        ${subTotal > 0 ? `
                            <div class="subtasks-header">
                                <span>Checklist (${subDone}/${subTotal})</span>
                                <div class="subtasks-progress-bar">
                                    <div class="subtasks-progress-fill" style="width: ${subPct}%"></div>
                                </div>
                            </div>
                        ` : ''}
                        <div class="subtasks-list">
                            ${subItemsHTML}
                        </div>
                        <form class="add-subtask-form">
                            <input type="text" class="add-subtask-input" placeholder="+ Ajouter une sous-étape..." autocomplete="off">
                            <button type="submit" class="add-subtask-btn">Ajouter</button>
                        </form>
                    </div>
                `;

                li.innerHTML = `
                    <div class="task-header-row">
                        <span class="drag-handle" title="Glisser pour réorganiser" aria-hidden="true">⋮⋮</span>

                        <div class="task-main">
                            <label class="custom-checkbox-label" title="${task.completed ? 'Marquer active' : 'Marquer terminée'}">
                                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Compléter ${escapeHTML(task.text)}">
                                <span class="checkbox-visual">
                                    <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                </span>
                            </label>

                            <div class="task-content">
                                <span class="task-text" title="Double-cliquez pour modifier">${escapeHTML(task.text)}</span>
                                <div class="task-meta">
                                    <span class="prio-indicator ${prioClass}">${prioLabels[task.priority || 'medium']}</span>
                                    <span class="tag-badge ${catClass}">${getCategoryEmoji(task.category)} ${escapeHTML(task.category)}</span>
                                    ${dueHTML}
                                </div>
                            </div>
                        </div>

                        <div class="task-actions">
                            <button class="action-btn btn-pomo-task" title="Focus Pomodoro" aria-label="Pomodoro">🍅</button>
                            <button class="action-btn btn-toggle-subtasks" title="Checklist" aria-label="Sous-tâches">
                                📋 <span class="subtask-count-pill">${subTotal > 0 ? subDone + '/' + subTotal : '+'}</span>
                            </button>
                            <button class="action-btn btn-edit" title="Modifier" aria-label="Modifier">✏️</button>
                            <button class="action-btn btn-delete" title="Supprimer" aria-label="Supprimer">🗑️</button>
                        </div>
                    </div>

                    ${subtasksHTML}
                `;

                taskList.appendChild(li);
            });

            updateProgressMetrics();
        }

        function renderEmptyStateText() {
            let title = "Votre journée est libre ! ☀️";
            let subtitle = "Profitez de votre temps libre ou ajoutez un nouvel objectif.";

            if (currentSearchQuery) {
                title = `Aucun résultat pour "${escapeHTML(currentSearchQuery)}"`;
                subtitle = "Essayez un autre mot-clé ou réinitialisez la recherche.";
            } else if (getActiveList().tasks.length > 0) {
                if (currentStatusFilter === 'active') {
                    title = "Toutes les tâches sont faites ! 🎉";
                    subtitle = "Vous avez accompli toutes vos tâches actives. Bravo !";
                } else if (currentStatusFilter === 'completed') {
                    title = "Aucune tâche terminée pour l'instant 📋";
                    subtitle = "Cochez une tâche pour la voir apparaître ici.";
                } else if (currentCategoryFilter !== 'all') {
                    title = `Aucune tâche sous le tag "${currentCategoryFilter}"`;
                    subtitle = "Ajoutez une nouvelle tâche avec cette catégorie pour la voir ici.";
                }
            }

            if (emptyTitle) emptyTitle.textContent = title;
            if (emptySubtitle) emptySubtitle.textContent = subtitle;

            if (emptyIllustration) {
                emptyIllustration.innerHTML = `
                    <svg viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="100" cy="75" r="50" fill="var(--primary-light)" />
                        <path d="M60 105h80a8 8 0 0 0 8-8V65H52v32a8 8 0 0 0 8 8z" fill="var(--primary-color)" opacity="0.85" />
                        <path d="M148 72h10a8 8 0 0 1 8 8v4a8 8 0 0 1-8 8h-10V72z" stroke="var(--primary-color)" stroke-width="4" stroke-linecap="round" />
                        <circle cx="150" cy="38" r="12" fill="var(--warning-color)" opacity="0.9" />
                    </svg>
                `;
            }
        }

        function updateProgressMetrics() {
            const currentList = getActiveList();
            const total = currentList.tasks.length;
            const completed = currentList.tasks.filter((t) => t.completed).length;
            const active = total - completed;

            if (taskCounter) {
                taskCounter.textContent = `${active} tâche${active !== 1 ? 's' : ''} restante${active !== 1 ? 's' : ''}`;
            }

            if (clearCompletedBtn) clearCompletedBtn.classList.toggle('hidden', completed === 0);
            if (clearAllBtn) clearAllBtn.classList.toggle('hidden', total === 0);

            const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
            if (progressBar) progressBar.style.width = `${pct}%`;
            if (progressAria) progressAria.setAttribute('aria-valuenow', pct.toString());
            if (progressText) progressText.textContent = `${pct}% complété`;
            if (progressDetails) progressDetails.textContent = `${completed} sur ${total} tâche${total !== 1 ? 's' : ''} terminée${completed !== 1 ? 's' : ''}`;
        }

        function getDueStatus(dateStr) {
            if (!dateStr) return null;
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const dueDate = new Date(dateStr + 'T00:00:00');
            const diffTime = dueDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const formatted = dueDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

            if (diffDays < 0) return { text: `⚠️ En retard (${formatted})`, class: 'overdue' };
            if (diffDays === 0) return { text: `⚡ Aujourd'hui`, class: 'today' };
            if (diffDays === 1) return { text: `⏳ Demain`, class: 'soon' };
            return { text: `📅 ${formatted}`, class: 'normal' };
        }

        function getCategoryEmoji(category) {
            switch (category) {
                case 'Travail': return '💼';
                case 'Personnel': return '🏠';
                case 'Urgent': return '⚠️';
                default: return '🏷️';
            }
        }

        function escapeHTML(str) {
            if (!str) return '';
            return String(str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }
    }
})();