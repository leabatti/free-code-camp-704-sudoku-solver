class SudokuSolver {
  // Validates the puzzle string format and content
  validate(puzzleString) {
    if (!puzzleString) {
      return { valid: false, error: 'Required field missing' };
    }

    if (puzzleString.length !== 81) {
      return {
        valid: false,
        error: 'Expected puzzle to be 81 characters long',
      };
    }

    if (/[^1-9.]/.test(puzzleString)) {
      return { valid: false, error: 'Invalid characters in puzzle' };
    }

    return { valid: true };
  }

  // Converts row letter (A–I) to numeric index (1–9)
  rowLetterToIndex(row) {
    switch (row.toUpperCase()) {
      case 'A': return 1;
      case 'B': return 2;
      case 'C': return 3;
      case 'D': return 4;
      case 'E': return 5;
      case 'F': return 6;
      case 'G': return 7;
      case 'H': return 8;
      case 'I': return 9;
      default: return 'none';
    }
  }

  // Checks if placing a value in the specified row is valid
  checkRowPlacement(puzzleString, row, column, value) {
    let grid = this.transform(puzzleString);
    row = this.rowLetterToIndex(row);
    value = parseInt(value);

    // If value already exists at the target cell, placement is valid
    if (grid[row - 1][column - 1] === value) return true;

    // Scan the row for conflicts
    for (let i = 0; i < 9; i++) {
      if (grid[row - 1][i] === value) return false;
    }

    return true;
  }

  // Checks if placing a value in the specified column is valid
  checkColPlacement(puzzleString, row, column, value) {
    let grid = this.transform(puzzleString);
    row = this.rowLetterToIndex(row);
    value = parseInt(value);

    if (grid[row - 1][column - 1] === value) return true;

    // Scan the column for conflicts
    for (let i = 0; i < 9; i++) {
      if (grid[i][column - 1] === value) return false;
    }

    return true;
  }

  // Checks if placing a value in the 3x3 region is valid
  checkRegionPlacement(puzzleString, row, column, value) {
    let grid = this.transform(puzzleString);
    row = this.rowLetterToIndex(row);
    value = parseInt(value);

    if (grid[row - 1][column - 1] === value) return true;

    // Calculate top-left corner of the region
    let startRow = Math.floor((row - 1) / 3) * 3;
    let startCol = Math.floor((column - 1) / 3) * 3;

    // Scan the 3x3 region for conflicts
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[startRow + i][startCol + j] === value) return false;
      }
    }

    return true;
  }

  // Recursive backtracking algorithm to solve the Sudoku grid
  solveSudoku(grid, row, column) {
    // If reached the end of the grid, return the solution
    if (row === 8 && column === 9) {
      return grid;
    }

    // Move to next row if column exceeds bounds
    if (column === 9) {
      row++;
      column = 0;
    }

    // Skip filled cells
    if (grid[row][column] != 0) {
      return this.solveSudoku(grid, row, column + 1);
    }

    // Try placing digits 1–9
    for (let num = 1; num < 10; num++) {
      if (this.isSafe(grid, row, column, num)) {
        grid[row][column] = num;

        if (this.solveSudoku(grid, row, column + 1)) {
          return grid;
        }

        // Backtrack if placement fails
        grid[row][column] = 0;
      }
    }

    return false;
  }

  // Checks if a number can be safely placed at a given cell
  isSafe(grid, row, column, num) {
    // Check row
    for (let x = 0; x < 9; x++) {
      if (grid[row][x] === num) return false;
    }

    // Check column
    for (let x = 0; x < 9; x++) {
      if (grid[x][column] === num) return false;
    }

    // Check 3x3 region
    let startRow = row - (row % 3);
    let startCol = column - (column % 3);

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[startRow + i][startCol + j] === num) return false;
      }
    }

    return true;
  }

  // Converts puzzle string into a 2D grid (array of arrays)
  transform(puzzleString) {
    let grid = [];

    for (let i = 0; i < 9; i++) {
      let row = puzzleString
        .slice(i * 9, i * 9 + 9)
        .split('')
        .map((c) => (c === '.' ? 0 : +c));
      grid.push(row);
    }

    return grid;
  }

  // Converts a 2D grid back into a puzzle string
  transformBack(grid) {
    return grid.flat().join('');
  }

  // Validates and solves the puzzle string
  solve(puzzleString) {
    if (puzzleString.length !== 81) return false;
    if (/[^0-9.]/g.test(puzzleString)) return false;

    let grid = this.transform(puzzleString);
    let solved = this.solveSudoku(grid, 0, 0);

    if (!solved) return false;

    return this.transformBack(solved);
  }
}

module.exports = SudokuSolver;
