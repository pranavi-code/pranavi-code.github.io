// Application state
let currentStep = 1;
let completedSteps = new Set();
let terminalHistory = [];
let isDeploying = false;

// Steps data
const steps = [
    {
        id: 1,
        title: "Create GitHub Repository",
        description: "Set up a new repository for your portfolio website",
        commands: [],
        tips: "Repository name should be yourusername.github.io for automatic deployment"
    },
    {
        id: 2,
        title: "Clone Repository",
        description: "Download repository to your local machine",
        commands: ["git clone https://github.com/username/username.github.io.git"],
        tips: "This creates a local copy of your repository"
    },
    {
        id: 3,
        title: "Add Website Files",
        description: "Copy your HTML, CSS, and JS files to the repository",
        commands: ["cp -r portfolio-files/* username.github.io/", "cd username.github.io"],
        tips: "Make sure index.html is in the root directory"
    },
    {
        id: 4,
        title: "Stage Changes",
        description: "Add files to Git staging area",
        commands: ["git add ."],
        tips: "This prepares all files for commit"
    },
    {
        id: 5,
        title: "Commit Changes",
        description: "Save changes with a descriptive message",
        commands: ["git commit -m \"Initial commit: Add portfolio website\""],
        tips: "Use clear, descriptive commit messages"
    },
    {
        id: 6,
        title: "Push to GitHub",
        description: "Upload changes to GitHub repository",
        commands: ["git push origin main"],
        tips: "This uploads your files to the remote repository"
    },
    {
        id: 7,
        title: "Enable GitHub Pages",
        description: "Configure GitHub Pages in repository settings",
        commands: [],
        tips: "Go to Settings > Pages > Source: main branch"
    },
    {
        id: 8,
        title: "Access Live Website",
        description: "Visit your deployed portfolio website",
        commands: [],
        tips: "Your website will be live at https://username.github.io"
    }
];

// DOM elements
let progressFill, progressText, stepsList, stepDetails, prevBtn, nextBtn, completeBtn;
let terminalContainer, terminalBody, terminalInput, githubContainer, previewContainer;
let successModal, particles;

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing GitHub Pages Simulator...');
    initializeElements();
    initializeParticles();
    renderSteps();
    updateStepDisplay();
    setupEventListeners();
    simulateTyping("Welcome to GitHub Pages Deployment Simulator! 🚀");
});

function initializeElements() {
    progressFill = document.getElementById('progress-fill');
    progressText = document.getElementById('progress-text');
    stepsList = document.getElementById('steps-list');
    stepDetails = document.getElementById('step-details');
    prevBtn = document.getElementById('prev-btn');
    nextBtn = document.getElementById('next-btn');
    completeBtn = document.getElementById('complete-btn');
    terminalContainer = document.getElementById('terminal-container');
    terminalBody = document.getElementById('terminal-body');
    terminalInput = document.getElementById('terminal-input');
    githubContainer = document.getElementById('github-container');
    previewContainer = document.getElementById('preview-container');
    successModal = document.getElementById('success-modal');
    particles = document.getElementById('particles');
    
    console.log('DOM elements initialized');
}

function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Navigation buttons
    if (prevBtn) prevBtn.addEventListener('click', goToPreviousStep);
    if (nextBtn) nextBtn.addEventListener('click', goToNextStep);
    if (completeBtn) completeBtn.addEventListener('click', showSuccessModal);
    
    // Terminal input
    if (terminalInput) terminalInput.addEventListener('keypress', handleTerminalInput);
    
    // Step clicks
    if (stepsList) stepsList.addEventListener('click', handleStepClick);
    
    // Modal events
    const restartBtn = document.getElementById('restart-btn');
    const closeModalBtn = document.getElementById('close-success-modal');
    if (restartBtn) restartBtn.addEventListener('click', restartSimulation);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeSuccessModal);
    
    // Close modal on backdrop click
    if (successModal) {
        successModal.addEventListener('click', function(e) {
            if (e.target === successModal) {
                closeSuccessModal();
            }
        });
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeSuccessModal();
        }
        if (e.key === 'ArrowLeft' && !prevBtn.disabled) {
            goToPreviousStep();
        }
        if (e.key === 'ArrowRight' && currentStep < steps.length) {
            goToNextStep();
        }
    });
}

