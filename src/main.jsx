import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Heart, Shield, Swords, RotateCw, Undo2, Gem, Coins, Flame, Sparkles, Skull, ChevronRight, Volume2 } from 'lucide-react';
import './styles.css';

const PIECES = [
  { id:'ember', name:'불씨', color:'#ff7a55', shape:'tri-a', icon:'✦', power:4 },
  { id:'sun', name:'태양', color:'#ffc85c', shape:'tri-b', icon:'◆', power:3 },
  { id:'moss', name:'이끼', color:'#8ed17e', shape:'square', icon:'✚', power:2 },
  { id:'tide', name:'파도', color:'#58c6c8', shape:'para', icon:'◈', power:3 },
  { id:'moon', name:'달빛', color:'#8f9fff', shape:'tri-a', icon:'✦', power:4 },
  { id:'dream', name:'꿈결', color:'#c994e8', shape:'tri-b', icon:'◆', power:3 },
  { id:'ash', name:'잿빛', color:'#d8d1c3', shape:'diamond', icon:'◇', power:2 },
];

const PATTERNS = [
  ['ember','sun','moss','tide','moon','dream','ash'],
  ['tide','ember','moon','moss','ash','sun','dream'],
  ['moon','dream','tide','ash','sun','moss','ember']
];

function Bar({value,max,type}){
  return <div className={`bar ${type}`}><span style={{width:`${Math.max(0,value/max*100)}%`}} /></div>
}

function Block({piece, selected, rotation=0, small=false, onClick, draggable=true}){
  return <button className={`block-wrap ${selected?'selected':''} ${small?'small':''}`} onClick={onClick} draggable={draggable}
    onDragStart={e=>e.dataTransfer.setData('piece',piece.id)} aria-label={`${piece.name} 블록`}>
    <span className={`block ${piece.shape}`} style={{'--color':piece.color, transform:`rotate(${rotation}deg)`}} />
    <span className="rune">{piece.icon}</span>
  </button>
}

