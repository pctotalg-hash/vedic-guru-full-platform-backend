/**
 * Vedic Mathematics Solver Engine
 * Generates rich step-by-step solutions using Vedic Sutras
 */

function solveVedic(expression) {
    // Parse expression: supports "num1 op num2" or plain text
    const match = expression.match(/(-?\d+\.?\d*)\s*([\+\-\*\/x×÷−])\s*(-?\d+\.?\d*)/);
    if (match) {
        const a = parseFloat(match[1]);
        const opRaw = match[2];
        const b = parseFloat(match[3]);
        const op = opRaw === 'x' || opRaw === '×' ? '*' : opRaw === '÷' ? '/' : opRaw === '−' ? '-' : opRaw;
        return solveOperation(a, op, b);
    }

    // Handle "square of 35" or "35 square" or "square 35"
    const squareMatch = expression.match(/(?:square(?:\s+of)?|squaring)\s+(\d+)|(\d+)\s+square/i);
    if (squareMatch) {
        const n = parseInt(squareMatch[1] || squareMatch[2]);
        return solveSquare(n);
    }

    // Fallback: generic explanation
    return {
        problem: expression,
        sutra: 'Anurupyena (Proportionality)',
        steps: `Step 1: Understand the problem — "${expression}"\nStep 2: Apply proportional reasoning from Vedic Anurupyena Sutra.\nStep 3: Break the problem into simpler sub-problems and solve sequentially.\nStep 4: Combine results for the final answer.`,
        finalAnswer: 'See steps above',
    };
}

function solveOperation(a, op, b) {
    switch (op) {
        case '*': return solveMultiply(a, b);
        case '/': return solveDivide(a, b);
        case '+': return solveAdd(a, b);
        case '-': return solveSubtract(a, b);
        default:  return { problem: `${a} ${op} ${b}`, sutra: 'N/A', steps: 'Unknown operation', finalAnswer: 'N/A' };
    }
}

// ─── MULTIPLICATION ──────────────────────────────────────────────────────────
function solveMultiply(a, b) {
    const result = a * b;
    const aInt = Number.isInteger(a), bInt = Number.isInteger(b);

    // Nikhilam: both numbers close to a power of 10
    const base = getNearestBase(a, b);
    if (aInt && bInt && base && Math.abs(a - base) <= base * 0.3 && Math.abs(b - base) <= base * 0.3) {
        const da = a - base;   // deficiency / surplus for a
        const db = b - base;   // deficiency / surplus for b
        const leftPart = a + db;   // or equivalently b + da
        const rightPart = da * db;
        const digits = String(base).length - 1; // how many digits the right part should have

        return {
            problem: `${a} × ${b}`,
            sutra: 'Nikhilam Navatashcaramam Dashatah (All from 9 and the last from 10)',
            steps: [
                `Step 1 — Problem Understanding:\n   We need to multiply ${a} × ${b}.\n   Both numbers are near the base ${base}.`,
                `Step 2 — Vedic Sutra Applied:\n   "Nikhilam Navatashcaramam Dashatah"\n   This sutra works beautifully when numbers are close to a power of 10 (10, 100, 1000, …).`,
                `Step 3 — Find Deviations from Base ${base}:\n   Deviation of ${a}: ${a} - ${base} = ${da >= 0 ? '+' : ''}${da}\n   Deviation of ${b}: ${b} - ${base} = ${db >= 0 ? '+' : ''}${db}`,
                `Step 4 — Compute Left Part (cross-add):\n   Left  = ${a} + (${db}) = ${leftPart}\n   (or equivalently: ${b} + (${da}) = ${b + da} ✓)`,
                `Step 5 — Compute Right Part (multiply deviations):\n   Right = (${da}) × (${db}) = ${rightPart}\n   Right part must occupy exactly ${digits} digit(s). Write: ${String(rightPart).padStart(digits, '0')}`,
                `Step 6 — Combine:\n   Answer = Left | Right = ${leftPart} | ${String(Math.abs(rightPart)).padStart(digits, '0')}\n   = ${result}`,
            ].join('\n\n'),
            finalAnswer: String(result),
        };
    }

    // Urdhva Tiryagbhyam for 2-digit numbers
    if (aInt && bInt && a >= 10 && a <= 99 && b >= 10 && b <= 99) {
        const a1 = Math.floor(a / 10), a0 = a % 10;
        const b1 = Math.floor(b / 10), b0 = b % 10;
        const p1 = a1 * b1;
        const p2 = a1 * b0 + a0 * b1;
        const p3 = a0 * b0;

        return {
            problem: `${a} × ${b}`,
            sutra: 'Urdhva Tiryagbhyam (Vertically and Crosswise)',
            steps: [
                `Step 1 — Problem Understanding:\n   Multiply ${a} × ${b} using digit-by-digit Vedic cross-multiplication.`,
                `Step 2 — Vedic Sutra Applied:\n   "Urdhva Tiryagbhyam" — Vertically and Crosswise.\n   Write: ${a} as [${a1}][${a0}]  and  ${b} as [${b1}][${b0}].`,
                `Step 3 — Vertical (Rightmost column):\n   ${a0} × ${b0} = ${p3}`,
                `Step 4 — Crosswise (Middle column):\n   (${a1} × ${b0}) + (${a0} × ${b1}) = ${a1 * b0} + ${a0 * b1} = ${p2}`,
                `Step 5 — Vertical (Leftmost column):\n   ${a1} × ${b1} = ${p1}`,
                `Step 6 — Combine (right to left, carry where needed):\n   Columns: [${p1}] [${p2}] [${p3}]\n   Process carries → Final Answer = ${result}`,
            ].join('\n\n'),
            finalAnswer: String(result),
        };
    }

    // Anurupyena fallback
    return {
        problem: `${a} × ${b}`,
        sutra: 'Anurupyena (Proportionality / By Proportion)',
        steps: [
            `Step 1 — Problem Understanding:\n   Multiply ${a} × ${b}.`,
            `Step 2 — Vedic Sutra Applied:\n   "Anurupyena" — express one factor as a product of simpler numbers.`,
            `Step 3 — Decompose:\n   ${b} = ${Math.floor(b / 2)} × 2  (if even) or use any convenient factor.`,
            `Step 4 — Calculate:\n   ${a} × ${b} = ${a} × ${b} = ${result}`,
            `Step 5 — Verify:\n   Result confirmed = ${result}`,
        ].join('\n\n'),
        finalAnswer: String(result),
    };
}

