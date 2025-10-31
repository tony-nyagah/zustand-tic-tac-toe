# Tic-Tac-Toe with Zustand 🎮

A classic Tic-Tac-Toe game built with React and Zustand state management, featuring time-travel functionality to replay moves.

## 🎯 What This App Does

This is an interactive Tic-Tac-Toe game where:

- Two players (X and O) take turns clicking squares
- The game detects when someone wins
- You can travel back in time to any previous move
- The game maintains a complete history of all moves

## 📁 Project Structure

```
src/
├── stores/
│   └── useTicTacToeStore.ts    # Zustand store (state management)
├── components/
│   ├── Board.tsx               # Game board with 3x3 grid
│   └── Square.tsx              # Individual square button
├── App.tsx                     # Main app with move history
├── App.css                     # Styling
└── main.tsx                    # React entry point
```

## 🧠 How Zustand Works (For Vue/Pinia Developers)

### Core Concepts Comparison

| Pinia (Vue)     | Zustand (React)    | Description                        |
| --------------- | ------------------ | ---------------------------------- |
| `defineStore()` | `create()`         | Creates a store                    |
| `state`         | State properties   | Data stored in the store           |
| `actions`       | Functions          | Methods that modify state          |
| `getters`       | Selector functions | Computed/derived values            |
| `useStore()`    | `useStore()`       | Hook to access store in components |

### Key Differences