function renderSteps() {
    if (!stepsList) return;
    
    stepsList.innerHTML = steps.map(step => `
        <li class="step-item" data-step="${step.id}">
            <span class="step-number">${step.id}</span>
            <span class="step-text">${step.title}</span>
        </li>
    `).join('');
    
    console.log('Steps rendered');
}

function updateStepDisplay() {
    console.log('Updating step display for step:', currentStep);
    
    // Update progress bar
    const progressPercentage = (currentStep / steps.length) * 100;
    if (progressFill) progressFill.style.width = progressPercentage + '%';
    if (progressText) progressText.textContent = `Step ${currentStep} of ${steps.length}`;
    
    // Update step list
    const stepItems = stepsList ? stepsList.querySelectorAll('.step-item') : [];
    stepItems.forEach((item, index) => {
        const stepId = index + 1;
        item.classList.remove('active', 'completed');
        
        if (stepId === currentStep) {
            item.classList.add('active');
        } else if (completedSteps.has(stepId)) {
            item.classList.add('completed');
        }
    });
    
    // Update step details
    const step = steps[currentStep - 1];
    if (stepDetails) {
        stepDetails.innerHTML = `
            <h4>${step.title}</h4>
            <p>${step.description}</p>
            ${step.commands.length > 0 ? `
                <div class="commands" style="margin: 16px 0;">
                    <strong>Commands to run:</strong><br>
                    ${step.commands.map(cmd => `<code style="background: var(--color-secondary); padding: 4px 8px; border-radius: 4px; font-family: var(--font-family-mono); font-size: var(--font-size-sm); display: inline-block; margin: 2px 0;">${cmd}</code>`).join('<br>')}
                </div>
            ` : ''}
            <div class="tip">${step.tips}</div>
        `;
    }
    
    // Update button states
    if (prevBtn) prevBtn.disabled = currentStep === 1;
    if (nextBtn) {
        nextBtn.style.display = currentStep === steps.length ? 'none' : 'inline-flex';
        nextBtn.textContent = currentStep === 1 ? 'Start →' : 'Next Step →';
    }
    if (completeBtn) {
        completeBtn.style.display = currentStep === steps.length ? 'inline-flex' : 'none';
    }
    
    // Update interface visibility
    updateInterfaceVisibility();
    
    // Trigger step-specific actions
    executeStepActions();
    
    console.log('Step display updated');
}

function updateInterfaceVisibility() {
    console.log('Updating interface visibility for step:', currentStep);
    
    // Show/hide terminal (steps 2-6 need terminal)
    const showTerminal = [2, 3, 4, 5, 6].includes(currentStep);
    if (terminalContainer) {
        terminalContainer.style.display = showTerminal ? 'block' : 'none';
    }
    
    // Show/hide GitHub interface (steps 1 and 7)
    const showGitHub = [1, 7].includes(currentStep);
    if (githubContainer) {
        githubContainer.style.display = showGitHub ? 'block' : 'none';
    }
    
    // Show/hide preview (step 8)
    const showPreview = currentStep === 8;
    if (previewContainer) {
        previewContainer.style.display = showPreview ? 'block' : 'none';
    }
    
    console.log(`Interfaces - Terminal: ${showTerminal}, GitHub: ${showGitHub}, Preview: ${showPreview}`);
}