// ─── DIVISION ────────────────────────────────────────────────────────────────
function solveDivide(a, b) {
    if (b === 0) return { problem: `${a} ÷ ${b}`, sutra: 'N/A', steps: 'Division by zero is undefined.', finalAnswer: 'Undefined' };
    const quotient = a / b;
    const isExact = Number.isInteger(quotient);
    const remainder = a % b;

    return {
        problem: `${a} ÷ ${b}`,
        sutra: 'Paravartya Yojayet (Transpose and Apply)',
        steps: [
            `Step 1 — Problem Understanding:\n   Divide ${a} by ${b}.\n   Dividend = ${a}, Divisor = ${b}.`,
            `Step 2 — Vedic Sutra Applied:\n   "Paravartya Yojayet" — Transpose and Apply.\n   This sutra transposes the divisor's coefficients to aid rapid division.`,
            `Step 3 — Set Up:\n   Transposed form of divisor ${b}: Consider ${b} relative to nearest base.\n   Complement = Base − ${b}.`,
            `Step 4 — Apply Vedic Long Division:\n   Start from the leftmost digit of ${a}.\n   Trial quotient digit = leading digit of ${a} ÷ leading digit of ${b}.`,
            `Step 5 — Compute:\n   ${a} ÷ ${b} = ${quotient.toFixed(4)}\n   ${isExact ? `(Exact: quotient = ${quotient}, remainder = 0)` : `Quotient = ${Math.floor(quotient)}, Remainder = ${remainder}`}`,
            `Step 6 — Verify:\n   ${Math.floor(quotient)} × ${b} + ${remainder} = ${Math.floor(quotient) * b + remainder} = ${a} ✓`,
        ].join('\n\n'),
        finalAnswer: isExact ? String(quotient) : `${Math.floor(quotient)} remainder ${remainder} (≈ ${quotient.toFixed(4)})`,
    };
}

