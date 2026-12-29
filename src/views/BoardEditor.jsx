import Board from "../components/Board";

const BoardEditor = () => (
  <div className="editor">
    <Board
      color="w"
      position="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    />
  </div>
);

export default BoardEditor;
