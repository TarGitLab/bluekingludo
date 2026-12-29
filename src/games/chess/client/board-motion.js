// A piece keeps its starting-square identity for the entire game, including
// castling, captures and promotions. History never changes gameplay or rules.
const files = "abcdefgh";
const backRank = "rnbqkbnr";
export const pieceGlyphs = { k:"♚", q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
export const pieceNames = { k:"king", q:"queen", r:"rook", b:"bishop", n:"knight", p:"pawn" };
export const colorName = c => c === "w" ? "White" : "Black";

export function replayPiecePositions(history) {
  const bySquare = new Map();
  const captured = [];
  for (const color of ["w","b"]) {
    for (let i=0;i<8;i++) {
      for (const [rank,type] of [[color==="w"?1:8,backRank[i]],[color==="w"?2:7,"p"]]) {
        const square=files[i]+rank;
        bySquare.set(square,{id:square,square,type,color});
      }
    }
  }
  let lastCapture=null;
  for (const [ply,move] of history.entries()) {
    const piece=bySquare.get(move.from);
    if(!piece) throw Error("Piece history does not match the board.");
    lastCapture=null;
    const captureSquare=move.flags.includes("e")?move.to[0]+move.from[1]:move.to;
    const victim=bySquare.get(captureSquare);
    if(victim){
      lastCapture={...victim,ply:ply+1};
      captured.push(lastCapture);
      bySquare.delete(captureSquare);
    }
    bySquare.delete(move.from);
    // Move the rook as well; it keeps the same stable key during castling.
    if(move.flags.includes("k")||move.flags.includes("q")){
      const rank=move.from[1],kingSide=move.flags.includes("k");
      const rookFrom=(kingSide?"h":"a")+rank,rookTo=(kingSide?"f":"d")+rank;
      const rook=bySquare.get(rookFrom);
      if(!rook)throw Error("Castling rook is missing.");
      bySquare.delete(rookFrom);
      bySquare.set(rookTo,{...rook,square:rookTo});
    }
    bySquare.set(move.to,{...piece,square:move.to,type:move.promotion||piece.type});
  }
  return {pieces:[...bySquare.values()],captured,lastCapture};
}

export function squarePosition(square,flipped=false){
  const file=files.indexOf(square[0]),rank=Number(square[1]);
  return {x:flipped?7-file:file,y:flipped?rank-1:8-rank};
}
