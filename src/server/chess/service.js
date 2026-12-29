import { getRoom } from "../rooms/repository.js";
import { paymentContext, mainnetConfig, publicPaymentConfig, verifyPaymentContext } from "../payments/escrow.js";
import { enterPaid, paidRoomRequest } from "../payments/matches.js";
import { paidMode } from "../../domain/payments/index.js";
import { json } from "../http.js";
import { sanitizeName } from "../rooms/repository.js";
import { newChessState, applyMove, expireClock, finish, opposite, clockValues } from "../../games/chess/domain/engine.js";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const roomCode = /^[A-Z0-9]{10}$/;
const WAIT = 5 * 60 * 1000;
const get = (db,id) => db.prepare("SELECT * FROM chess_rooms WHERE id=?").bind(id).first();
const envelope = (row,g,key,now=Date.now()) => ({
  id: row.id, private: !!row.private, version: row.version,
  me: g.players.find(p=>p.key===key)?.color || null,
  game: { ...g, clocks: clockValues(g, now), turnStarted: g.phase === "playing" ? now : null,
    players: g.players.map(({key,...p})=>p) }, serverTime: now
});
async function save(db,row,g) {
  const r = await db.prepare("UPDATE chess_rooms SET state=?,status=?,updated=?,version=version+1 WHERE id=? AND version=?")
    .bind(JSON.stringify(g),g.phase,Date.now(),row.id,row.version).run();
  return r.meta.changes === 1;
}
async function join(db,row,key,name) {
  const g=JSON.parse(row.state);
  if (g.players.some(p=>p.key===key)) return envelope(row,g,key);
  if (g.phase!=="waiting" || row.updated < Date.now()-WAIT || g.players.length!==1) return null;
  g.players.push({key,name,color: opposite(g.players[0].color)});
  g.phase="playing"; g.turnStarted=Date.now();
  if (await save(db,row,g)) return envelope({...row,version:row.version+1},g,key);
  return null;
}
export async function chessAPI(req,env,path) {
  if (!env.DB) return json({error:"Chess matchmaking storage is unavailable."},503);
  const db=env.DB, key=req.headers.get("X-Player-Key");
  if (!uuid.test(key || "")) return json({error:"Invalid player session."},401);
  const paid = path.match(/^\/api\/chess\/paid\/(testnet|mainnet)\/(config|match)$/);
  if (paid) {
    const [,mode,action] = paid;
    if (action === "config" && req.method === "GET") {
      if(mode==="mainnet")return json(await mainnetConfig(env));
      const ctx=paymentContext(env,mode);
      try {await verifyPaymentContext(ctx);return json(publicPaymentConfig(ctx,mode));}
      catch(e){return json({...publicPaymentConfig(ctx,mode),enabled:false,reason:e.message});}
    }
    if (action === "match" && req.method === "POST") return enterPaid(req,env,key,paymentContext(env,mode),mode,"chess");
    return json({error:"Not found."},404);
  }
  let body={};
  if (req.method==="POST") {
    try { body=await req.json(); } catch { return json({error:"Invalid request."},400); }
    if (!body || typeof body!=="object" || Array.isArray(body)) return json({error:"Invalid request."},400);
  }
  const paidRoom = path.match(/^\/api\/chess\/paid\/room\/([A-Z0-9]{10})$/)?.[1];
  if (paidRoom) {
    const row=await getRoom(db,paidRoom);
    if (!row) return json({error:"Room not found."},404);
    const g=JSON.parse(row.state);
    if (g.gameType!=="chess" || !g.payment) return json({error:"Not a paid chess room."},409);
    return paidRoomRequest(db,paidRoom,key,req.method==="POST"?body:null,paymentContext(env,paidMode(g.payment)),"chess");
  }
  if (path==="/api/chess/match" && req.method==="POST") {
    if (body.mode && body.mode!=="free") return json({error:"Use the paid chess matchmaking endpoint for paid matches."},409);
    const name=sanitizeName(body.name);
    if (body.code) {
      const id=String(body.code).trim().toUpperCase();
      if (!roomCode.test(id)) return json({error:"Invalid room code."},400);
      for (let n=0;n<4;n++) {
        const row=await get(db,id);
        if (!row) return json({error:"Room not found."},404);
        const found=await join(db,row,key,name);
        if (found) return json(found);
      }
      return json({error:"Room is full, expired, or already started."},409);
    }
    if (!body.private) {
      const own=await db.prepare("SELECT * FROM chess_rooms WHERE status IN ('waiting','playing') AND updated>? AND EXISTS (SELECT 1 FROM json_each(state,'$.players') WHERE json_extract(value,'$.key')=?) ORDER BY updated DESC LIMIT 1")
        .bind(Date.now()-WAIT,key).first();
      if (own) return json(envelope(own,JSON.parse(own.state),key));
      const rows=await db.prepare("SELECT * FROM chess_rooms WHERE status='waiting' AND private=0 AND updated>? ORDER BY updated ASC LIMIT 10").bind(Date.now()-WAIT).all();
      for (const row of rows.results) { const r=await join(db,row,key,name); if(r) return json(r); }
    }
    const id=crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase();
    const g=newChessState([{key,name,color:"w"}]);
    const row={id,private:body.private?1:0,version:0};
    await db.prepare("INSERT INTO chess_rooms (id,private,status,version,updated,state) VALUES (?,?,?,?,?,?)")
      .bind(id,row.private,g.phase,0,Date.now(),JSON.stringify(g)).run();
    return json(envelope(row,g,key));
  }
  const id=path.match(/^\/api\/chess\/room\/([A-Z0-9]{10})$/)?.[1];
  if (!id) return json({error:"Not found."},404);
  for (let tries=0;tries<5;tries++) {
    const row=await get(db,id);
    if (!row) return json({error:"Room not found."},404);
    const g=JSON.parse(row.state);
    const me=g.players.find(p=>p.key===key);
    if (!me) return json({error:"You are not in this room."},403);
    if (g.phase==="waiting" && row.updated < Date.now()-WAIT) return json({error:"Room expired."},404);
    let changed=expireClock(g);
    if (req.method==="POST" && !changed) {
      if (body.version!==row.version) return json({error:"Match updated. Try again."},409);
      if (body.action==="leave" && g.phase==="waiting") {
        g.phase="cancelled"; changed=true;
      } else if (body.action==="resign" && g.phase==="playing") {
        finish(g,{winner:opposite(me.color),reason:"Resignation"}); changed=true;
      } else if (body.action==="move") {
        try { applyMove(g,me.color,body); changed=true; }
        catch { return json({error:"Illegal move or match not in play."},400); }
      } else return json({error:"Action unavailable."},400);
    }
    if (!changed) return json(envelope(row,g,key));
    if (await save(db,row,g)) return json(envelope({...row,version:row.version+1},g,key));
  }
  return json({error:"Room busy. Retry."},409);
}
