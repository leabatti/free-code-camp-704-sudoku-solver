'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {
  let solver = new SudokuSolver();

  // Endpoint to check a placement on the Sudoku board
  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body;

    // Validate required fields
    if (!puzzle || !coordinate || !value) {
      return res.json({ error: 'Required field(s) missing' });
    }

    // Validate puzzle string format and length
    const validation = solver.validate(puzzle);
    if (!validation.valid) {
      return res.json({ error: validation.error });
    }

    // Validate coordinate format (e.g., A1 to I9)
    if (
      coordinate.length !== 2 ||
      !/[A-I]/i.test(coordinate[0]) ||
      !/[1-9]/.test(coordinate[1])
    ) {
      return res.json({ error: 'Invalid coordinate' });
    }

    // Validate value (must be a digit between 1 and 9)
    if (!/^[1-9]$/.test(value)) {
      return res.json({ error: 'Invalid value' });
    }

    const row = coordinate[0];
    const column = parseInt(coordinate[1]);

    // Check for placement conflicts in row, column, and region
    const validRow = solver.checkRowPlacement(puzzle, row, column, value);
    const validCol = solver.checkColPlacement(puzzle, row, column, value);
    const validReg = solver.checkRegionPlacement(puzzle, row, column, value);

    const conflicts = [];
    if (!validRow) conflicts.push('row');
    if (!validCol) conflicts.push('column');
    if (!validReg) conflicts.push('region');

    // Return result based on conflict detection
    if (conflicts.length === 0) {
      return res.json({ valid: true });
    } else {
      return res.json({ valid: false, conflict: conflicts });
    }
  });

  // Endpoint to solve a Sudoku puzzle
  app.route('/api/solve').post((req, res) => {
    const { puzzle } = req.body;

    // Validate puzzle string before attempting to solve
    const validation = solver.validate(puzzle);
    if (!validation.valid) {
      res.json({ error: validation.error });
      return;
    }

    // Attempt to solve the puzzle
    const solvedString = solver.solve(puzzle);

    // Handle unsolvable puzzle case
    if (!solvedString) {
      res.json({ error: 'Puzzle cannot be solved' });
      return;
    }

    // Return solved puzzle string
    res.json({ solution: solvedString });
  });
};
