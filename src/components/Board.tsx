import { useTicTacToeStore } from "../stores/useTicTacToeStore";
import { Square } from "./Square";

export function Board() {
  const { squares, handleClick, getCurrentPlayer, getWinner } =
    useTicTacToeStore();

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
