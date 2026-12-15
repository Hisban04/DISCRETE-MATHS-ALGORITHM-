// Flight Finder graph: vertices are airports; directed edges are connections.
// The included routes are an educational sample, not a live/current timetable.
const originalAirports = [
{i:"KHI",n:"Jinnah International Airport",c:"Karachi",country:"Pakistan",lat:24.9065,lon:67.1608,x:105,y:270},
{i:"DXB",n:"Dubai International Airport",c:"Dubai",country:"UAE",lat:25.2532,lon:55.3657,x:245,y:205},
{i:"DOH",n:"Hamad International Airport",c:"Doha",country:"Qatar",lat:25.2731,lon:51.6081,x:245,y:335},
{i:"IST",n:"Istanbul Airport",c:"Istanbul",country:"Türkiye",lat:41.2753,lon:28.7519,x:410,y:100},
{i:"LHR",n:"Heathrow Airport",c:"London",country:"United Kingdom",lat:51.4700,lon:-0.4543,x:600,y:65},
{i:"CDG",n:"Charles de Gaulle Airport",c:"Paris",country:"France",lat:49.0097,lon:2.5479,x:600,y:160},
{i:"FRA",n:"Frankfurt Airport",c:"Frankfurt",country:"Germany",lat:50.0379,lon:8.5622,x:730,y:110},
{i:"JFK",n:"John F. Kennedy International Airport",c:"New York",country:"USA",lat:40.6413,lon:-73.7781,x:730,y:280},
{i:"SIN",n:"Changi Airport",c:"Singapore",country:"Singapore",lat:1.3644,lon:103.9915,x:410,y:390},
{i:"BKK",n:"Suvarnabhumi Airport",c:"Bangkok",country:"Thailand",lat:13.6900,lon:100.7501,x:550,y:390},
{i:"KUL",n:"Kuala Lumpur International Airport",c:"Kuala Lumpur",country:"Malaysia",lat:2.7456,lon:101.7072,x:690,y:410},
{i:"DEL",n:"Indira Gandhi International Airport",c:"New Delhi",country:"India",lat:28.5562,lon:77.1000,x:105,y:90},
{i:"BOM",n:"Chhatrapati Shivaji Maharaj International Airport",c:"Mumbai",country:"India",lat:19.0896,lon:72.8656,x:105,y:185},
{i:"CMB",n:"Bandaranaike International Airport",c:"Colombo",country:"Sri Lanka",lat:7.1808,lon:79.8841,x:245,y:430}
];
const originalRoutes = [
["KHI","DXB"],["KHI","DOH"],["KHI","BOM"],["KHI","DEL"],["DXB","DOH"],["DXB","IST"],["DXB","SIN"],["DXB","LHR"],["DOH","IST"],["DOH","LHR"],["DOH","SIN"],["DOH","CMB"],["BOM","SIN"],["BOM","CMB"],["DEL","IST"],["DEL","BKK"],["IST","LHR"],["IST","CDG"],["IST","FRA"],["LHR","CDG"],["LHR","JFK"],["CDG","FRA"],["FRA","JFK"],["SIN","BKK"],["SIN","KUL"],["BKK","KUL"],["CMB","SIN"],["DXB","KHI"],["DOH","KHI"],["BOM","KHI"],["DEL","KHI"],["DOH","DXB"],["IST","DXB"],["SIN","DXB"],["LHR","DXB"],["IST","DOH"],["LHR","DOH"],["SIN","DOH"],["CMB","DOH"],["SIN","BOM"],["CMB","BOM"],["IST","DEL"],["BKK","DEL"],["LHR","IST"],["CDG","IST"],["FRA","IST"],["CDG","LHR"],["JFK","LHR"],["FRA","CDG"],["JFK","FRA"],["BKK","SIN"],["KUL","SIN"],["KUL","BKK"],["SIN","CMB"]
];
let airports=[], routes=[], graph={}, edges=[], steps=[], stepIndex=-1, resultData=null;
const $=id=>document.getElementById(id);
const rad=x=>x*Math.PI/180;
function haversine(a,b){const dLat=rad(b.lat-a.lat),dLon=rad(b.lon-a.lon),q=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLon/2)**2;return Math.round(6371*2*Math.atan2(Math.sqrt(q),Math.sqrt(1-q)));}
function rebuild(){
 graph=Object.fromEntries(airports.map(a=>[a.i,[]]));
 edges=[];
 routes.forEach(([from,to])=>{const a=airports.find(x=>x.i===from),b=airports.find(x=>x.i===to);if(a&&b){const e={from,to,weight:haversine(a,b)};graph[from].push(e);edges.push(e);}});
 updateSelects();updateStats();draw();
}
function updateSelects(){
 const oldS=$("source").value,oldD=$("destination").value;
 ["source","destination","routeFrom","routeTo"].forEach(id=>{const el=$(id),old=el.value;el.innerHTML="";airports.forEach(a=>el.add(new Option(`${a.c} (${a.i})`,a.i)));if(airports.some(a=>a.i===old))el.value=old;});
 $("source").value=airports.some(a=>a.i===oldS)?oldS:(airports[0]?.i||"");
 $("destination").value=airports.some(a=>a.i===oldD)?oldD:(airports.find(a=>a.i==="LHR")?.i||airports[1]?.i||"");
}
function updateStats(){$("airportCount").textContent=airports.length;$("routeCount").textContent=edges.length;}
function record(message,current=null,visited=[],edge=null,path=[]){steps.push({message,current,visited:[...visited],edge,path:[...path]});}
function reconstruct(parent,start,end){if(start===end)return[start];if(!parent[end])return[];let p=[],v=end;while(v){p.unshift(v);if(v===start)break;v=parent[v];}return p[0]===start?p:[];}
function pathDistance(path){let sum=0;for(let i=0;i<path.length-1;i++){const e=graph[path[i]].find(x=>x.to===path[i+1]);if(e)sum+=e.weight;}return sum;}
// BFS: queue-based level-order exploration; returns a minimum-edge route.
function bfs(start,end){
 steps=[];const q=[start],seen=new Set([start]),parent={};record(`Start at ${start}; enqueue it.`,start,[...seen]);
 while(q.length){const u=q.shift();record(`Dequeue and visit ${u}.`,u,[...seen]);if(u===end){const path=reconstruct(parent,start,end);record(`Destination ${end} found.`,end,[...seen],null,path);return{path,visited:[...seen],message:"BFS returns a route with the fewest flight connections."};}
 for(const e of graph[u])if(!seen.has(e.to)){seen.add(e.to);parent[e.to]=u;q.push(e.to);record(`Discover ${e.to} from ${u}; enqueue it.`,e.to,[...seen],[u,e.to]);}}
 record(`No route from ${start} to ${end}.`);return{path:[],visited:[...seen],message:"No route found."};
}
// DFS: recursive depth-first exploration; returns the first path found in neighbour order.
function dfs(start,end){
 steps=[];const seen=new Set(),parent={};let found=false;
 function visit(u){seen.add(u);record(`Visit ${u}; inspect its outgoing connections.`,u,[...seen]);if(u===end)return true;
 for(const e of graph[u])if(!seen.has(e.to)){parent[e.to]=u;record(`Follow connection ${u} → ${e.to}.`,e.to,[...seen],[u,e.to]);if(visit(e.to))return true;}
 record(`No unvisited neighbour from ${u}; backtrack.`,u,[...seen]);return false;}
 found=visit(start);const path=found?reconstruct(parent,start,end):[];if(found)record(`Destination ${end} found.`,end,[...seen],null,path);return{path,visited:[...seen],message:"DFS returns the first path found; it does not guarantee minimum stops or distance."};
}
// Dijkstra: non-negative Haversine weights; simple minimum scan is O(V^2 + E).
function dijkstra(start,end){
 steps=[];const dist={},parent={},done=new Set();airports.forEach(a=>dist[a.i]=Infinity);dist[start]=0;record(`Set ${start} to 0 km; all other tentative distances are infinity.`,start,[]);
 while(done.size<airports.length){let u=null,best=Infinity;airports.forEach(a=>{if(!done.has(a.i)&&dist[a.i]<best){best=dist[a.i];u=a.i;}});if(u===null)break;done.add(u);record(`Select ${u}, the unvisited airport with the smallest distance (${best} km).`,u,[...done]);if(u===end)break;
 for(const e of graph[u]){if(done.has(e.to))continue;const candidate=dist[u]+e.weight;if(candidate<dist[e.to]){dist[e.to]=candidate;parent[e.to]=u;record(`Update ${e.to} to ${candidate.toLocaleString()} km via ${u}.`,e.to,[...done],[u,e.to]);}}}
 const path=dist[end]===Infinity?[]:reconstruct(parent,start,end);if(path.length)record(`Minimum-distance route found: ${dist[end].toLocaleString()} km.`,end,[...done],null,path);else record(`No route from ${start} to ${end}.`);return{path,visited:[...done],distance:dist[end],message:"Dijkstra minimizes the sum of the connection distances."};
}
function draw(state={}){
 const by=Object.fromEntries(airports.map(a=>[a.i,a])),seen=new Set(state.visited||[]),path=state.path||[];
 const line=edges.map(e=>{const a=by[e.from],b=by[e.to],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,sx=a.x+dx/l*19,sy=a.y+dy/l*19,ex=b.x-dx/l*21,ey=b.y-dy/l*21;const inPath=path.some((v,i)=>i<path.length-1&&v===e.from&&path[i+1]===e.to),active=state.edge&&state.edge[0]===e.from&&state.edge[1]===e.to;return `<line class="edge ${inPath||active?'active':''}" x1="${sx}" y1="${sy}" x2="${ex}" y2="${ey}" marker-end="url(#arrow)"><title>${e.from} to ${e.to}: ${e.weight} km</title></line>`;}).join("");
 const nodes=airports.map(a=>{let c="node";if(a.i===$("source").value)c+=" origin";if(a.i===$("destination").value)c+=" dest";if(seen.has(a.i))c+=" visited";if(state.current===a.i)c+=" current";if(path.includes(a.i))c+=" path";return `<g class="${c}" transform="translate(${a.x},${a.y})"><circle r="17"/><text y="3">${a.i}</text><text class="city" y="31">${a.c}</text><title>${a.n}, ${a.country}</title></g>`;}).join("");
 $("graph").innerHTML=`<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="#aebccc"/></marker></defs>${line}${nodes}`;
}
function showStep(i){if(i<0||i>=steps.length)return;stepIndex=i;const s=steps[i];draw(s);$("trace").innerHTML=steps.map((x,j)=>`<div class="trace-row ${j===i?'active':''}"><i>${String(j+1).padStart(2,"0")}</i><span>${x.message}</span></div>`).join("");$("trace").children[i]?.scrollIntoView({block:"nearest"});$("stepCount").textContent=`${i+1} / ${steps.length} STEPS`;$("prev").disabled=i===0;$("next").disabled=i===steps.length-1;}
function run(){
 const s=$("source").value,d=$("destination").value,alg=document.querySelector('input[name="algorithm"]:checked').value;if(!s||!d||s===d){alert("Choose two different airports.");return;}
 resultData=alg==="bfs"?bfs(s,d):alg==="dfs"?dfs(s,d):dijkstra(s,d);const p=resultData.path;
 $("status").textContent=p.length?"ROUTE FOUND":"NO ROUTE";
 if(!p.length){$("result").textContent=resultData.message;draw();$("trace").textContent="No route execution available.";return;}
 const stops=Math.max(0,p.length-2),dist=alg==="dijkstra"?resultData.distance:pathDistance(p);
 $("result").innerHTML=`<div class="route">${p.map((x,i)=>`${i?'<span class="arrow">→</span>':''}<span class="chip">${x}</span>`).join("")}</div><div class="metrics"><div class="metric"><small>CONNECTING STOPS</small><b>${stops}</b></div><div class="metric"><small>TOTAL DISTANCE</small><b>${Math.round(dist).toLocaleString()} km</b></div><div class="metric"><small>VISITED AIRPORTS</small><b>${resultData.visited.length}</b></div></div><p class="explain">${resultData.message}</p>`;
 showStep(0);
}
function reset(){steps=[];stepIndex=-1;$("status").textContent="READY";$("stepCount").textContent="0 STEPS";$("result").textContent="Select two airports and run an algorithm to see the result.";$("trace").textContent="Algorithm execution steps appear here.";$("prev").disabled=true;$("next").disabled=true;draw();}
function say(msg,error=false){$("dataMessage").textContent=msg;$("dataMessage").style.color=error?"#b84b4b":"#258364";}
function placeNodes(){const n=airports.length;airports.forEach((a,i)=>{if(!Number.isFinite(a.x)||!Number.isFinite(a.y)){const angle=2*Math.PI*i/n;a.x=410+300*Math.cos(angle);a.y=235+185*Math.sin(angle);}});}
function restore(){airports=originalAirports.map(a=>({...a}));routes=originalRoutes.map(x=>[...x]);placeNodes();rebuild();reset();say("Included educational dataset restored.");}
$("run").onclick=run;$("reset").onclick=reset;$("prev").onclick=()=>showStep(stepIndex-1);$("next").onclick=()=>showStep(stepIndex+1);
document.querySelectorAll('input[name="algorithm"]').forEach(x=>x.onchange=()=>document.querySelectorAll(".choice").forEach(l=>l.classList.toggle("active",l.querySelector("input").checked)));
[$("source"),$("destination")].forEach(x=>x.onchange=()=>{reset();});
$("airportForm").onsubmit=e=>{e.preventDefault();const i=$("newCode").value.trim().toUpperCase(),city=$("newCity").value.trim(),country=$("newCountry").value.trim(),lat=Number($("newLat").value),lon=Number($("newLon").value);if(!/^[A-Z0-9]{3}$/.test(i)||airports.some(a=>a.i===i)){say("Use a unique 3-character airport code.",true);return;}if(!city||!country||lat < -90||lat>90||lon < -180||lon>180){say("Enter valid airport details and coordinates.",true);return;}const n=airports.length,angle=2*Math.PI*n/(n+1);airports.push({i,n:city,c:city,country,lat,lon,x:410+300*Math.cos(angle),y:235+185*Math.sin(angle)});rebuild();reset();e.target.reset();say(`Airport ${i} added. Add directed connections to include it in routes.`);};
$("routeForm").onsubmit=e=>{e.preventDefault();const a=$("routeFrom").value,b=$("routeTo").value;if(a===b||routes.some(r=>r[0]===a&&r[1]===b)){say("Choose different airports and a connection that does not already exist.",true);return;}routes.push([a,b]);rebuild();reset();say(`Directed connection ${a} → ${b} added. Reverse direction was not added.`);};
function parseCSV(text){const rows=text.trim().split(/\r?\n/).map(line=>line.split(",").map(x=>x.trim().replace(/^"|"$/g,"")));return rows;}
$("airportFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const rows=parseCSV(await file.text()),head=rows.shift().map(x=>x.toLowerCase()),idx=k=>head.indexOf(k);["iata","city","country","latitude","longitude"].forEach(k=>{if(idx(k)<0)throw Error(`Missing CSV column: ${k}`);});const loaded=rows.filter(r=>r.length>=head.length).map(r=>({i:r[idx("iata")].toUpperCase(),n:idx("airport_name")>=0?r[idx("airport_name")]:r[idx("city")],c:r[idx("city")],country:r[idx("country")],lat:Number(r[idx("latitude")]),lon:Number(r[idx("longitude")])})).filter(a=>a.i&&a.i.length===3&&Number.isFinite(a.lat)&&Number.isFinite(a.lon));if(!loaded.length)throw Error("No valid airport rows found.");airports=loaded.map((a,i)=>({...a,x:100+(i%6)*125,y:75+Math.floor(i/6)*145}));routes=routes.filter(r=>airports.some(a=>a.i===r[0])&&airports.some(a=>a.i===r[1]));rebuild();reset();say(`${loaded.length} airport records imported. Import matching route records too.`);}catch(err){say(err.message,true);}e.target.value="";};
$("routeFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const rows=parseCSV(await file.text()),head=rows.shift().map(x=>x.toLowerCase()),a=head.indexOf("source_iata"),b=head.indexOf("destination_iata");if(a<0||b<0)throw Error("CSV must contain source_iata and destination_iata columns.");const loaded=rows.map(r=>[r[a]?.toUpperCase(),r[b]?.toUpperCase()]).filter(r=>r[0]&&r[1]&&r[0]!==r[1]&&airports.some(x=>x.i===r[0])&&airports.some(x=>x.i===r[1]));if(!loaded.length)throw Error("No route rows matched the loaded airports.");routes=loaded;rebuild();reset();say(`${loaded.length} directed route records imported.`);}catch(err){say(err.message,true);}e.target.value="";};
$("restore").onclick=restore;
restore();