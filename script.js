/* TalentX demo application
   - Fictional sample data only
   - Browser-local persistence (localStorage)
   - Transparent, explainable matching heuristic; human review required
*/
const STORAGE_KEY = "talentx-demo-v2";
const seedEmployees = [
 {id:1,name:"Maya Patel",title:"Finance Analyst",team:"Finance",availability:60,skills:[["Excel",4,"Monthly financial reporting automation","verified"],["Python",3,"Automated reconciliation scripts","verified"],["Time-series forecasting",4,"Demand-planning project Q3","verified"],["SQL",2,"Finance data warehouse queries","verified"]]},
 {id:2,name:"Arjun Mehta",title:"Backend Engineer",team:"Engineering",availability:30,skills:[["Python",4,"Order-service and ETL delivery","verified"],["Data engineering",4,"Built retail data pipelines","verified"],["SQL",4,"Production warehouse queries","verified"],["AWS",3,"Cloud deployment review","verified"]]},
 {id:3,name:"Sara Khan",title:"Frontend Developer",team:"Engineering",availability:70,skills:[["React",4,"Customer portal release","verified"],["TypeScript",4,"Frontend component library","verified"],["UI design",3,"Design-system contributions","verified"]]},
 {id:4,name:"Dev Shah",title:"Data Scientist",team:"Product",availability:20,skills:[["Machine learning",4,"Churn prediction model","verified"],["Time-series forecasting",3,"Weekly sales forecast prototype","verified"],["Python",4,"Model development notebooks","verified"],["Statistics",4,"Experiment analysis","verified"]]},
 {id:5,name:"Neha Verma",title:"Retail Operations Lead",team:"Operations",availability:50,skills:[["Retail domain",4,"Store operations transformation","verified"],["Inventory planning",4,"Inventory optimisation programme","verified"],["Demand planning",3,"Seasonal planning workshops","verified"]]},
 {id:6,name:"Rohan Das",title:"Customer Support Specialist",team:"Customer",availability:80,skills:[["Customer research",4,"Voice-of-customer programme","verified"],["SQL",2,"Support dashboard queries","verified"],["Figma",3,"Weekend design community portfolio","verified"]]},
 {id:7,name:"Isha Rao",title:"UX Designer",team:"Design",availability:40,skills:[["Figma",4,"Mobile app redesign","verified"],["User research",4,"Customer interviews","verified"],["React",2,"Internal prototyping workshop","verified"]]},
 {id:8,name:"Kabir Singh",title:"Data Engineer",team:"Engineering",availability:10,skills:[["Data engineering",4,"Streaming ingestion platform","verified"],["Python",4,"Pipeline orchestration","verified"],["SQL",4,"Warehouse optimisation","verified"],["Airflow",3,"ETL workflow management","verified"]]},
 {id:9,name:"Ananya Bose",title:"Business Analyst",team:"Product",availability:65,skills:[["Retail domain",3,"Retail client discovery","verified"],["SQL",3,"Product analytics","verified"],["Requirements analysis",4,"POS rollout project","verified"]]},
 {id:10,name:"Vikram Joshi",title:"QA Engineer",team:"Engineering",availability:75,skills:[["Automation testing",4,"Regression test framework","verified"],["Python",3,"Test automation scripts","verified"],["React",2,"Internal admin tool support","verified"]]},
 {id:11,name:"Priya Nair",title:"Learning Partner",team:"Operations",availability:90,skills:[["Learning design",4,"Role-based learning paths","verified"],["Facilitation",4,"Technical bootcamp delivery","verified"],["Data literacy",3,"Analytics enablement","verified"]]},
 {id:12,name:"Rahul Gupta",title:"Account Manager",team:"Customer",availability:55,skills:[["Retail domain",4,"Retail account portfolio","verified"],["Stakeholder management",4,"Enterprise client delivery","verified"],["Forecasting",2,"Quarterly account forecasts","verified"]]}
];
const seedProjects = [
 {id:1,name:"Demand Forecasting Dashboard",description:"Build a dashboard for retail demand forecasting. Needs a data engineer, time-series forecasting specialist, frontend developer and retail domain expert.",status:"In progress",roles:[["Data engineering",3],["Time-series forecasting",3],["React",3],["Retail domain",3]]},
 {id:2,name:"Customer Insights Portal",description:"Create a customer analytics portal with React frontend, SQL analytics and customer research.",status:"Planning",roles:[["React",3],["SQL",3],["Customer research",3]]},
 {id:3,name:"Inventory Optimisation",description:"Improve store inventory planning using retail domain knowledge, demand planning and Python analytics.",status:"Planning",roles:[["Retail domain",3],["Demand planning",3],["Python",3]]}
];
let employees, projects;
function loadState(){
 try {
  const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
  if(saved && Array.isArray(saved.employees) && Array.isArray(saved.projects)) {
   employees=saved.employees; projects=saved.projects; return;
  }
 } catch(err){ console.warn("Could not load saved TalentX data",err); }
 employees=structuredClone(seedEmployees); projects=structuredClone(seedProjects);
}
function persist(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify({employees,projects}));}catch(err){console.warn("Could not save TalentX data",err);toast("Browser storage is unavailable; changes may not persist.");}}
loadState();
let currentMyId=1, toastTimer;
const $=id=>document.getElementById(id);
const safeNum=(v,min,max,fallback=0)=>{const n=Number(v);return Number.isFinite(n)?Math.min(max,Math.max(min,n)):fallback;};
function initials(name=""){return name.trim().split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join("").toUpperCase()||"??";}
function esc(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function skillOf(employee,skill){return employee.skills.find(x=>x[0].trim().toLowerCase()===skill.trim().toLowerCase());}
function level(n){return ["","Beginner","Basic","Intermediate","Advanced","Expert"][Number(n)]||"Unknown";}
function pillFor(n){return n>=3?"green":n===2?"amber":"red";}
function verified(skill){return (skill[3]||"verified")==="verified" && Boolean(String(skill[2]||"").trim());}
function toast(message){
 const node=$("toast"); if(!node)return;
 node.textContent=message;node.classList.add("show");
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove("show"),2800);
}
function go(view){
 document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===view));
 document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===view));
 const names={overview:"Overview",people:"People & skills",projects:"Projects",matching:"Talent matching",gaps:"Skill gaps",myprofile:"My profile"};
 $("crumb").textContent=names[view]||"Overview";
 if(view==="matching")renderMatches();if(view==="gaps")renderGaps();if(view==="myprofile")renderMyProfile();
 window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>go(button.dataset.view)));
