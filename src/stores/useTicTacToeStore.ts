import { create } from "zustand";

type Player = "X" | "O";
type Square = Player | null;

interface TicTacToeState {
  // State (like Pinia's state)
  squares: Square[];
  xIsNext: boolean;
  history: Square[][];
  currentMove: number;

  // Actions (like Pinia's actions)
  handleClick: (index: number) => void;
  jumpTo: (step: number) => void;

  // Selector functions (like Pinia's getters)
  getCurrentPlayer: () => Player;
  getWinner: () => Player | null;
}

// Helper function to calculate winner
function calculateWinner(squares: Square[]): Player | null {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

export const useTicTacToeStore = create<TicTacToeState>((set, get) => ({
  // Initial state
  squares: Array(9).fill(null),
  xIsNext: true,
  history: [Array(9).fill(null)],
  currentMove: 0,

  // Selector functions (computed values)
  getCurrentPlayer: () => {
    return get().xIsNext ? "X" : "O";
  },

  getWinner: () => {
    return calculateWinner(get().squares);
  },

  // Action: Handle square click
  handleClick: (index: number) => {
    const state = get();
    const winner = state.getWinner();

    // Ignore click if square is filled or game is won
    if (state.squares[index] || winner) return;

    // Create new squares array with the move
    const newSquares = state.squares.slice();
    newSquares[index] = state.xIsNext ? "X" : "O";

    // Update history (remove future moves if we're in the past)
    const newHistory = state.history.slice(0, state.currentMove + 1);
    newHistory.push(newSquares);

    set({
      squares: newSquares,
      xIsNext: !state.xIsNext,
      history: newHistory,
      currentMove: newHistory.length - 1,
    });
  },

  // Action: Jump to a specific move in history
  jumpTo: (step: number) => {
    const { history } = get();
    set({
      squares: history[step],
      xIsNext: step % 2 === 0,
      currentMove: step,
    });
  },
}));
