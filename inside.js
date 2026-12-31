// What it takes to make a 3D walkthrough of the inside. Asked for the whole building once, then room by room.
// k: name it is saved under (never change one once in use). l: label. o: choices. opt: nice to have, not needed.
// item: kept in Selections, so it is only typed once. same: a room uses the whole-building answer unless it says otherwise. many: pick any number.
const PLAN='As shown on the plans', INSIDE = {
 std:[
  {h:'Ceilings, walls and floors'},
  {k:'ch',l:'Ceiling height',o:['8 ft','9 ft','10 ft','12 ft']},
  {k:'cs',l:'Ceiling shape',o:['Flat','Vaulted','Tray','Open to the trusses',PLAN]},
  {k:'wall',l:'Wall finish',o:['Painted drywall','Shiplap','Wood paneling','Plywood or OSB','Metal liner panel','Bare framing']},
  {k:'ceil',l:'Ceiling finish',o:['Painted drywall','Tongue and groove wood','Metal liner panel','Plywood or OSB','Open framing']},
  {k:'floor',l:'Floor',o:['Vinyl plank','Hardwood','Tile','Carpet','Plain concrete','Sealed or coated concrete']},
  {h:'Doors and windows'},
  {k:'door',l:'Inside door style',item:'trim-interior-door-style-material',o:['Flat, no panels','2 panel','5 panel shaker','6 panel']},
  {k:'doorh',l:'Inside door height',item:'trim-interior-door-height',o:['6 ft 8 in','7 ft','8 ft']},
  {k:'win',l:'Window style',item:'windows-window-operation-style',o:['Single hung','Double hung','Side slider','Casement','Fixed']},
  {k:'sill',l:'Floor to bottom of windows',o:['1 ft 6 in','2 ft','3 ft','4 ft',PLAN]},
  {k:'head',l:'Floor to top of windows',o:['6 ft 8 in','7 ft','8 ft',PLAN]},
  {h:'Trim'},
  {k:'base',l:'Baseboard',item:'trim-baseboard-profile-size',o:['None','3 1/4 in','5 1/4 in','7 1/4 in']},
  {k:'case',l:'Trim around doors',item:'trim-door-casing-profile-size',o:['None','2 1/4 in','3 1/2 in','Craftsman, 1x4 and 1x6']},
  {k:'wcase',l:'Trim around windows',item:'trim-window-casing-stools',o:['None, drywall returns','Sill only','All four sides']},
  {k:'crown',l:'Crown molding',item:'trim-crown-molding-profile-size',o:['None','3 5/8 in','5 1/4 in']}],
 colors:['paint-main-wall-color-sheen','paint-ceiling-color-sheen','paint-trim-and-door-color-sheen'],
 room:[
  {k:'light',l:'Lights',many:1,o:['Recessed lights','Ceiling light','Ceiling fan','Hanging lights','Wall lights','LED strip lights']},
  {k:'swing',l:'Which way the doors open',o:[PLAN,'Into the room','Out of the room','Sliding or pocket','No door']},
  {k:'ch',same:1},{k:'cs',same:1},{k:'wall',same:1},{k:'ceil',same:1},{k:'floor',same:1},{k:'sill',same:1,add:['No windows']},
  {k:'color',l:'Wall color, if different',opt:1,text:1},
  {k:'size',l:'Room size, if not on the plans',opt:1,text:1},
  {k:'note',l:'Anything else to show',opt:1,text:1,long:1}],
 types:{
  living:['Living room',[{k:'fire',l:'Fireplace',o:['None','Wood burning','Gas','Electric','Wood stove']},{k:'built',l:'Built-ins',o:['None','Beside the fireplace','TV wall',PLAN]}]],
  kitchen:['Kitchen',[{k:'lay',l:'Cabinet layout',o:[PLAN,'One wall','Two walls facing','L shape','U shape']},{k:'isl',l:'Island',o:['None','Island','Island with seating','Peninsula']},{k:'upper',l:'Upper cabinets',o:['To the ceiling','42 in tall','36 in tall','Open shelves','None']},{k:'appl',l:'Appliance spots',o:[PLAN]}]],
  dining:['Dining room',[]],
  bed:['Bedroom',[{k:'clos',l:'Closet',o:['None','Reach-in','Walk-in']}]],
  bath:['Bathroom',[{k:'fix',l:'What is in it',many:1,o:['Toilet','Single vanity','Double vanity','Tub and shower','Walk-in shower','Separate tub','Linen cabinet']},{k:'lay',l:'Where it goes',o:[PLAN]}]],
  laundry:['Laundry or utility',[{k:'wash',l:'Washer and dryer',o:['Side by side','Stacked','None']},{k:'cab',l:'Cabinets',o:['None','Uppers only','Uppers and lowers',PLAN]}]],
  office:['Office or hobby room',[{k:'fit',l:'What is in it',many:1,o:['Desk','Shelves','Cabinets','Equipment rack','Leave empty']}]],
  shop:['Shop or garage',[{k:'fit',l:'What to show in it',many:1,o:['Workbench','Shelving','Cabinets','Vehicle lift','Vehicle','Tools','Leave empty']},{k:'big',l:'Big door shown',o:['Closed','Open']}]],
  store:['Closet or pantry',[{k:'shelf',l:'Shelving',o:['Wire','Wood','Closet system','None']}]],
  hall:['Hall, entry or stairs',[{k:'stair',l:'Stairs',o:['None','Straight','With a landing',PLAN]},{k:'rail',l:'Railing',o:['None','Wood','Metal','Cable']}]],
  other:['Other room',[]]},
 sets:{House:[['living'],['kitchen'],['dining'],['bed','Primary bedroom'],['bath','Primary bathroom'],['bed','Bedroom 2'],['bath','Hall bathroom'],['laundry','Laundry'],['hall','Entry and hall']],Shop:[['shop','Shop'],['office','Office'],['bath','Bathroom']]}
};
{ const by=Object.fromEntries(INSIDE.std.filter(f=>f.k).map(f=>[f.k,f])); INSIDE.room=INSIDE.room.map(f=>f.same?{...by[f.k],...f,o:[...by[f.k].o,...(f.add||[])]}:f); }
INSIDE.fields=t=>[...INSIDE.types[t][1],...INSIDE.room];
// A job file may come from anyone, so only known answers are kept.
INSIDE.clean=o=>{const s=v=>typeof v==='string'?v.slice(0,300):'',one=(f,v)=>f.many?(Array.isArray(v)?v.filter(x=>typeof x==='string').slice(0,20).map(x=>x.slice(0,80)):[]):s(v),out={std:{},rooms:[]};if(!o||typeof o!=='object')return out;
  for(const f of INSIDE.std)if(f.k&&!f.item&&o.std?.[f.k])out.std[f.k]=s(o.std[f.k]);
  (Array.isArray(o.rooms)?o.rooms:[]).slice(0,40).forEach((r,i)=>{if(!r||!Object.hasOwn(INSIDE.types,r.type))return;const n={id:'r'+i.toString(36)+Math.random().toString(36).slice(2,7),type:r.type,name:s(r.name).slice(0,60)||INSIDE.types[r.type][0]};for(const f of INSIDE.fields(r.type)){const v=one(f,r[f.k]);if(v.length)n[f.k]=v}out.rooms.push(n)});return out};
if (typeof module !== 'undefined') module.exports = {INSIDE};