function getCoverage(roles){
 return roles.reduce((count,[skill,required])=>count+(employees.some(e=>{const k=skillOf(e,skill);return k&&verified(k)&&k[1]>=required&&e.availability>0;})?1:0),0);
}
function renderOverview(){
 $("statPeople").textContent=employees.length;
 $("statSkills").textContent=employees.reduce((sum,e)=>sum+e.skills.filter(verified).length,0);
 $("statProjects").textContent=projects.length;
 const roles=projects.flatMap(p=>p.roles||[]), filled=getCoverage(roles);
 $("statFill").textContent=roles.length?Math.round(filled/roles.length*100)+"%":"—";
 const demand={};roles.forEach(([skill])=>demand[skill]=(demand[skill]||0)+1);
 $("demandBars").innerHTML=Object.entries(demand).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([skill,count])=>`<div class="role"><div><div class="role-title">${esc(skill)}</div><div class="role-meta">${count} project requirement${count===1?"":"s"}</div><div class="bar"><span style="width:${Math.min(100,count/Math.max(1,...Object.values(demand))*100)}%"></span></div></div><b>${count}</b></div>`).join("")||`<div class="empty">Create a project to see skill demand.</div>`;
 $("recentProjects").innerHTML=projects.map(p=>{const covered=getCoverage(p.roles);return `<tr><td><b>${esc(p.name)}</b><div class="muted small">${esc(p.status)}</div></td><td>${p.roles.length}</td><td>${covered} / ${p.roles.length}</td><td><span class="pill ${covered===p.roles.length?"green":"amber"}">${covered===p.roles.length?"Covered":"Gap identified"}</span></td></tr>`;}).join("")||`<tr><td colspan="4" class="empty">No projects yet.</td></tr>`;
}
function renderPeople(){
 const q=$("peopleSearch").value.trim().toLowerCase(),team=$("teamFilter").value;
 const list=employees.filter(e=>(!team||e.team===team)&&(!q||[e.name,e.title,e.team,...e.skills.map(s=>s[0])].join(" ").toLowerCase().includes(q)));
 $("peopleRows").innerHTML=list.map(e=>{
  const verifiedCount=e.skills.filter(verified).length;
  return `<tr><td><div class="person"><div class="avatar">${initials(e.name)}</div><div><strong>${esc(e.name)}</strong><small>${e.availability}% available</small></div></div></td><td>${esc(e.title)}<div class="muted small">${esc(e.team)}</div></td><td><div class="skilltags">${e.skills.slice(0,4).map(s=>`<span class="tag">${esc(s[0])} · ${s[1]}/5${verified(s)?"":" · pending"}</span>`).join("")}${e.skills.length>4?`<span class="tag">+${e.skills.length-4} more</span>`:""}</div></td><td><span class="pill ${verifiedCount?"green":"amber"}">${verifiedCount} verified · ${e.skills.length-verifiedCount} pending</span></td><td><button class="secondary" onclick="viewEmployee(${e.id})">View</button></td></tr>`;
 }).join("")||`<tr><td colspan="5" class="empty">No employees match your search. Try another name, skill or team.</td></tr>`;
}
function renderProjects(){
 $("projectCards").innerHTML=projects.map(p=>`<div class="card"><div class="cardhead"><span class="pill">${esc(p.status)}</span><span class="muted small">#PR-${String(p.id).padStart(3,"0")}</span></div><h2 style="font-size:17px;margin:0 0 7px">${esc(p.name)}</h2><p class="muted small">${esc(p.description)}</p><div class="skilltags" style="margin:13px 0">${p.roles.map(([s,l])=>`<span class="tag">${esc(s)} · ${level(l)}</span>`).join("")}</div><div class="cardhead"><span class="muted small">${p.roles.length} required capabilities</span><button onclick="selectMatch(${p.id})">Find talent →</button></div></div>`).join("")||`<div class="card empty">No projects yet. Add a project to start discovering internal talent.</div>`;
}
function selectMatch(id){go("matching");$("matchProject").value=String(id);renderMatches();}
function scoreCandidate(employee,skill,required){
 const evidence=skillOf(employee,skill);
 if(!evidence||!verified(evidence)||employee.availability<=0)return null;
 const proficiency=Math.min(1,evidence[1]/required);
 const availability=employee.availability/100;
 return Math.round((proficiency*.7+availability*.3)*100);
}
function renderMatches(){
 const select=$("matchProject"),previous=select.value;
 select.innerHTML=projects.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join("");
 if(projects.some(p=>String(p.id)===previous))select.value=previous;
 const project=projects.find(p=>p.id===Number(select.value));
 if(!project){$("matchSummary").innerHTML="";$("matchResults").innerHTML=`<div class="empty">Add a project before matching talent.</div>`;return;}
 $("matchSummary").innerHTML=`<h2 style="font-size:16px;margin:17px 0 5px">${esc(project.name)}</h2><p class="muted small">${esc(project.description)}</p><div class="skilltags" style="margin:12px 0 17px">${project.roles.map(([s,l])=>`<span class="tag">${esc(s)} · ${level(l)}</span>`).join("")}</div>`;
 const html=project.roles.map(([skill,required])=>{
  const ranked=employees.map(e=>({e,k:skillOf(e,skill)})).filter(x=>x.k&&verified(x.k)&&x.e.availability>0).map(x=>({...x,score:scoreCandidate(x.e,skill,required)})).sort((a,b)=>b.score-a.score);
  const top=ranked.slice(0,3), qualified=top.filter(x=>x.k[1]>=required);
  return `<div class="match-role"><div class="cardhead"><div><b>${esc(skill)}</b><div class="muted small">Required: ${level(required)}</div></div><span class="pill ${qualified.length?"green":"amber"}">${qualified.length?qualified.length+" qualified":"No qualified match"}</span></div>${top.length?top.map(({e,k,score})=>`<div class="candidate"><div class="candidate-top"><div class="person"><div class="avatar">${initials(e.name)}</div><div><strong>${esc(e.name)} ${!e.title.toLowerCase().includes(skill.toLowerCase())?'<span class="pill amber">Adjacent talent</span>':""}</strong><small>${esc(e.title)} · ${esc(e.team)}</small></div></div><div style="text-align:right"><div class="score">${score}%</div><div class="muted small">demo fit score</div></div></div><div class="skilltags" style="margin-top:10px"><span class="tag">${level(k[1])} · ${k[1]}/5</span><span class="tag">${e.availability}% available</span><span class="tag">Evidence verified</span>${k[1]<required?'<span class="tag">Below target level</span>':""}</div><div class="evidence"><b>Evidence:</b> ${esc(k[2])}</div></div>`).join(""):`<div class="empty">No verified direct-skill evidence found. Consider training or external hiring.</div>`}
  </div>`;
 }).join("");
 $("matchResults").innerHTML=html+`<div class="notice">Transparent demo heuristic: 70% proficiency fit + 30% stated availability. Candidates without verified evidence or with 0% availability are excluded. Scores are not predictions or employment decisions. Confirm evidence, interest and capacity with each employee and their manager.</div>`;
}
function aggregateDemand(){
 const demand={};
 projects.forEach(p=>p.roles.forEach(([skill,required])=>{const key=skill.toLowerCase();if(!demand[key])demand[key]={skill,roles:0,required};demand[key].roles++;demand[key].required=Math.max(demand[key].required,required);}));
 return Object.values(demand);
}
function renderGaps(){
 const demand=aggregateDemand();
 let gapCount=0;
 $("gapRows").innerHTML=demand.map(item=>{
  const candidates=employees.filter(e=>{const k=skillOf(e,item.skill);return k&&verified(k)&&k[1]>=item.required&&e.availability>0;});
  const gap=Math.max(0,item.roles-candidates.length);if(gap)gapCount++;
  const action=candidates.length>=item.roles?"Allocate with manager approval":candidates.length?"Train / source additional capacity":"Train or consider external hiring";
  return `<tr><td><b>${esc(item.skill)}</b></td><td>${item.roles} role(s)</td><td>${candidates.length} people</td><td><span class="pill ${gap?"amber":"green"}">${gap?gap+" gap(s)":"Covered"}</span></td><td>${action}</td></tr>`;
 }).join("")||`<tr><td colspan="5" class="empty">No project demand yet. Add a project to calculate skill gaps.</td></tr>`;
 $("gapCount").textContent=gapCount;
}
function renderMyProfile(){
 const e=employees.find(x=>x.id===currentMyId);
 if(!e){$("myProfileCard").innerHTML=`<div class="empty">Your demo profile is not available.</div>`;return;}
 $("myProfileCard").innerHTML=`<div class="profilehead"><div class="avatar">${initials(e.name)}</div><div><h3>${esc(e.name)}</h3><div class="muted small">${esc(e.title)} · ${esc(e.team)} · ${e.availability}% available</div></div><span class="pill green" style="margin-left:auto">Demo employee view</span></div><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><div class="cardhead"><h2>Your skills & evidence</h2><span class="muted small">${e.skills.length} skills</span></div>${e.skills.map(s=>`<div class="skillrow"><div><b>${esc(s[0])}</b><div class="muted small">${esc(s[2])}</div></div><span class="pill ${verified(s)?pillFor(s[1]):"amber"}">${verified(s)?level(s[1]):"Evidence pending"}</span></div>`).join("")}<p class="muted small" style="margin-top:15px">Add a skill with evidence or update your stated availability. New skills remain pending until reviewed.</p>`;
}
function openModal(title,body,save,label="Save"){
 $("modalTitle").textContent=title;$("modalBody").innerHTML=body;
 $("modalSave").textContent=label;$("modalSave").onclick=save;
 $("modalback").classList.add("show");
 const first=$("modalBody").querySelector("input,textarea,select");if(first)first.focus();
}
function closeModal(){$("modalback").classList.remove("show");}
function openProject(){
 const teams=projects.length;
 openModal("Create a project",`<div class="formgrid"><div class="formgroup full"><label for="pname">Project name</label><input id="pname" class="field" maxlength="90" placeholder="e.g. Store analytics dashboard"></div><div class="formgroup full"><label for="pdesc">Project description</label><textarea id="pdesc" class="field" maxlength="500" placeholder="Describe the outcome and work…"></textarea></div><div class="formgroup full"><label for="pskills">Required skills (comma-separated)</label><input id="pskills" class="field" maxlength="300" placeholder="Python, SQL, React"></div><div class="formgroup"><label for="plevel">Minimum proficiency</label><select id="plevel" class="field"><option value="2">Basic (2)</option><option value="3" selected>Intermediate (3)</option><option value="4">Advanced (4)</option><option value="5">Expert (5)</option></select></div></div><p class="muted small">Enter distinct skill names. This prototype structures the skills you provide; it does not call a live AI service.</p>`,()=>{
  const name=$("pname").value.trim(),description=$("pdesc").value.trim(),skills=[...new Map($("pskills").value.split(",").map(s=>s.trim()).filter(Boolean).map(s=>[s.toLowerCase(),s])).values()],required=Number($("plevel").value);
  if(!name||!skills.length){toast("Enter a project name and at least one required skill.");return;}
  if(projects.some(p=>p.name.toLowerCase()===name.toLowerCase())){toast("A project with that name already exists.");return;}
  projects.push({id:Math.max(0,...projects.map(p=>p.id))+1,name,description:description||"Project requirements to be confirmed by the project lead.",status:"Planning",roles:skills.map(s=>[s,required])});
  persist();closeModal();refresh();toast("Project created. You can now match internal talent.");
 });
}
function openEmployee(){
 openModal("Add employee",`<div class="formgrid"><div class="formgroup"><label for="ename">Full name</label><input id="ename" class="field" maxlength="70"></div><div class="formgroup"><label for="etitle">Job title</label><input id="etitle" class="field" maxlength="70"></div><div class="formgroup"><label for="eteam">Team</label><select id="eteam" class="field"><option>Engineering</option><option>Finance</option><option>Customer</option><option>Design</option><option>Operations</option><option>Product</option></select></div><div class="formgroup"><label for="eavail">Availability (%)</label><input id="eavail" class="field" type="number" min="0" max="100" value="50"></div><div class="formgroup full"><label for="eskills">Skills (comma-separated)</label><input id="eskills" class="field" maxlength="300" placeholder="Python, SQL, stakeholder management"></div><div class="formgroup full"><label for="eproof">Evidence summary (optional)</label><input id="eproof" class="field" maxlength="180" placeholder="e.g. project, course or certification"></div></div><p class="muted small">Skills without evidence are saved as pending and are not used in talent matching.</p>`,()=>{
  const name=$("ename").value.trim(),title=$("etitle").value.trim(),skillNames=[...new Set($("eskills").value.split(",").map(s=>s.trim()).filter(Boolean))],availability=safeNum($("eavail").value,0,100,50),proof=$("eproof").value.trim();
  if(!name||!title||!skillNames.length){toast("Complete name, job title and at least one skill.");return;}
  if(employees.some(e=>e.name.toLowerCase()===name.toLowerCase())){toast("An employee with that name already exists in this demo.");return;}
  employees.push({id:Math.max(0,...employees.map(e=>e.id))+1,name,title,team:$("eteam").value,availability,skills:skillNames.map(s=>[s,2,proof,proof?"verified":"pending"])});
  persist();closeModal();refresh();toast("Employee added. Skills without evidence are pending review.");
 });
}
function viewEmployee(id){
 const e=employees.find(x=>x.id===id);if(!e)return;
 openModal(e.name,`<div class="profilehead"><div class="avatar">${initials(e.name)}</div><div><b>${esc(e.title)}</b><div class="muted small">${esc(e.team)} · ${e.availability}% available</div></div></div><h3 style="font-size:14px;margin-top:20px">Skills and evidence</h3>${e.skills.map(s=>`<div class="skillrow"><div><b>${esc(s[0])}</b><div class="muted small">${esc(s[2]||"No evidence supplied")}</div></div><span class="pill ${verified(s)?pillFor(s[1]):"amber"}">${verified(s)?level(s[1]):"Pending"}</span></div>`).join("")}<p class="muted small">Only verified evidence is included in matching. Employees should be able to review and correct their profiles in a production system.</p>`,closeModal,"Close");
}
function editMyProfile(){
 const e=employees.find(x=>x.id===currentMyId);if(!e)return;
 openModal("Update my profile",`<div class="formgrid"><div class="formgroup full"><label for="myavail">Availability (%)</label><input id="myavail" class="field" type="number" min="0" max="100" value="${e.availability}"></div><div class="formgroup full"><label for="newskill">Add a skill</label><input id="newskill" class="field" maxlength="70" placeholder="e.g. Power BI"></div><div class="formgroup full"><label for="newlevel">Proficiency</label><select id="newlevel" class="field"><option value="1">Beginner</option><option value="2">Basic</option><option value="3" selected>Intermediate</option><option value="4">Advanced</option><option value="5">Expert</option></select></div><div class="formgroup full"><label for="newproof">Evidence / project / certificate</label><input id="newproof" class="field" maxlength="180" placeholder="Where did you use this skill?"></div></div>`,()=>{
  const availability=safeNum($("myavail").value,0,100,NaN),skill=$("newskill").value.trim(),proof=$("newproof").value.trim();
  if(!Number.isFinite(availability)){toast("Enter an availability value between 0 and 100.");return;}
  if(skill&&!proof){toast("Please add evidence for the new skill.");return;}
  e.availability=availability;
  if(skill){
   const existing=skillOf(e,skill),entry=[skill,Number($("newlevel").value),proof,"pending"];
   if(existing){toast("That skill already exists. Availability was updated; duplicate skill was not added.");}
   else e.skills.push(entry);
  }
  persist();closeModal();refresh();go("myprofile");if(!skill)toast("Your availability has been updated.");else toast("Skill added as pending evidence review.");
 });
}
function refresh(){
 renderOverview();renderPeople();renderProjects();renderMatches();renderGaps();renderMyProfile();
}
function resetDemo(){
 if(!confirm("Reset all local changes and restore the original fictional demo data?"))return;
 employees=structuredClone(seedEmployees);projects=structuredClone(seedProjects);persist();refresh();go("overview");toast("Demo data has been reset.");
}
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal();});
$("modalback").addEventListener("keydown",event=>{if(event.key==="Enter"&&event.target.tagName==="INPUT"){event.preventDefault();$("modalSave").click();}});
refresh();
