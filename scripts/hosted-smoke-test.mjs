// Exercise the production Cloudflare Worker bundle, not only native Next SSR.
import { Miniflare } from "miniflare";
import { readdirSync,readFileSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const root=resolve("dist/server");
const modules=["index.js",...readdirSync(root,{recursive:true}).filter(x=>x.endsWith(".js")&&x!=="index.js")].map(x=>({type:"ESModule",path:resolve(root,x)}));
const mf=new Miniflare({modules,modulesRoot:root,compatibilityDate:"2026-05-15",compatibilityFlags:["nodejs_compat"],d1Databases:["DB"],assets:{directory:resolve("dist/client"),routerConfig:{has_user_worker:true,invoke_user_worker_ahead_of_assets:true}}});
try {
  for(const path of ["/","/games/chess","/games/ludo","/leaderboard"]){
    const response=await mf.dispatchFetch("http://local.test"+path);
    const body=await response.text();
    console.log(path,response.status,body.length,"bytes");
    assert.equal(response.status,200,path+" must serve HTML");
    assert.ok(body.includes('id="chessView"'),path+" must render Chess");
    assert.ok(body.includes('id="playView"'),path+" must render Ludo");
    assert.ok(!body.includes("Onchain receipt"),path+" must not render the removed receipt section");
    assert.ok(!body.includes('id="__next_error__"'),path+" must not render an error shell");
  }
  const db=await mf.getD1Database("DB");
  for (const statement of readFileSync("drizzle/0003_chess_rooms.sql","utf8").split("--> statement-breakpoint").map(x=>x.trim()).filter(Boolean)){
    await db.prepare(statement).run();
  }
  const response=await mf.dispatchFetch("http://local.test/api/chess/match",{method:"POST",headers:{"Content-Type":"application/json","X-Player-Key":crypto.randomUUID()},body:JSON.stringify({name:"Smoke",private:true,mode:"free"})});
  assert.equal(response.status,200,"Hosted matchmaking request");
  const result=await response.json();
  assert.equal(result.game.phase,"waiting");
  assert.equal(result.game.players.length,1);
  for(const network of ["testnet","mainnet"]){
    const config=await mf.dispatchFetch("http://local.test/api/chess/paid/"+network+"/config",{headers:{"X-Player-Key":crypto.randomUUID()}});
    assert.equal(config.status,200);assert.equal((await config.json()).enabled,false,"Missing hosted signing secrets must disable paid admissions");
  }
  console.log("Hosted D1 chess matchmaking and fail-closed paid configuration OK");
} finally { await mf.dispose(); }
