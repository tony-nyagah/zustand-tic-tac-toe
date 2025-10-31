import { useTicTacToeStore } from "./stores/useTicTacToeStore";
import { Board } from "./components/Board";
import "./App.css";

function App() {
  const { history, currentMove, jumpTo } = useTicTacToeStore();

  return (
    <div className="game">
      <div className="game-board">
        <Board />
      </div>
      <div className="game-info">
        <ol>
          {history.map((_, move) => {
            const description =
              move > 0 ? `Go to move #${move}` : "Go to game start";

            return (
              <li key={move}>
                <button onClick={() => jumpTo(move)}>{description}</button>
                {move === currentMove && " ← You are here"}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default App;
