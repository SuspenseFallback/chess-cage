import "../css/views/puzzles/PuzzleTrainer.css";

import { Chess } from "chess.js";

import React, { useEffect, useRef, useState } from "react";

import Board from "../components/Board";
import PuzzleTrainerPanel from "../components/PuzzleTrainerPanel";
import buzz from "../assets/sounds/buzz.mp3";
import correct from "../assets/sounds/correct.mp3";
import { fromStringToArray } from "../helpers/moveFormat";
import { getNewPuzzle } from "../helpers/getNewPuzzle";
import { MARK_BAD, MARK_GOOD } from "../helpers/boardTheme";
import piecemove from "../assets/sounds/piecemove.mp3";
import useSound from "use-sound";

const PuzzleTrainer = () => {
  const [color, set_color] = useState("w");
  const [game] = useState(() => new Chess());
  const [start, set_start] = useState(false);
  const [puzzle, set_puzzle] = useState(false);
  const [position, set_position] = useState("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  const [solution, set_solution] = useState([]);
  const [puzzle_end, set_puzzle_end] = useState(false);
  const [wrong, set_wrong] = useState(false);
  const [show_solution, set_show_solution] = useState(false);

  const [rating_min_max, set_rating_min_max] = useState("w");
  const [stop_after_puzzle, set_stop_after_puzzle] = useState(true);
  const [theme, set_theme] = React.useState([]);

  const [playPieceMove] = useSound(piecemove);
  const [playBuzz] = useSound(buzz);
  const [playCorrect] = useSound(correct);
  const [flash, set_flash] = useState(null);
  const blinkTimers = useRef([]);

  useEffect(() => {
    document.title = "The Chessverse | Train with puzzles";
  }, []);

  // Play the opponent's reply whenever it is their turn
  useEffect(() => {
    if (!solution.length || game.turn() === color) {
      return;
    }
    const timer = setTimeout(() => {
      onDrop(solution[0][0], solution[0][1]);
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solution]);

  const stopBlink = () => {
    blinkTimers.current.forEach(clearTimeout);
    set_flash(null);
  };

  const blink = (square, flashColor, times) => {
    stopBlink();
    blinkTimers.current = Array.from({ length: times * 2 }, (_, i) =>
      setTimeout(
        () => set_flash(i % 2 ? null : { square, color: flashColor }),
        i * 100
      )
    );
  };

  const onDrop = (sourceSquare, targetSquare) => {
    try {
      game.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: "q", // always promote to a queen for example simplicity
      });
    } catch {
      return "snapback";
    }

    if (sourceSquare !== solution[0][0] || targetSquare !== solution[0][1]) {
      game.undo();
      playBuzz();
      set_puzzle_end(true);
      set_wrong(true);
      blink(targetSquare, MARK_BAD, 2);
      return "snapback";
    }

    if (solution.length === 1) {
      playCorrect();
      set_puzzle_end(true);
      blink(targetSquare, MARK_GOOD, 3);
    }

    set_position(game.fen());
    set_solution((moves) => moves.slice(1));
    playPieceMove();
    return true;
  };

  const getPuzzle = () => {
    stopBlink();
    set_wrong(false);
    const puzzle = getNewPuzzle();
    set_puzzle(puzzle);
    const formattedMoves = [];
    puzzle.moves.split(" ").forEach((move) => {
      formattedMoves.push(fromStringToArray(move));
    });
    set_solution(formattedMoves);
    console.log(puzzle.moves);
    set_start(true);
    set_puzzle_end(false);
    set_show_solution(false);
    set_position(puzzle.fen);
    game.load(puzzle.fen);
    set_color(puzzle.fen.split(" ")[1] === "w" ? "b" : "w");
  };

  const show_solution_squares = () => {
    set_show_solution(true);
  };

  const retry = () => {
    stopBlink();
    set_wrong(false);
    set_puzzle_end(false);
    set_show_solution(false);

    // format puzzle moves
    const formattedMoves = [];
    puzzle.moves.split(" ").forEach((move) => {
      formattedMoves.push(fromStringToArray(move));
    });

    set_solution(formattedMoves);
    set_start(true);
    set_puzzle_end(false);

    // Load position
    set_position(puzzle.fen);
    game.load(puzzle.fen);
    set_color(puzzle.fen.split(" ")[1] === "w" ? "b" : "w");
  };

  return (
    <div className="page-wrapper">
      {/* The board */}
      <div className="puzzle-wrapper">
        <Board
          color={color}
          position={position}
          onDrop={onDrop}
          isInteractive={start && !wrong}
          game={game}
          flash={flash}
          highlightedSquares={
            show_solution && solution[0] ? solution[0] : undefined
          }
        />
      </div>
      {/* The panel on the right side of the screen*/}
      <div className="puzzle-box-wrapper">
        <PuzzleTrainerPanel
          getNewPuzzle={getPuzzle}
          rating_min_max={rating_min_max}
          set_rating_min_max={set_rating_min_max}
          stop_after_puzzle={stop_after_puzzle}
          set_stop_after_puzzle={set_stop_after_puzzle}
          puzzle_end={puzzle_end}
          theme={theme}
          set_theme={set_theme}
          wrong={wrong}
          start={start}
          retry={retry}
          show_solution_squares={show_solution_squares}
        />
      </div>
    </div>
  );
};

export default PuzzleTrainer;
