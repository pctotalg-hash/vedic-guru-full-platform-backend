const { solveVedic } = require('../services/vedicSolver');

exports.vedicSolver = async (req, res) => {
    try {
        const { expression } = req.body;
        if (!expression || expression.trim() === '') {
            return res.status(400).json({ message: 'Expression is required' });
        }
        const solution = solveVedic(expression.trim());
        res.json({ success: true, data: solution });
    } catch (err) {
        console.error('Vedic solver error:', err);
        res.status(500).json({ success: false, message: 'Solver error', error: err.message });
    }
};
