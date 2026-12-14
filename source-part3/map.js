// One world unit per cell. Bulkheads seal behind the player.
const gates=[8,18,33,43,56,71],entries=[1.83,9.55,19.55,34.55,44.63,57.65];
const map=Array.from({length:15},()=>Array(73).fill('#'));
const carve=(x,y,w,h)=>{for(let i=y;i<y+h;i++)for(let j=x;j<x+w;j++)map[i][j]='.'};
function lay(x,y,str){for(let i=0;i<str.length;i++)map[y][x+i]=str[i]}
function deckPlan(){
 for(const row of map)row.fill('#');
 carve(1,6,7,3);carve(9,4,9,7);carve(11,2,5,2);carve(11,11,5,2);
 carve(19,4,14,7);carve(34,6,9,3);
 lay(1,5,'CWPLWPC');lay(1,9,'CPLBWPC');
 lay(11,1,'RWAWR');lay(11,13,'PPBPP');lay(9,3,'PL');lay(16,3,'LR');lay(9,11,'RL');lay(16,11,'LP');
 for(let j=2;j<13;j++){map[j][8]='R';map[j][18]='P'}
 for(let j=5;j<=9;j++){map[j][0]='C';map[j][8]='PRTRP'[j-5];map[j][18]='RPDPR'[j-5]}
 for(let [x,y] of [[11,5],[11,9],[15,5],[15,9],[15,6],[11,8]])map[y][x]='M';
 // Maintenance niche, reached from the cable tunnel.
 carve(3,10,3,1);carve(4,9,1,1);lay(3,11,'C?C');map[10][2]=map[10][6]='C';
 for(let i=19;i<33;i++)map[3][i]=map[11][i]='H';
 for(let j=4;j<=10;j++){map[j][33]='HPRGRPH'[j-4]}
 for(let [x,y] of [[21,5],[22,5],[23,9],[24,9],[26,6],[28,4],[30,9],[30,10]])map[y][x]='J';
 lay(34,5,'CPLRCCWPC');lay(34,9,'CWCCPLRWC');
 carve(36,4,3,2);carve(39,9,3,2);lay(36,3,'RKR');lay(39,11,'RKR');
 carve(44,4,12,7);carve(57,3,14,9);
 lay(44,3,'PL1PPPPRLLWR');lay(44,11,'RWWLRPRRP3LP');lay(57,2,'RCVCCRVCCVVCPR');lay(57,12,'PCRVVCRCVRCCVR');
 for(let y=3;y<=11;y++){map[y][56]='RP2RDRPPR'[y-3];map[y][71]='VCRPXPRCV'[y-3]}
 for(let [x,y] of [[48,5],[48,6],[51,8],[51,9],[59,4],[59,10],[63,4],[63,10],[68,4],[68,10],[61,6],[61,8],[67,6],[67,8]])map[y][x]=x>=57?'V':'J';
 for(let y=4;y<=10;y++)map[y][43]=y===7?'K':'R';
}
const at=(x,y)=>map[floor(y)]?.[floor(x)]||'#';
function clear(x,y){return at(x,y)==='.'}
const ports=[{x:13.5,y:2.5,name:'A'},{x:13.5,y:12.5,name:'B'}];
const lampPos={x:4.5,y:10.4};
const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
deckPlan();
