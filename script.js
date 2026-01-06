const questions = [
    {
        question: "Koliko je 5 + 3?",
        answers: ["6", "7", "8", "9"],
        correct: "8"
    },
    {
        question: "Koliko je 12 - 4?",
        answers: ["6", "8", "7", "9"],
        correct: "8"
    },
    {
        question: "Koliko je 3 × 3?",
        answers: ["6", "9", "8", "7"],
        correct: "9"
    },
    {
        question: "Koliko je 16 ÷ 4?",
        answers: ["2", "4", "3", "5"],
        correct: "4"
    },
    {
        question: "Koliko je 15 + 6?",
        answers: ["20", "21", "22", "19"],
        correct: "21"
    }
];

// Promenljive
let currentQuestion = 0;
let score = 0;
let timerInterval;
let timeLeft = 10;
let userAnswers = [];

// HTML elementi
const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const nextBtn = document.getElementById("next");
const resultsEl = document.getElementById("results");
const progressBar = document.getElementById("progress-bar");

// Funkcija za mešanje niza
function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

// Start kviza
function startQuiz() {
    shuffle(questions);
    currentQuestion = 0;
    score = 0;
    userAnswers = [];
    showQuestion();
}

// Prikaz pitanja
function showQuestion() {
    resetState();
    let q = questions[currentQuestion];
    questionEl.textContent = q.question;

    // Mešanje odgovora
    let shuffledAnswers = shuffle([...q.answers]);
    shuffledAnswers.forEach(answer => {
        const btn = document.createElement("button");
        btn.textContent = answer;
        btn.classList.add("answer-btn");
        btn.addEventListener("click", () => selectAnswer(answer, q.correct));
        answersEl.appendChild(btn);
    });

    updateProgress();
    startTimer();
}

// Reset stanja između pitanja
function resetState() {
    clearInterval(timerInterval);
    answersEl.innerHTML = "";
    nextBtn.disabled = true;
    document.getElementById("time").textContent = 10;
}

// Kad se izabere odgovor
function selectAnswer(answer, correct) {
    clearInterval(timerInterval);
    const buttons = document.querySelectorAll(".answer-btn");
    buttons.forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === correct) {
            btn.classList.add("correct");
        } else if (btn.textContent === answer) {
            btn.classList.add("wrong");
        }
    });

    userAnswers.push({
        question: questions[currentQuestion].question,
        selected: answer,
        correct: correct
    });

    if (answer === correct) {
        score++;
    }

    // Automatski prelaz na sledeće pitanje posle kratke animacije
    setTimeout(() => {
        nextQuestion();
    }, 800); // 0.8 sekundi pauze da se vidi boja
}

// Sledeće pitanje
nextBtn.addEventListener("click", nextQuestion);

function nextQuestion() {
    currentQuestion++;
    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        showResults();
    }
}

// Prikaz rezultata
function showResults() {
    const quizContainer = document.querySelector(".quiz-container");

    const percentage = Math.round((score / questions.length) * 100);

    quizContainer.innerHTML = `
        <div class="results-header">
            <h2>Rezultati kviza</h2>
            <div class="score-circle ${percentage >= 70 ? 'score-good' : 'score-bad'}">
                <span>${percentage}%</span>
                <small>${score}/${questions.length}</small>
            </div>
        </div>
        <div id="review" class="results-list"></div>
        <button class="restart-btn" onclick="location.reload()">🔄 Igraj ponovo</button>
    `;

    const reviewDiv = document.getElementById("review");

    userAnswers.forEach((ans, index) => {
        const isCorrect = ans.selected === ans.correct;
        reviewDiv.innerHTML += `
            <div class="result-item ${isCorrect ? 'correct-card' : 'wrong-card'}">
                <div class="result-question">
                    <span class="q-num">${index + 1}.</span>
                    <span>${ans.question}</span>
                </div>
                <div class="result-answers">
                    <p class="${isCorrect ? 'correct' : 'wrong'}">Tvoj odgovor: ${ans.selected || '—'}</p>
                    ${!isCorrect ? `<p class="correct">Tačan: ${ans.correct}</p>` : ''}
                </div>
            </div>
        `;
    });
}

// Tajmer-krug
function startTimer() {
    timeLeft = 10;
    const circumference = 2 * Math.PI * 32; // poluprečnik kruga 32
    const circle = document.getElementById("progress-ring");
    circle.style.strokeDasharray = circumference;
    circle.style.strokeDashoffset = 0;
    document.getElementById("time").textContent = timeLeft;
    circle.style.stroke = "#4caf50"; // zelena na početku

    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById("time").textContent = timeLeft;

        // Menjanje boje u zavisnosti od preostalog vremena
        if (timeLeft > 6) {
            circle.style.stroke = "#4caf50"; // zelena
        } else if (timeLeft > 3) {
            circle.style.stroke = "#ffeb3b"; // žuta
        } else {
            circle.style.stroke = "#f44336"; // crvena
        }

        // Smanjivanje kruga
        const offset = circumference - (timeLeft / 10) * circumference;
        circle.style.strokeDashoffset = offset;

        // Ako istekne vreme
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            saveAnswerTimeout();
            setTimeout(() => nextQuestion(), 500); // prelazak na sledeće pitanje
        }
    }, 1000);
}

// Ako istekne vreme
function saveAnswerTimeout() {
    let q = questions[currentQuestion];
    userAnswers.push({
        question: q.question,
        selected: "Nije odgovoreno",
        correct: q.correct
    });

    const buttons = document.querySelectorAll(".answer-btn");
    buttons.forEach(btn => {
        btn.disabled = true;
        if (btn.textContent === q.correct) {
            btn.classList.add("correct");
        }
    });

    nextBtn.disabled = false;
}

// Progres bar
function updateProgress() {
    const progress = (currentQuestion / questions.length) * 100;
    progressBar.style.width = progress + "%";
}

startQuiz();