function App(){
  const [hp,setHp]=useState(68), [block,setBlock]=useState(0), [enemyHp,setEnemyHp]=useState(42);
  const [turn,setTurn]=useState(1), [energy,setEnergy]=useState(3), [selected,setSelected]=useState(null);
  const [placed,setPlaced]=useState(Array(7).fill(null)), [rotations,setRotations]=useState({});
  const [message,setMessage]=useState('파편을 문양 위에 배치하세요'), [screen,setScreen]=useState('battle');
  const [relic,setRelic]=useState(null);
  const pattern=PATTERNS[(turn-1)%PATTERNS.length];
  const correct=placed.filter((id,i)=>id===pattern[i]).length;
  const remaining=PIECES.filter(p=>!placed.includes(p.id));

  const place=(slot,id=selected)=>{
    if(!id || placed.includes(id)) return;
    const next=[...placed]; next[slot]=id; setPlaced(next); setSelected(null);
    setMessage(id===pattern[slot]?'정확한 조각입니다! 공명이 강해집니다.':'모양이 어긋납니다. 다시 옮겨보세요.');
  };
  const remove=(i)=>{ const n=[...placed]; n[i]=null; setPlaced(n); };
  const rotate=()=>{ if(!selected)return; setRotations(r=>({...r,[selected]:((r[selected]||0)+90)%360})); };
  const endTurn=()=>{
    if(placed.filter(Boolean).length<3){setMessage('최소 3개의 파편을 배치해야 합니다.');return;}
    const damage=placed.filter(Boolean).length*2+correct*3+(relic==='cinder'?2:0);
    const guard=correct*2;
    const nextEnemy=enemyHp-damage;
    if(nextEnemy<=0){setEnemyHp(0);setTimeout(()=>setScreen('reward'),500);setMessage(`완성! ${damage} 피해를 입혔습니다.`);return;}
    setEnemyHp(nextEnemy); const incoming=8+turn*2; const actual=Math.max(0,incoming-guard);
    setHp(h=>Math.max(0,h-actual)); setBlock(guard); setTurn(t=>t+1); setEnergy(3); setPlaced(Array(7).fill(null));
    setMessage(`${damage} 피해 · ${guard} 방어. 적이 ${actual} 피해를 입혔습니다.`);
  };
  const restart=()=>{setHp(68);setEnemyHp(42);setTurn(1);setPlaced(Array(7).fill(null));setScreen('battle');setRelic(null);setMessage('파편을 문양 위에 배치하세요');};

  if(screen==='reward') return <main className="app reward-screen">
    <header><Logo/><div className="header-actions"><span><Coins size={16}/> 143</span><button><Volume2 size={18}/></button></div></header>
    <section className="reward-card">
      <span className="eyebrow">전투 승리</span><h1>파수꾼이 무너졌습니다</h1><p>첨탑은 더 깊은 곳으로 길을 엽니다.</p>
      <div className="reward-stats"><span><Coins/> +32 골드</span><span><Gem/> 새 유물 발견</span></div>
      <h3>유물 하나를 선택하세요</h3>
      <div className="relics">
        {[['cinder','꺼지지 않는 불씨','매 턴 첫 공격에 피해 +2','✹'],['mirror','금이 간 거울','완벽 배치 시 체력 3 회복','◐'],['thread','운명의 실','파편 회전 비용이 사라집니다','⌁']].map(r=><button key={r[0]} className={relic===r[0]?'chosen':''} onClick={()=>setRelic(r[0])}><b>{r[3]}</b><strong>{r[1]}</strong><small>{r[2]}</small></button>)}
      </div>
      <button className="primary" disabled={!relic} onClick={restart}>다음 방으로 <ChevronRight/></button>
    </section>
  </main>;

  return <main className="app">
    <header><Logo/><nav><span className="active">전투</span><span>지도</span><span>도감</span></nav><div className="header-actions"><span><Coins size={16}/> 143</span><span><Gem size={16}/> 2</span><button><Volume2 size={18}/></button></div></header>
    <div className="path"><span className="done">1</span><i/><span className="current"><Swords size={15}/></span><i/><span>3</span><i/><span><Skull size={15}/></span><small>제 1층 · 잊힌 회랑</small></div>
    <section className="arena">
      <div className="combatant hero">
        <div className="title"><span className="portrait">♙</span><div><small>방랑 조각사</small><strong>아린</strong></div><span className="level">Lv. 4</span></div>
        <div className="statline"><Heart size={17}/><Bar value={hp} max={80} type="health"/><b>{hp}<small>/80</small></b></div>
        <div className="buff"><Shield size={15}/> 방어도 <b>{block}</b></div>
      </div>
      <div className="enemy-stage"><div className="intent"><Swords size={16}/><span>다음 행동</span><b>{8+turn*2} 피해</b></div><div className="monster"><i className="horn left"/><i className="horn right"/><div className="eye"/><div className="eye second"/><span>⌁</span></div><div className="shadow"/></div>
      <div className="combatant foe">
        <div className="title"><span className="portrait enemy-face">♜</span><div><small>균열의 수호자</small><strong>공허 파수꾼</strong></div></div>
        <div className="statline"><Heart size={17}/><Bar value={enemyHp} max={42} type="enemy-health"/><b>{enemyHp}<small>/42</small></b></div>
        <div className="buff danger"><Flame size={15}/> 격노 <b>+{turn}</b></div>
      </div>
    </section>
    <section className="game-panel">
      <div className="panel-head"><div><span className="eyebrow">턴 {turn}</span><h2>공명의 문양</h2><p>{message}</p></div><div className="energy"><Sparkles size={17}/> 행동력 <b>{energy}</b><span>/3</span></div></div>
      <div className="puzzle-layout">
        <aside className="instructions"><span>배치 규칙</span><p><b>1.</b> 파편을 선택하세요</p><p><b>2.</b> 문양의 빈 곳에 놓으세요</p><p><b>3.</b> 정확한 배치는 공격력이 증가합니다</p><div className="score"><small>공명도</small><strong>{correct}<i>/7</i></strong><Bar value={correct} max={7} type="resonance"/></div></aside>
        <div className="board-wrap"><div className="board-glow"/><div className="board">
          {pattern.map((target,i)=>{const p=PIECES.find(x=>x.id===placed[i]); const targetPiece=PIECES.find(x=>x.id===target); return <div key={i} className={`slot slot-${i} ${p?'filled':''} ${placed[i]===target?'correct':''}`} onClick={()=>p?remove(i):place(i)} onDragOver={e=>e.preventDefault()} onDrop={e=>place(i,e.dataTransfer.getData('piece'))}>{p?<Block piece={p} rotation={rotations[p.id]||0} small draggable={false}/>:<span className={`ghost ${targetPiece.shape}`}/>}</div>})}
          <div className="core"><Sparkles/><small>공명</small><b>{correct*12}%</b></div>
        </div></div>
        <aside className="preview"><span>이번 턴 효과</span><div><Swords/><p>예상 피해<b>{placed.filter(Boolean).length*2+correct*3}</b></p></div><div><Shield/><p>획득 방어<b>{correct*2}</b></p></div><small>완벽한 문양은 추가 효과를 발동합니다.</small></aside>
      </div>
      <div className="tray-head"><span>보유 파편 <b>{remaining.length}</b></span><div><button onClick={rotate} disabled={!selected}><RotateCw/> 회전</button><button onClick={()=>setPlaced(Array(7).fill(null))}><Undo2/> 모두 회수</button></div></div>
      <div className="tray">{remaining.map(p=><Block key={p.id} piece={p} selected={selected===p.id} rotation={rotations[p.id]||0} onClick={()=>setSelected(selected===p.id?null:p.id)}/>)}</div>
      <div className="bottom"><span><i/> 정확한 위치</span><span><i/> 빈 위치</span><button className="primary" onClick={endTurn}>문양 완성 <Swords size={19}/><small>턴 종료</small></button></div>
    </section>
  </main>
}

function Logo(){return <div className="logo"><span>◇</span><div><b>파편의 첨탑</b><small>SHARDS OF THE SPIRE</small></div></div>}

createRoot(document.getElementById('root')).render(<App/>);
