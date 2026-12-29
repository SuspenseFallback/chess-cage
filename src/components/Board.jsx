import "../css/components/Board.css";

import { useEffect, useRef, useState } from "react";
import {
  DARK_SQUARE,
  HIGHLIGHT,
  LIGHT_SQUARE,
  MARK_ALT,
  MARK_BAD,
  MARK_GOOD,
  SELECTED,
} from "../helpers/boardTheme";
import { throw_err, throw_warning } from "../helpers/throw_err";

import { Chessboard } from "react-chessboard";

const toStyles = (squares = [], color) =>
  Object.fromEntries(
    squares.map((square) => [square, { backgroundColor: color }])
  );

const Board = ({
  color = throw_err(400, "Color is required"),
  position = throw_warning(
    "Adding a position is advised so as not to cause problems.",
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
  ),
  isInteractive = true,
  highlightedSquares,
  flash,
  onDrop = () => {},
  game,
  highlight = true,
}) => {
  const keys = useRef({ altKey: false, shiftKey: false });
  const [selected, set_selected] = useState("");
  const [marks, set_marks] = useState({});
  const [last_position, set_last_position] = useState(position);

  // Selections and right-click marks never outlive the position they were made on
  if (position !== last_position) {
    set_last_position(position);
    set_selected("");
    set_marks({});
  }

  useEffect(() => {
    const trackKeys = (e) => {
      keys.current = { altKey: e.altKey, shiftKey: e.shiftKey };
    };

    window.addEventListener("keydown", trackKeys);
    window.addEventListener("keyup", trackKeys);
    return () => {
      window.removeEventListener("keydown", trackKeys);
      window.removeEventListener("keyup", trackKeys);
    };
  }, []);

  const clearSquares = () => {
    set_selected("");
    set_marks({});
  };

  const markSquare = ({ square }) => {
    if (!highlight) return;

    const { altKey, shiftKey } = keys.current;
    let mark = HIGHLIGHT;
    if (altKey && shiftKey) mark = MARK_BAD;
    else if (shiftKey) mark = MARK_GOOD;
    else if (altKey) mark = MARK_ALT;

    set_marks((prev) => ({ ...prev, [square]: { backgroundColor: mark } }));
  };

  const tryMove = (from, to) => {
    if (!game || game.turn() !== color) return false;

    const result = onDrop(from, to);
    return result !== "snapback" && result !== false;
  };

  const onSquareClick = ({ square }) => {
    set_marks({});
    if (!isInteractive || !game) return;

    if (square === selected) {
      set_selected("");
    } else if (game.get(square)?.color === color) {
      set_selected(square);
    } else {
      set_selected("");
      if (selected) tryMove(selected, square);
    }
  };

  const dropPiece = ({ sourceSquare, targetSquare }) => {
    clearSquares();
    return tryMove(sourceSquare, targetSquare);
  };

  const squareStyles = {
    ...toStyles(highlightedSquares, HIGHLIGHT),
    ...marks,
    ...(selected && toStyles([selected], SELECTED)),
    ...(flash && toStyles([flash.square], flash.color)),
  };

  return (
    <div className="board">
      <Chessboard
        options={{
          position,
          allowDragging: isInteractive,
          onPieceDrop: dropPiece,
          onSquareRightClick: markSquare,
          onSquareClick: onSquareClick,
          allowDrawingArrows: false,
          lightSquareStyle: { backgroundColor: LIGHT_SQUARE },
          darkSquareStyle: { backgroundColor: DARK_SQUARE },
          squareStyles,
          boardOrientation: color === "w" ? "white" : "black",
          showNotation: false,
          showAnimations: false,
        }}
      />
    </div>
  );
};

export default Board;
