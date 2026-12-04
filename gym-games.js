'use strict';

(() => {
  function shuffled(values) {
    const result = values.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function session(root, meta, render, act) {
    let paused = false;
    function paint(focus) {
      root.innerHTML = `<div class="gym-play"><div class="quick"><button class="btn sm ghost" data-gym="pause">${paused ? 'Continuar' : 'Pausar'}</button><button class="btn sm ghost" data-gym="reset">Reiniciar</button></div>
        ${paused ? '<p role="status">Ronda en pausa.</p>' : render()}</div>`;
      if (focus) root.querySelector(`[data-gym="${focus}"]:not(:disabled)`)?.focus();
    }
    function click(event) {
      const control = event.target.closest('[data-gym]');
      if (!control) return;
      const key = control.dataset.gym;
      if (key === 'pause') paused = !paused;
      else if (key === 'reset') { paused = false; act(key); }
      else if (!paused) act(key);
      paint(event.detail === 0 ? key : '');
    }
    meta('Sin reloj');
    root.addEventListener('click', click);
    paint();
    return () => root.removeEventListener('click', click);
  }
  const next = '<button class="btn" data-gym="next">Siguiente nivel</button>';
  const complete = text => `<p class="gym-game-status" role="status">${text}</p>`;
  const palettes = [
    ['#17342f','#275044','#39715f','#55967c','#83c3a8','#baedda'],
    ['#241f40','#39335a','#514779','#75679e','#9c8ac3','#cdbde7'],
    ['#392b21','#523a28','#735238','#996b49','#be8c65','#e8ba93'],
  ];
  GAMES.tones = {
    name:'Ordena los tonos',icon:'◧',color:'#aaf5d3',time:'1–3 min',
    for:['ansiedad','estres','frustracion'],
    desc:'Ordena seis fichas de oscuro a claro. Toca dos fichas para intercambiarlas.',
    science:'Rompecabezas visual de tres niveles, sin cronómetro.',
    start(root,meta) {
      let level=0, board, selected, history, guides=false;
      const solved=()=>board.every((value,index)=>value===index);
      function reset(){do {board=shuffled([0,1,2,3,4,5]);} while(solved());selected=null;history=[];}
      reset();
      return session(root,meta,()=>`<p>Nivel ${level+1} de 3 · Ordena de oscuro a claro.</p>
        <div class="tone-board">${board.map((tone,i)=>`<button class="tone-cell" data-gym="tile-${i}" aria-label="Posición ${i+1}${guides?', tono '+(tone+1):''}" aria-pressed="${selected===i}" style="--tone:${palettes[level][tone]}" ${solved()?'disabled':''}>${guides?'<span>'+(tone+1)+'</span>':''}</button>`).join('')}</div>
        <div class="quick"><button class="btn ghost sm" data-gym="guide">${guides?'Ocultar guía':'Mostrar guía numérica'}</button><button class="btn ghost sm" data-gym="undo" ${history.length&&!solved()?'':'disabled'}>Deshacer</button></div>
        ${solved()?complete(level===2?'Completaste los tres degradados.':'Degradado completado.')+(level<2?next:''):''}`, key=>{
          if(key==='guide'){guides=!guides;return;}
          if(key==='reset'){level=0;reset();return;}
          if(key==='next'&&solved()&&level<2){level++;reset();return;}
          if(key==='undo'&&history.length&&!solved()){board=history.pop();selected=null;return;}
          if(!key.startsWith('tile-')||solved())return;
          const i=Number(key.slice(5));
          if(selected===null){selected=i;return;}
          if(selected!==i){history.push(board.slice());[board[selected],board[i]]=[board[i],board[selected]];}
          selected=null;
        });
    },
  };
  const layouts=[[0,1,2,5,8,7,6,3],[0,1,4,5,8,7,6,3],[0,1,2,5,4,7,6,3]];
  const dirs=[-3,1,3,-1];
  function direction(from,to){return dirs.indexOf(to-from);}
  function mask(path,i){
    const position=path.indexOf(i);
    if(position<0)return 0;
    return (1<<direction(i,path[(position+1)%path.length])) |
      (1<<direction(i,path[(position+path.length-1)%path.length]));
  }
  function rotate(bits){return ((bits<<1)&15)|(bits>>3);}
  GAMES.circuit = {
    name:'Cierra el circuito',icon:'⟲',color:'#aaf5d3',time:'1–3 min',
    for:['ansiedad','dispersion','enfoque','estres','duda','cansancio'],
    desc:'Gira las piezas hasta que todos los tramos formen un circuito cerrado.',
    science:'Tres circuitos sin límite de tiempo. Cada toque gira una pieza 90°.',
    start(root,meta){
      let level=0, pieces, target, moves;
      const solved=()=>pieces.every((value,i)=>value===target[i]);
      function reset(){
        target=Array.from({length:9},(_,i)=>mask(layouts[level],i));
        do { pieces=target.map(value=>{for(let i=Math.floor(Math.random()*4);i>0;i--)value=rotate(value);return value;}); } while(solved());
        moves=0;
      }
      reset();
      const sides=[[12,0],[24,12],[12,24],[0,12]],names=['arriba','derecha','abajo','izquierda'];
      return session(root,meta,()=>`<p>Nivel ${level+1} de 3 · ${moves} giros · Toca una pieza para girarla.</p>
        <div class="circuit-board ${solved()?'is-solved':''}">${pieces.map((bit,i)=>bit?`<button data-gym="pipe-${i}" aria-label="Pieza ${i+1}: ${names.filter((_,j)=>bit&(1<<j)).join(' y ')}" ${solved()?'disabled':''}>
        <svg viewBox="0 0 24 24" aria-hidden="true">${sides.map(([x,y],j)=>bit&(1<<j)?`<path d="M12 12L${x} ${y}"/>`:'').join('')}<circle cx="12" cy="12" r="2.8"/></svg></button>`:'<span class="pipe-gap"></span>').join('')}</div>
        ${solved()?complete(level===2?'Completaste los tres circuitos.':'Circuito cerrado.')+(level<2?next:''):''}`,key=>{
          if(key==='reset'){level=0;reset();return;}
          if(key==='next'&&solved()&&level<2){level++;reset();return;}
          if(key.startsWith('pipe-')&&!solved()){const i=Number(key.slice(5));pieces[i]=rotate(pieces[i]);moves++;}
        });
    },
  };
  const cases=[
    ['Después de dos pérdidas seguidas, hago una pausa.','Acaba de cerrarse tu segunda pérdida y aparece un nuevo movimiento.','La condición de pausa ya se cumplió.',false],
    ['Solo simulo la entrada cuando cierre la vela y el riesgo esté dentro del límite.','La vela cerró y el riesgo proyectado está dentro del límite.','En este escenario se cumplen ambas condiciones.',true],
    ['Si alcanzo mi objetivo de sesión, cierro el ejercicio.','Ya alcanzaste tu objetivo. El mercado sigue moviéndose.','Tu regla de cierre ya se activó.',false],
    ['Si falta alguna condición, espero.','El patrón está completo, pero la vela aún no cerró.','La vela abierta todavía no cumple tu regla.',false],
    ['Solo simulo una entrada si el riesgo está dentro del límite previsto.','La configuración cumple los requisitos del ejercicio, incluido el límite de riesgo.','La condición de riesgo se cumple.',true],
  ];
  GAMES.plan = {
    name:'¿Entro o espero?',icon:'↔',color:'#aaf5d3',time:'1–3 min',
    for:['ira','euforia','fomo','confianza','miedo','aburrimiento'],
    desc:'Resuelve cinco situaciones ficticias según la regla de cada ronda.',
    science:'Práctica de disciplina con escenarios simulados y sin reloj.',
    start(root,meta){
      let order=shuffled(cases), step=0, feedback='', correct=false;
      return session(root,meta,()=>{
        if(step===order.length)return complete('Completaste las cinco situaciones.');
        const [rule,situation]=order[step];
        return `<p>Situación ${step+1} de ${order.length}</p><div class="card gym-rule"><b>Tu regla</b><p>${rule}</p></div><h3>${situation}</h3>
          <div class="quick">${correct?'<button class="btn" data-gym="next">Continuar</button>':'<button class="btn" data-gym="wait">Esperar</button><button class="btn ghost" data-gym="enter">Simular entrada</button>'}</div>${complete(feedback)}`;
      },key=>{
        if(key==='reset'){order=shuffled(cases);step=0;feedback='';correct=false;return;}
        if(step===order.length)return;
        if(key==='next'&&correct){step++;feedback='';correct=false;return;}
        if(!['wait','enter'].includes(key)||correct)return;
        correct=(key==='enter')===order[step][3];
        feedback=correct?order[step][2]:'Vuelve a leer la regla y prueba otra vez.';
      });
    },
  };
})();