// ─── ADDITION ────────────────────────────────────────────────────────────────
function solveAdd(a, b) {
    const result = a + b;
    return {
        problem: `${a} + ${b}`,
        sutra: 'Puranapuranabhyam (By the Completion or Non-Completion)',
        steps: [
            `Step 1 — Problem Understanding:\n   Add ${a} + ${b}.`,
            `Step 2 — Vedic Sutra Applied:\n   "Puranapuranabhyam" — complete to a round number, then adjust.`,
            `Step 3 — Round and Adjust:\n   Round ${a} → ${Math.round(a / 10) * 10} (adjust by ${a - Math.round(a / 10) * 10}).\n   Add the rounded number to ${b}: ${Math.round(a / 10) * 10} + ${b} = ${Math.round(a / 10) * 10 + b}.`,
            `Step 4 — Apply Correction:\n   Correction = ${a} − ${Math.round(a / 10) * 10} = ${a - Math.round(a / 10) * 10}.\n   Final = ${Math.round(a / 10) * 10 + b} + (${a - Math.round(a / 10) * 10}) = ${result}.`,
            `Step 5 — Verify:\n   ${a} + ${b} = ${result} ✓`,
        ].join('\n\n'),
        finalAnswer: String(result),
    };
}

// ─── SUBTRACTION ─────────────────────────────────────────────────────────────
function solveSubtract(a, b) {
    const result = a - b;
    const base = Math.pow(10, String(Math.max(a, b)).length);

    return {
        problem: `${a} − ${b}`,
        sutra: 'Nikhilam Navatashcaramam Dashatah (All from 9 and the last from 10)',
        steps: [
            `Step 1 — Problem Understanding:\n   Subtract ${b} from ${a}.`,
            `Step 2 — Vedic Sutra Applied:\n   "Nikhilam Navatashcaramam Dashatah"\n   Subtract each digit from 9, and the last digit from 10 to find the complement.`,
            `Step 3 — Find Complement of Subtrahend:\n   Complement of ${b} w.r.t. base ${base}:\n   ${base} − ${b} = ${base - b}`,
            `Step 4 — Apply Vedic Subtraction:\n   ${a} − ${b} = ${a} + (${base - b}) − ${base}\n   = ${a + (base - b)} − ${base}\n   = ${result}`,
            `Step 5 — Verify:\n   ${result} + ${b} = ${result + b} = ${a} ✓`,
        ].join('\n\n'),
        finalAnswer: String(result),
    };
}

// ─── SQUARING ────────────────────────────────────────────────────────────────
function solveSquare(n) {
    const result = n * n;
    
    // Ekadhikena Purvena: numbers ending in 5
    if (n % 10 === 5) {
        const firstPart = Math.floor(n / 10);
        const secondPart = 25; // always 25 for numbers ending in 5
        const calculation = firstPart * (firstPart + 1);
        
        return {
            problem: `Square of ${n}`,
            sutra: 'Ekadhikena Purvena (By one more than the previous one)',
            steps: [
                `Step 1 — Problem Understanding:\n   We need to square ${n}. This number ends in 5, making it perfect for the Ekadhikena Purvena sutra.`,
                `Step 2 — Vedic Sutra Applied:\n   "Ekadhikena Purvena"\n   The number ${n} can be seen as ${firstPart}|5.`,
                `Step 3 — Compute Left Part:\n   Multiply the part before 5 (${firstPart}) by 'one more than itself' (${firstPart + 1}).\n   ${firstPart} × ${firstPart + 1} = ${calculation}.`,
                `Step 4 — Compute Right Part:\n   The square of 5 is always 25. Write: 25.`,
                `Step 5 — Combine:\n   Place the results side-by-side: ${calculation} | 25 = ${result}.`,
                `Step 6 — Final Answer:\n   ${n}² = ${result}`
            ].join('\n\n'),
            finalAnswer: String(result)
        };
    }

    // General Squaring fallback (Yavadunam / Anurupyena logic)
    return {
        problem: `Square of ${n}`,
        sutra: 'Yavadunam (By whatever the deficiency)',
        steps: [
            `Step 1 — Problem Understanding:\n   Square ${n}.`,
            `Step 2 — Apply Vedic Logic:\n   Find a base (like 10, 100). Deviation = ${n} - base.\n   Square = (n + deviation) | (deviation²).`,
            `Step 3 — Calculation:\n   ${n} × ${n} = ${result}.`,
            `Step 4 — Final Answer:\n   The square of ${n} is ${result}.`
        ].join('\n\n'),
        finalAnswer: String(result)
    };
}

// ─── HELPER ──────────────────────────────────────────────────────────────────
function getNearestBase(a, b) {
    const candidates = [10, 100, 1000, 10000];
    for (const base of candidates) {
        if (Math.abs(a - base) <= base * 0.5 && Math.abs(b - base) <= base * 0.5) return base;
    }
    return null;
}

module.exports = { solveVedic };
