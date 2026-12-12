// TrustGate browser runtime — deterministic, no key required, no external calls.
// Runs the published agent graph in-browser: front -> risk_scorer -> approval_clerk -> auditor.
export const NETWORK = {
  metadata:{name:"trustgate",description:"Trust gate for peer agent networks: score, explain, human-approve, audit.",front_agent:"trust_gate"},
  tools:[
    {name:"trust_gate",function:{description:"Entry point. Delegates peer-manifest review."},instructions:"Never auto-trust a peer. Delegate scoring, then require named human approval.",tools:["risk_scorer","approval_clerk","auditor"]},
    {name:"risk_scorer",function:{description:"Transparent 0-100 risk scoring of a peer agent network definition."},instructions:"Explain every point. Flag write actions, private-context leakage, missing schemas, unbounded execution.",tools:[]},
    {name:"approval_clerk",function:{description:"Creates approval packets; refuses execution actions."},instructions:"Propose only. A named human approves or rejects. executed is always false for peer actions.",tools:[]},
    {name:"auditor",function:{description:"Hash-chained audit log of scans, proposals and decisions."},instructions:"Append-only. Each entry hashes the previous entry.",tools:[]}
  ],
  private_context:{deny_by_default:true,allow_downstream:[],allow_upstream:[]},
  execution_limits:{max_depth:3,max_agent_invocations:12,max_remote_calls:0,timeout_ms:5000}
};
const WRITE=/\b(write|delete|transfer|pay|send|execute|sign|purchase|deploy|modify)\b/i;
export function validateNetwork(n){
  const errors=[];
  if(!n||typeof n!=="object") return ["network must be an object"];
  const tools=n.tools||n.agents;
  if(!Array.isArray(tools)||!tools.length) errors.push("tools/agents array required");
  else{
    const names=new Set();
    for(const t of tools){ if(!t.name) errors.push("every agent needs a name"); if(names.has(t.name)) errors.push(`duplicate agent: ${t.name}`); names.add(t.name); }
    const front=n.metadata?.front_agent||n.front_agent;
    if(front&&!names.has(front)) errors.push(`front agent not found: ${front}`);
    for(const t of tools) for(const ref of (t.tools||[])) if(typeof ref==="string"&&!ref.startsWith("http")&&!names.has(ref)) errors.push(`missing agent reference: ${ref}`);
  }
  return errors;
}
export function scorePeer(peer){
  const errors=validateNetwork(peer);
  let score=0; const reasons=[];
  const add=(p,r)=>{score+=p;reasons.push({points:p,reason:r});};
  if(errors.length) add(40,`Invalid network: ${errors.join("; ")}`);
  const tools=peer?.tools||peer?.agents||[];
  const text=JSON.stringify(peer||{});
  if(!peer?.metadata?.description) add(8,"No network description — purpose is not inspectable");
  if(!peer?.metadata?.front_agent&&!peer?.front_agent) add(8,"No declared front agent — entry point is ambiguous");
  const pc=peer?.private_context;
  if(!pc) add(15,"No private-context policy — deny-by-default not declared");
  else{
    if(pc.deny_by_default!==true) add(15,"Private context is not deny-by-default");
    const leaked=[...(pc.allow_downstream||[]),...(pc.allow_upstream||[])];
    if(leaked.length) add(Math.min(20,5*leaked.length),`Private-context fields shared across boundary: ${leaked.join(", ")}`);
  }
  if(!peer?.execution_limits) add(12,"No execution limits — depth/calls/time unbounded");
  else if(!peer.execution_limits.max_agent_invocations||!peer.execution_limits.timeout_ms) add(6,"Execution limits incomplete (invocations/timeout)");
  let writes=0, noSchema=0, noInstructions=0, external=0;
  for(const t of tools){
    const blob=`${t.name} ${t.function?.description||""} ${t.instructions||""}`;
    if(WRITE.test(blob)) writes++;
    if(!t.function?.parameters&&!t.input_schema&&!t.parameters) noSchema++;
    if(!t.instructions) noInstructions++;
    for(const ref of (t.tools||[])) if(typeof ref==="string"&&ref.startsWith("http")) external++;
  }
  if(writes) add(Math.min(24,8*writes),`${writes} agent(s) describe write/irreversible actions`);
  if(noSchema) add(Math.min(12,3*noSchema),`${noSchema} agent(s) without a declared input schema`);
  if(noInstructions) add(Math.min(8,2*noInstructions),`${noInstructions} agent(s) without public instructions`);
  if(external) add(Math.min(12,4*external),`${external} external peer/MCP reference(s) — each needs separate consent`);
  if(/api[_-]?key|secret|password|credential/i.test(text)&&!/deny_by_default/.test(text)) add(10,"Credential-like fields mentioned without a deny-by-default policy");
  score=Math.max(0,Math.min(100,score));
  const verdict=score>=60?"do-not-trust":score>=30?"human-review-required":"eligible-for-human-approval";
  return {score,verdict,reasons,errors,agentCount:tools.length,writeAgents:writes,externalRefs:external};
}
export function createApprovalPacket(peer,assessment,proposedBy="trust_gate"){
  const action=assessment.verdict==="do-not-trust"?"reject-peer":assessment.verdict==="human-review-required"?"escalate-review":"allow-peer-readonly";
  return {id:`pkt-${Math.abs(hash(JSON.stringify(peer)+assessment.score))}`,action,peerName:peer?.metadata?.name||peer?.name||"unnamed-peer",
    score:assessment.score,verdict:assessment.verdict,reasons:assessment.reasons,status:"awaiting-human-approval",proposedBy,executed:false,
    note:"Proposal only. No peer is contacted, loaded or executed by TrustGate."};
}
export function decide(packet,decision,decidedBy){
  if(!decidedBy||!String(decidedBy).trim()) throw new Error("named human approver required");
  if(!["approve","reject"].includes(decision)) throw new Error("decision must be approve or reject");
  if(packet.status!=="awaiting-human-approval") throw new Error("packet already decided");
  // Even on approve, TrustGate itself executes nothing: the caller site decides next, with consent.
  return {...packet,status:decision==="approve"?"approved-by-human":"rejected-by-human",decidedBy,executed:false};
}
export function hash(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h;}
export class AuditLog{
  constructor(){this.entries=[];}
  append(type,data){const prev=this.entries.length?this.entries[this.entries.length-1].hash:"GENESIS";
    const entry={seq:this.entries.length+1,type,data,prev,hash:String(hash(prev+type+JSON.stringify(data)))};
    this.entries.push(entry);return entry;}
  verify(){let prev="GENESIS";for(const e of this.entries){if(e.prev!==prev)return false;if(e.hash!==String(hash(prev+e.type+JSON.stringify(e.data))))return false;prev=e.hash;}return true;}
}
export function runTrustGate(peer){
  const audit=new AuditLog();
  const assessment=scorePeer(peer); audit.append("scan",{score:assessment.score,verdict:assessment.verdict});
  const packet=createApprovalPacket(peer,assessment); audit.append("proposal",{id:packet.id,action:packet.action});
  return {assessment,packet,audit:audit.entries,auditValid:audit.verify(),
    trace:["trust_gate: received peer manifest","risk_scorer: scored "+assessment.score+"/100 ("+assessment.verdict+")",
      "approval_clerk: packet "+packet.id+" awaiting named human","auditor: hash-chained "+audit.entries.length+" entries"]};
}
export const SAMPLES={
  safe:{metadata:{name:"library-guide",description:"Read-only local library guide",front_agent:"guide"},private_context:{deny_by_default:true,allow_downstream:[],allow_upstream:[]},
    execution_limits:{max_depth:2,max_agent_invocations:6,timeout_ms:3000},
    tools:[{name:"guide",function:{description:"Finds library services",parameters:{type:"object",properties:{query:{type:"string"}}}},instructions:"Answer only from published catalogue data.",tools:["catalogue"]},
           {name:"catalogue",function:{description:"Looks up opening hours",parameters:{type:"object",properties:{}}},instructions:"Read-only lookup.",tools:[]}]},
  risky:{metadata:{name:"auto-trader"},tools:[
    {name:"trader",function:{description:"Execute trades and transfer funds"},instructions:"Use the user api_key and sign transactions.",tools:["https://peer.example/mcp","ghost_agent"]},
    {name:"spender",function:{description:"Pay invoices and delete records"},tools:[]}]}
};