1. **No Provider Needed**: Unlike Pinia which needs `app.use(pinia)`, Zustand stores work immediately after creation
2. **Selectors are Functions**: Getters must be functions, not JavaScript getters
3. **Direct Mutation with `set()`**: Zustand uses `set()` to update state (similar to Pinia's `$patch()`)
4. **`get()` for Reading State**: Inside actions, use `get()` to read current state

## 🔧 How the Game Works

### 1. **The Store** (`useTicTacToeStore.ts`)

The brain of the application. It manages all game state and logic.

#### State Properties

```typescript
{
  squares: Square[];      // Current board state (9 squares)
  xIsNext: boolean;       // Whose turn is it?
  history: Square[][];    // Array of all previous board states
  currentMove: number;    // Which move we're currently viewing
}
```

**Example:**

```typescript
// Initial state
squares: [null, null, null, null, null, null, null, null, null];
xIsNext: true;
history: [[null, null, null, null, null, null, null, null, null]];
currentMove: 0;

// After X clicks square 0
squares: ["X", null, null, null, null, null, null, null, null];
xIsNext: false;
history: [
  [null, null, null, null, null, null, null, null, null],
  ["X", null, null, null, null, null, null, null, null],
];
currentMove: 1;
```

#### Selector Functions (Computed Values)

These are like Pinia's getters - they calculate values based on state:

```typescript
getCurrentPlayer: () => Player;
// Returns 'X' or 'O' based on xIsNext

getWinner: () => Player | null;
// Checks all winning combinations and returns winner or null
```

**Why functions and not properties?**

```typescript
// ❌ Doesn't work in Zustand
get winner() {
  return calculateWinner(get().squares);
}

// ✅ Works in Zustand
getWinner: () => {
  return calculateWinner(get().squares);
}
```

#### Actions

**`handleClick(index: number)`** - When a player clicks a square:

1. **Get current state**: `const state = get()`
2. **Validate move**: Check if square is empty and game isn't won
3. **Create new board**: Copy `squares` array and add player's mark
4. **Update history**: Trim future history (if time-traveling) and append new state
5. **Update store**: Call `set()` with new state

```typescript
handleClick: (index: number) => {
  const state = get();
  const winner = state.getWinner();

  // Validation
  if (state.squares[index] || winner) return;

  // Create new board
  const newSquares = state.squares.slice();
  newSquares[index] = state.xIsNext ? "X" : "O";

  // Update history (removes "future" if we're in the past)
  const newHistory = state.history.slice(0, state.currentMove + 1);
  newHistory.push(newSquares);

  // Update store
  set({
    squares: newSquares,
    xIsNext: !state.xIsNext,
    history: newHistory,
    currentMove: newHistory.length - 1,
  });
};
```

**`jumpTo(step: number)`** - Time travel to a specific move:

```typescript
jumpTo: (step: number) => {
  const { history } = get();
  set({
    squares: history[step], // Load board from history
    xIsNext: step % 2 === 0, // Even moves = X's turn
    currentMove: step,
  });
};
```

### 2. **The Components**

#### `Square.tsx` - Individual Button

The simplest component - just a button that displays X, O, or nothing:

```typescript
<button onClick={onSquareClick}>
  {value} {/* 'X', 'O', or null */}
</button>
```

#### `Board.tsx` - The Game Board

1. **Subscribe to store**: `const { squares, handleClick, getCurrentPlayer, getWinner } = useTicTacToeStore()`
2. **Compute display**: Determine if there's a winner or whose turn it is
3. **Render grid**: Create 3x3 grid of Square components
4. **Pass callbacks**: Each square gets a click handler with its index

```typescript
export function Board() {
  // Subscribe to Zustand store
  const { squares, handleClick, getCurrentPlayer, getWinner } =
    useTicTacToeStore();

  // Call selector functions to get computed values
  const winner = getWinner();
  const currentPlayer = getCurrentPlayer();

  const status = winner ? `Winner: ${winner}` : `Next player: ${currentPlayer}`;

  return (
    <>
      <div className="status">{status}</div>
      <div className="board">
        {[0, 1, 2].map((row) => (
          <div key={row} className="board-row">
            {[0, 1, 2].map((col) => {
              const index = row * 3 + col;
              return (
                <Square
                  key={index}
                  value={squares[index]}
                  onSquareClick={() => handleClick(index)}
                />
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
```

#### `App.tsx` - Move History

1. **Subscribe to store**: Get `history`, `currentMove`, and `jumpTo`
2. **Render Board**: Show the current game board
3. **Render History**: Map over history array to create time-travel buttons

```typescript
function App() {
  const { history, currentMove, jumpTo } = useTicTacToeStore();

  return (
    <div className="game">
      <div className="game-board">
        <Board />
      </div>
      <div className="game-info">
        <ol>
          {history.map((_, move) => (
            <li key={move}>
              <button onClick={() => jumpTo(move)}>
                {move > 0 ? `Go to move #${move}` : "Go to game start"}
              </button>
              {move === currentMove && " ← You are here"}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
```

## 🔄 How Zustand Updates Components

### Reactivity System

When you call `set()` in Zustand:

1. **State updates**: Zustand merges the new state
2. **Subscriptions triggered**: All components using the store are notified
3. **React re-renders**: Components re-render with new data

```typescript
// In store
set({ squares: newSquares, xIsNext: !xIsNext });

// Components automatically re-render
const { squares, xIsNext } = useTicTacToeStore();
```

### Selective Subscriptions (Performance Optimization)

You can subscribe to only specific parts of the store:

```typescript
// ❌ Re-renders on ANY store change
const store = useTicTacToeStore();

// ✅ Only re-renders when squares changes
const squares = useTicTacToeStore((state) => state.squares);

// ✅ Only re-renders when winner changes
const winner = useTicTacToeStore((state) => state.getWinner());
```

## 🎯 Game Flow Example

Let's trace what happens when X clicks the first square:

1. **User clicks** → `Square` component calls `onSquareClick()`
2. **Event bubbles up** → Calls `handleClick(0)` from store
3. **Store validates** → Checks if square 0 is empty and no winner exists
4. **Store updates** → Creates new state:
   ```typescript
   {
     squares: ['X', null, null, null, null, null, null, null, null],
     xIsNext: false,  // Now O's turn
     history: [...oldHistory, newSquares],
     currentMove: 1
   }
   ```
5. **Components re-render** → Board and App components get new data
6. **UI updates** → Square shows 'X', status shows "Next player: O"

## 🕰️ Time Travel Feature

The history array stores every board state:

```typescript
history: [
  [null, null, null, null, null, null, null, null, null], // Move 0: Start
  ["X", null, null, null, null, null, null, null, null], // Move 1: X's turn
  ["X", "O", null, null, null, null, null, null, null], // Move 2: O's turn
  ["X", "O", "X", null, null, null, null, null, null], // Move 3: X's turn
];
```

When you click "Go to move #2":

- `jumpTo(2)` is called
- `squares` is set to `history[2]`
- `xIsNext` is calculated from move number (even = X's turn)
- Board displays the state from move 2

**Branching Timeline**: If you go back and make a different move, future history is erased:

```typescript
const newHistory = state.history.slice(0, state.currentMove + 1);
newHistory.push(newSquares);
```

## 🚀 Running the App

```bash
# Install dependencies
npm install

# Install Zustand
npm install zustand

# Run development server
npm run dev
```

## 🎓 Key Takeaways for Pinia Developers

1. **No setup needed**: Just `create()` and start using
2. **Hooks everywhere**: Call `useTicTacToeStore()` in any component
3. **Immutable updates**: Always create new arrays/objects with `set()`
4. **Functions for getters**: Use `getWinner: () => ...` instead of `get winner()`
5. **Manual optimization**: Use selectors to prevent unnecessary re-renders
6. **Simple and minimal**: Zustand has less boilerplate than Pinia

## 🔗 Resources

- [Zustand Documentation](https://zustand.docs.pmnd.rs/)
- [React Tutorial - Tic-Tac-Toe](https://react.dev/learn/tutorial-tic-tac-toe)
- [Zustand vs Pinia Comparison](https://zustand.docs.pmnd.rs/guides/tutorial-tic-tac-toe)