function executeStepActions() {
    console.log('Executing actions for step:', currentStep);
    
    switch(currentStep) {
        case 1:
            showGitHubRepoCreation();
            break;
        case 2:
            resetTerminal();
            addTerminalLine("Ready to clone repository. Type the git clone command:", "output");
            focusTerminal();
            break;
        case 3:
            resetTerminal();
            addTerminalLine("Ready to add website files. Copy files and navigate to directory:", "output");
            focusTerminal();
            break;
        case 4:
            resetTerminal();
            addTerminalLine("Ready to stage changes. Use git add command:", "output");
            focusTerminal();
            break;
        case 5:
            resetTerminal();
            addTerminalLine("Ready to commit changes. Use git commit with a message:", "output");
            focusTerminal();
            break;
        case 6:
            resetTerminal();
            addTerminalLine("Ready to push to GitHub. Use git push command:", "output");
            focusTerminal();
            break;
        case 7:
            showGitHubPagesSettings();
            break;
        case 8:
            showDeployedWebsite();
            break;
    }
}

function focusTerminal() {
    setTimeout(() => {
        if (terminalInput && terminalContainer.style.display !== 'none') {
            terminalInput.focus();
        }
    }, 100);
}

function handleTerminalInput(e) {
    if (e.key === 'Enter') {
        const command = terminalInput.value.trim();
        if (command) {
            processCommand(command);
            terminalInput.value = '';
        }
    }
}

function processCommand(command) {
    console.log('Processing command:', command);
    const step = steps[currentStep - 1];
    
    // Add command to terminal
    addTerminalLine(`~/portfolio $ ${command}`, "command");
    
    // Check if command matches expected commands
    const expectedCommands = step.commands;
    const isValidCommand = expectedCommands.some(expected => 
        command.includes(expected.split(' ')[0]) || 
        command === expected ||
        (expected.includes('git clone') && command.includes('git clone')) ||
        (expected.includes('cp -r') && (command.includes('cp') || command.includes('copy'))) ||
        (expected.includes('cd') && command.includes('cd'))
    );
    
    if (isValidCommand || command === 'ls' || command === 'pwd' || command.startsWith('git status')) {
        handleValidCommand(command);
    } else {
        handleInvalidCommand(command);
    }
    
    // Scroll terminal to bottom
    if (terminalBody) terminalBody.scrollTop = terminalBody.scrollHeight;
}

function handleValidCommand(command) {
    console.log('Handling valid command:', command);
    
    const responses = {
        'git clone': [
            "Cloning into 'username.github.io'...",
            "remote: Counting objects: 3, done.",
            "remote: Total 3 (delta 0), reused 0 (delta 0)",
            "Receiving objects: 100% (3/3), done.",
            "✅ Repository cloned successfully!"
        ],
        'cp': [
            "Copying portfolio files...",
            "index.html → username.github.io/",
            "style.css → username.github.io/", 
            "script.js → username.github.io/",
            "✅ Files copied successfully!"
        ],
        'copy': [
            "Copying portfolio files...",
            "index.html → username.github.io/",
            "style.css → username.github.io/", 
            "script.js → username.github.io/",
            "✅ Files copied successfully!"
        ],
        'cd': [
            "✅ Changed to username.github.io directory"
        ],
        'git add': [
            "✅ Files staged for commit"
        ],
        'git commit': [
            "[main (root-commit) a1b2c3d] Initial commit: Add portfolio website",
            "3 files changed, 150 insertions(+)",
            "create mode 100644 index.html",
            "create mode 100644 style.css", 
            "create mode 100644 script.js",
            "✅ Changes committed successfully!"
        ],
        'git push': [
            "Enumerating objects: 5, done.",
            "Counting objects: 100% (5/5), done.",
            "Writing objects: 100% (5/5), done.",
            "Total 5 (delta 0), reused 0 (delta 0)",
            "To https://github.com/username/username.github.io.git",
            "* [new branch] main -> main",
            "✅ Changes pushed to GitHub successfully!"
        ],
        'ls': [
            "index.html  style.css  script.js  README.md"
        ],
        'pwd': [
            "/Users/username/Desktop/username.github.io"
        ],
        'git status': [
            "On branch main",
            "nothing to commit, working tree clean"
        ]
    };
    
    // Find matching response
    const responseKey = Object.keys(responses).find(key => command.includes(key));
    if (responseKey) {
        const commandResponses = responses[responseKey];
        commandResponses.forEach((response, index) => {
            setTimeout(() => {
                addTerminalLine(response, "output");
                
                // Mark step as completed if this was the final command
                if (index === commandResponses.length - 1) {
                    setTimeout(() => {
                        console.log('Marking step as completed:', currentStep);
                        completedSteps.add(currentStep);
                        createSuccessParticles();
                        updateStepDisplay();
                    }, 500);
                }
            }, index * 300);
        });
    } else {
        addTerminalLine("✅ Command executed successfully!", "output");
        setTimeout(() => {
            completedSteps.add(currentStep);
            updateStepDisplay();
        }, 500);
    }
}

