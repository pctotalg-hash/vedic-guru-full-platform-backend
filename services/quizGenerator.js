const { solveVedic } = require('./vedicSolver');

/**
 * AI Quiz Generator Service
 * Generates Vedic Mathematics questions based on quiz type/difficulty
 */

exports.generateAIQuiz = async (type, performance = null) => {
    let title = "";
    let difficulty = "medium";
    let numQuestions = 5;
    
    // Adaptive Logic
    if (performance) {
        const avgAccuracy = performance.reduce((acc, p) => acc + p.accuracy, 0) / (performance.length || 1);
        if (avgAccuracy < 50) difficulty = 'easy';
        else if (avgAccuracy > 80) difficulty = 'hard';
        else difficulty = 'medium';
    }

    if (type === 'daily') {
        title = `Daily Vedic Challenge - ${new Date().toLocaleDateString()}`;
        difficulty = "easy";
        numQuestions = 5;
    } else if (type === 'weekly') {
        title = `Weekly Grand Quiz - Week ${getWeekNumber(new Date())}`;
        difficulty = "medium";
        numQuestions = 10;
    } else if (type === 'monthly') {
        title = `Monthly Vedic Mastery - ${new Date().toLocaleString('default', { month: 'long' })} ${new Date().getFullYear()}`;
        difficulty = "hard";
        numQuestions = 15;
    }

    const questions = [];
    for (let i = 0; i < numQuestions; i++) {
        questions.push(generateQuestion(difficulty));
    }

    return {
        title,
        description: `Test your Vedic Math skills with this ${type} challenge.`,
        difficulty,
        questions
    };
};

function generateQuestion(difficulty) {
    const ops = ['+', '-', '*', '/'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a, b;

    if (difficulty === 'easy') {
        a = Math.floor(Math.random() * 50) + 1;
        b = Math.floor(Math.random() * 50) + 1;
    } else if (difficulty === 'medium') {
        a = Math.floor(Math.random() * 100) + 10;
        b = Math.floor(Math.random() * 100) + 10;
        // High chance of being near a base for Nikhilam
        if (Math.random() > 0.5) {
            const base = 100;
            a = base + (Math.floor(Math.random() * 21) - 10);
            b = base + (Math.floor(Math.random() * 21) - 10);
        }
    } else {
        a = Math.floor(Math.random() * 900) + 100;
        b = Math.floor(Math.random() * 900) + 100;
    }

    // Ensure division results in something manageable or just use solveVedic
    if (op === '/') {
        b = Math.floor(Math.random() * 12) + 2;
        a = b * (Math.floor(Math.random() * 20) + 1);
    }

    const expression = `${a} ${op} ${b}`;
    const solution = solveVedic(expression);
    const correctAnswer = solution.finalAnswer;

    // Generate 3 wrong options
    const options = new Set();
    options.add(correctAnswer);
    
    while (options.size < 4) {
        let wrong;
        const offset = Math.floor(Math.random() * 20) - 10;
        if (offset === 0) continue;
        
        if (Number.isInteger(parseFloat(correctAnswer))) {
            wrong = String(parseInt(correctAnswer) + offset);
        } else {
            wrong = (parseFloat(correctAnswer) + offset).toFixed(2);
        }
        options.add(wrong);
    }

    // Shuffle options
    const shuffledOptions = Array.from(options).sort(() => Math.random() - 0.5);

    return {
        question: `Calculate using Vedic Sutras: ${expression}`,
        options: shuffledOptions,
        correctAnswer: String(correctAnswer),
        explanation: solution.steps
    };
}

function getWeekNumber(d) {
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return weekNo;
}