function handleInvalidCommand(command) {
    const suggestions = {
        2: "Try: git clone https://github.com/username/username.github.io.git",
        3: "Try: cp -r portfolio-files/* username.github.io/ then cd username.github.io",
        4: "Try: git add .",
        5: "Try: git commit -m \"Initial commit: Add portfolio website\"",
        6: "Try: git push origin main"
    };
    
    addTerminalLine(`Command '${command}' not found.`, "error");
    if (suggestions[currentStep]) {
        addTerminalLine(`💡 ${suggestions[currentStep]}`, "output");
    }
}

function addTerminalLine(text, type = "output") {
    if (!terminalBody) return;
    
    const line = document.createElement('div');
    line.className = `terminal-line ${type}`;
    line.textContent = text;
    terminalBody.appendChild(line);
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

function resetTerminal() {
    if (!terminalBody) return;
    
    terminalBody.innerHTML = `
        <div class="terminal-prompt">
            <span class="prompt">~/portfolio $</span>
            <span class="cursor">|</span>
        </div>
    `;
}

function showGitHubRepoCreation() {
    const githubContent = document.getElementById('github-content');
    if (!githubContent) return;
    
    githubContent.innerHTML = `
        <div class="repo-creation">
            <h4>📁 Create New Repository</h4>
            <div class="form-group">
                <label class="form-label">Repository name *</label>
                <input type="text" class="form-control" value="username.github.io" readonly>
                <small style="color: var(--color-text-secondary); font-size: var(--font-size-sm);">This name enables automatic GitHub Pages deployment</small>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <input type="text" class="form-control" value="My portfolio website" readonly>
            </div>
            <div class="form-group" style="margin: 16px 0;">
                <label>
                    <input type="checkbox" checked disabled> Public
                </label>
            </div>
            <div class="form-group" style="margin: 16px 0;">
                <label>
                    <input type="checkbox" checked disabled> Add a README file
                </label>
            </div>
            <button class="btn btn--primary" onclick="createRepository()">
                📁 Create repository
            </button>
        </div>
    `;
}

function showGitHubPagesSettings() {
    const githubContent = document.getElementById('github-content');
    if (!githubContent) return;
    
    githubContent.innerHTML = `
        <div class="github-settings">
            <h4 class="settings-title">⚙️ GitHub Pages Settings</h4>
            <p>Configure the source for your GitHub Pages site.</p>
            <div class="settings-option">
                <label>
                    <input type="radio" name="source" value="none"> None
                </label>
            </div>
            <div class="settings-option">
                <label>
                    <input type="radio" name="source" value="main" checked> 
                    Deploy from a branch: <strong>main</strong> / <strong>(root)</strong>
                </label>
            </div>
            <div class="settings-option">
                <label>
                    <input type="radio" name="source" value="actions"> GitHub Actions
                </label>
            </div>
            <button class="btn btn--primary" onclick="enableGitHubPages()" style="margin-top: 16px;">
                💾 Save
            </button>
        </div>
    `;
}

function showDeployedWebsite() {
    const statusIndicator = document.getElementById('status-indicator');
    if (statusIndicator) {
        statusIndicator.textContent = "🔄 Deploying...";
        statusIndicator.className = "status-indicator deploying";
    }
    
    // Simulate deployment process
    setTimeout(() => {
        if (statusIndicator) {
            statusIndicator.textContent = "✅ Live";
            statusIndicator.className = "status-indicator live";
        }
        completedSteps.add(currentStep);
        updateStepDisplay();
        createSuccessParticles();
    }, 3000);
}

function goToPreviousStep() {
    console.log('Going to previous step from:', currentStep);
    if (currentStep > 1) {
        currentStep--;
        updateStepDisplay();
    }
}

function goToNextStep() {
    console.log('Going to next step from:', currentStep);
    if (currentStep < steps.length) {
        currentStep++;
        updateStepDisplay();
    }
}

function handleStepClick(e) {
    const stepItem = e.target.closest('.step-item');
    if (stepItem) {
        const stepId = parseInt(stepItem.dataset.step);
        console.log('Step clicked:', stepId);
        
        // Allow navigation to any step (for educational purposes)
        if (stepId >= 1 && stepId <= steps.length) {
            currentStep = stepId;
            updateStepDisplay();
        }
    }
}

// Global functions for onclick handlers
window.createRepository = function() {
    console.log('Creating repository...');
    setTimeout(() => {
        completedSteps.add(currentStep);
        updateStepDisplay();
        createSuccessParticles();
    }, 1000);
}

window.enableGitHubPages = function() {
    console.log('Enabling GitHub Pages...');
    const githubContent = document.getElementById('github-content');
    if (githubContent) {
        githubContent.innerHTML = `
            <div class="github-settings">
                <h4 class="settings-title">✅ GitHub Pages Enabled</h4>
                <div style="background: var(--color-bg-3); padding: 16px; border-radius: 8px; border: 1px solid var(--color-success);">
                    <p><strong>🎉 Your site is published at:</strong></p>
                    <p><a href="#" target="_blank" style="color: var(--color-primary); font-family: var(--font-family-mono);">https://username.github.io</a></p>
                    <p><small>It may take a few minutes for changes to be visible.</small></p>
                </div>
            </div>
        `;
    }
    
    setTimeout(() => {
        completedSteps.add(currentStep);
        updateStepDisplay();
        createSuccessParticles();
    }, 1000);
}

function showSuccessModal() {
    console.log('Showing success modal');
    if (successModal) successModal.classList.remove('hidden');
}

function closeSuccessModal() {
    console.log('Closing success modal');
    if (successModal) successModal.classList.add('hidden');
}

function restartSimulation() {
    console.log('Restarting simulation');
    currentStep = 1;
    completedSteps.clear();
    closeSuccessModal();
    resetTerminal();
    updateStepDisplay();
    simulateTyping("Simulation restarted! Ready to deploy again? 🚀");
}

function simulateTyping(text) {
    if (!terminalBody) return;
    
    resetTerminal();
    let index = 0;
    const typingElement = document.createElement('div');
    typingElement.className = 'terminal-line output';
    terminalBody.appendChild(typingElement);
    
    const typeChar = () => {
        if (index < text.length) {
            typingElement.textContent += text[index];
            index++;
            setTimeout(typeChar, 50);
        }
    };
    
    typeChar();
}

function createSuccessParticles() {
    if (!particles) return;
    
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * window.innerWidth + 'px';
            particle.style.top = Math.random() * window.innerHeight + 'px';
            particle.style.animationDelay = Math.random() * 2 + 's';
            
            particles.appendChild(particle);
            
            // Remove particle after animation
            setTimeout(() => {
                if (particle.parentNode) {
                    particle.parentNode.removeChild(particle);
                }
            }, 6000);
        }, i * 50);
    }
}

function initializeParticles() {
    if (!particles) return;
    
    // Create initial floating particles
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * window.innerWidth + 'px';
            particle.style.top = Math.random() * window.innerHeight + 'px';
            particle.style.animationDelay = Math.random() * 6 + 's';
            particle.style.opacity = Math.random() * 0.5 + 0.3;
            
            particles.appendChild(particle);
        }, i * 200);
    }
}

// Continuous particle generation
setInterval(() => {
    if (Math.random() < 0.1) { // Reduced frequency
        createSuccessParticles();
    }
}, 15000);