(() => {
  const select = document.getElementById('castingDefect');
  const conventional = document.getElementById('ing');
  const continuous = document.getElementById('cc');
  const defects = {
    conventional: [
      {
        id:'pipe', name:'Rechupe primário',
        recognition:'Cavidade irregular ligada ao topo do lingote, na região que solidifica por último.',
        conditions:'Pode aparecer quando o líquido disponível não compensa a contração durante a solidificação. O isolamento do topo ou uma cabeça quente podem favorecer a alimentação, conforme o projeto.'
      },
      {
        id:'pores', name:'Microporosidade de contração',
        recognition:'Pequenos vazios dispersos na região central, ampliados no desenho para facilitar a leitura.',
        conditions:'É favorecida quando o líquido tem dificuldade de alimentar os espaços entre dendritas. A aparência isolada não permite distinguir com segurança porosidade de contração e porosidade por gás.'
      },
      {
        id:'bands', name:'Macrossegregação no lingote',
        recognition:'Faixas internas com composição diferente da média do lingote. O contraste do desenho representa diferença de composição.',
        conditions:'A partição de soluto durante o crescimento do sólido, combinada com o transporte de líquido ou sólido, pode formar regiões enriquecidas ou empobrecidas.'
      }
    ],
    continuous: [
      {
        id:'surface', name:'Trinca longitudinal superficial',
        recognition:'Abertura estreita que segue a direção de extração em uma face do veio.',
        conditions:'O crescimento irregular da casca e tensões térmicas podem favorecer a trinca. A ocorrência depende da liga, do contato com o molde e da refrigeração, entre outros fatores.'
      },
      {
        id:'internal', name:'Trinca interna',
        recognition:'Abertura oblíqua dentro do veio, próxima à antiga frente de solidificação.',
        conditions:'A deformação do veio perto da frente de solidificação pode abrir trincas. Abaulamento entre rolos e desalinhamento são exemplos de condições que aumentam essa deformação.'
      },
      {
        id:'center', name:'Segregação central',
        recognition:'Faixa estreita junto ao eixo do veio. A região destacada representa uma diferença de composição.',
        conditions:'O movimento do líquido residual enriquecido na etapa final de solidificação pode concentrar soluto perto do eixo. O abaulamento do veio pode contribuir.'
      }
    ]
  };
  let mode = 'conventional';
  const selection = {conventional:0, continuous:0};

  const marks = {
    pipe:'M122 31H178L175 35L169 37L171 40L164 43L165 47L158 52L160 55L155 57L154 65L152 66L152 75L149 82L148 71L144 66L145 61L140 59L141 55L136 49L137 46L131 43L132 39L126 36Z',
    pores:'M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z M142 111l6-4 4 4-4 7z M159 119l4-3 4 3-2 5z',
    bands:'M111 60L138 74L148 92L143 96L131 82L112 68Z M190 65L164 78L152 100L157 103L171 85L191 72Z M146 108L152 103L157 108L153 131H148Z',
    surface:'M98 40l2 9 1 5-1 7 2 6-.4 9 1.4 8-1 7 2 5-.8 11 1 14-1.8-13 .3-11-2-5 .6-7-1.6-9 .5-8-2-6 .6-7z',
    internal:'M181 61l-6 12-3 5-7 6-5 11 4-12 7-7 3-5z M169 96l-5 8-6 4-4 7 3-8 5-4z M183 86l-3 6-5 4 4-5z',
    center:'M148 37l4 6 1 9-4 4-3-7z M149 58l5 5-1 8-6 5-3-8z M150 77l5 9-2 10-5 2-4-10z M148 101l4-3 3 11-3 5-5-5z M145 115l6-2 4 9-2 8-4 7-4-10z'
  };
  const input = id => document.getElementById(id);
  const controls = ids => ids.map(input);
  const ingControls = controls(['ingFeeding','ingInterdendritic','ingFlow']);
  const ccControls = controls(['ccCooling','ccSupport','ccFlow']);
  const solidificationFrames = {
    pipe: ['M142 31H158L153 38L148 40Z','M133 31H167L157 45L151 62L144 51Z',marks.pipe],
    pores: ['M146 61l5-5 7 3-2 7-7 3z','M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z',marks.pores],
    bands: ['M111 60L125 68L123 73L112 68Z','M111 60L138 74L148 92L143 96L131 82L112 68Z M190 65L174 74L171 80L191 72Z',marks.bands],
    surface: ['M98 40l2 9 1 5-1 7-1-6z','M98 40l2 9 1 5-1 7 2 6-.4 9 1.4 8-2-7 .5-9-2-6 .6-7z',marks.surface],
    internal: ['M181 61l-6 12-3 5 2-7z','M181 61l-6 12-3 5-7 6-5 11 4-12 7-7 3-5z',marks.internal],
    center: ['M148 37l6 10-2 15-6 2z','M148 37l6 10-2 15 5 22-6 18-7-15 2-26z',marks.center]
  };

  const ingRules = [
    {id:'pipe', on:([feeding])=>feeding===2, at:[.71,.85,.97]},
    {id:'pores', on:([feeding,dendrites])=>dendrites===2||(dendrites===1&&feeding>=1), at:[.68,.83,.96]},
    {id:'bands', on:([,,flow])=>flow===2, at:[.45,.63,.87]}
  ];
  const ccRules = [
    {id:'surface', on:([cooling], speed)=>cooling===2||(cooling===1&&speed>1.6), at:[4,8,12]},
    {id:'internal', on:([,support], speed)=>support===2||(support===1&&speed>1.6), at:[7,13,19]},
    {id:'center', on:([,support,flow])=>flow===2||(flow===1&&support>=1), at:[10,16,22]}
  ];
  const names = new Map(Object.values(defects).flat().map(defect=>[defect.id,defect.name]));
  function frames(rules, entries, elapsed, speed) {
    const levels = entries.map(node=>Number(node.value));
    return rules.filter(rule=>rule.on(levels,speed)).map(rule=>({
      id:rule.id,
      index:rule.at.findLastIndex(time=>elapsed>=time)
    }));
  }
  function updateStatus(element, active) {
    const messages = ['início','evolução','quadro final'];
    const text = active.length ? active.map(({id,index})=>names.get(id)+' · '+(messages[index] ?? 'aguardando etapa')).join(' | ') :
      'Nenhum gatilho didático ativo.';
    if (element.textContent !== text) element.textContent = text;
  }

  let ingKey = '', clock = 0, clockOrigin = 0;
  const ingLayers = {pipe:input('ingTopCut'), pores:input('ingSolidCut'), bands:input('ingDefectFrames')};
  const ns = 'http://www.w3.org/2000/svg';
  const statusIng = input('ingDefectStatus'), statusCc = input('ccDefectStatus');
  const ingTransforms = {
    pipe:'translate(210 50) scale(1.15 1.45) translate(-150 -31)',
    pores:'translate(210 148) scale(1.3 1.25) translate(-150 -61)',
    bands:'translate(210 128) scale(1.6 1.45) translate(-150 -60)'
  };
  const visible = active=>active.filter(frame=>frame.index>=0);
  window.castingDefectFrames = {
    conventional(progress) {
      const active = frames(ingRules,ingControls,progress);
      updateStatus(statusIng,active);
      const current = visible(active);
      const key = current.map(({id,index})=>id+index).join('/');
      if (key === ingKey) return;
      ingKey = key;
      for (const layer of Object.values(ingLayers)) layer.replaceChildren();
      for (const {id,index} of current) {
        const shape = document.createElementNS(ns,'path');
        shape.setAttribute('d',solidificationFrames[id][index]);
        shape.setAttribute('transform',ingTransforms[id]);
        if (id !== 'bands') shape.setAttribute('fill','black');
        ingLayers[id].append(shape);
      }
    },
    continuous(ctx, {time,depth,project,speed}, drawMetal) {
      if (time < clock) clockOrigin = 0;
      clock = time;
      const active = frames(ccRules,ccControls,time-clockOrigin,speed);
      updateStatus(statusCc,active);
      const outline = new Path2D();
      outline.rect(170,58,120,443);
      const activeFrames = visible(active);
      const profile = new Path2D(outline);
      let enrichment;
      for (const {id,index} of activeFrames) {
        const shape = new Path2D(solidificationFrames[id][index]);
        let transform;
        if (id === 'surface') {
          transform = new DOMMatrix().translate(170,project(1)+5).scale(.85,.72).translate(-98,-40);
        } else if (id === 'internal') {
          transform = new DOMMatrix().translate(268,project(Math.max(1.25,depth*.55))).scale(.78,.75).translate(-179,-61);
        } else {
          const y = project(depth)+4;
          transform = new DOMMatrix().translate(230,y).scale(1.08,Math.min(.74,(494-y)/100)).translate(-151,-37);
          enrichment = new Path2D();
          enrichment.addPath(shape,transform);
          continue;
        }
        profile.addPath(shape,transform);
      }
      ctx.save();
      ctx.clip(outline);
      ctx.clip(profile,'evenodd');
      drawMetal();
      if (enrichment) {
        const tint = ctx.createLinearGradient(221,0,239,0);
        tint.addColorStop(0,'rgba(36,39,38,0)');
        tint.addColorStop(.5,'rgba(36,39,38,.62)');
        tint.addColorStop(1,'rgba(36,39,38,0)');
        ctx.fillStyle = tint;
        ctx.fill(enrichment);
      }
      ctx.restore();

    }
  };
  const refresh = () => document.dispatchEvent(new Event('casting-conditions-changed'));
  for (const control of ingControls) control.addEventListener('change',refresh);
  const startContinuousFrames = () => { clockOrigin = clock; refresh(); };
  for (const control of ccControls) control.addEventListener('change',startContinuousFrames);
  input('range').addEventListener('input',startContinuousFrames);
  input('experimental').addEventListener('click',startContinuousFrames);
  input('industrial').addEventListener('click',startContinuousFrames);
  refresh();

  function draw(canvas, reference) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(2,0,0,2,0,0);
    const photograph = new Path2D('M0 0H300V150H0Z');
    const shapes = {
      pipe:'M50 19Q54 9 75 8L225 8Q246 9 250 19L262 150H38Z',
      center:'M13 16H287V133H13Z'
    };
    const defect = defects[mode][selection[mode]].id;
    const outline = shapes[defect] ? new Path2D(shapes[defect]) : photograph;
    const profile = new Path2D(outline);
    const matrix = {
      pipe:new DOMMatrix().translate(150,8).scale(1.9,2.1).translate(-150,-31),
      pores:new DOMMatrix().translate(150,70).scale(3.1,2.1).translate(-150,-90),
      bands:new DOMMatrix().translate(150,75).scale(3.1,1.8).translate(-150,-90),
      surface:new DOMMatrix().translate(144,10).scale(.44,1.55).translate(-101,-40),
      internal:new DOMMatrix().translate(151,26).scale(1.65,1.8).translate(-177,-61),
      center:new DOMMatrix().translate(15,74).rotate(-90).scale(.62,2.7).translate(-150,-37)
    }[defect];
    const enrichment = ['bands','center'].includes(defect);
    const detail = new Path2D();
    detail.addPath(new Path2D(marks[defect]),matrix);
    if (!reference && !enrichment) profile.addPath(detail);

    const background = ctx.createLinearGradient(0,0,0,150);
    background.addColorStop(0,'#343638');
    background.addColorStop(1,'#151718');
    ctx.fillStyle = background;
    ctx.fillRect(0,0,300,170);
    ctx.save();
    ctx.clip(outline);
    ctx.clip(profile,'evenodd');
    const metal = ctx.createLinearGradient(0,0,300,140);
    metal.addColorStop(0,'#656663');
    metal.addColorStop(.46,'#a6a39b');
    metal.addColorStop(1,'#797a76');
    ctx.fillStyle = metal;
    ctx.fillRect(0,0,300,150);

    let seed = 338;
    const random = () => {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i=0;i<2400;i++) {
      const x=random()*300, y=random()*150, light=random();
      ctx.fillStyle = light>.5 ? 'rgba(225,222,213,.17)' : 'rgba(22,23,23,.18)';
      ctx.fillRect(x,y,1+random()*2,random()+.4);
    }
    ctx.lineCap = 'round';
    if (defect === 'surface') {
      for (let y=5;y<150;y+=4+random()*4) {
        ctx.beginPath();ctx.moveTo(0,y);
        ctx.bezierCurveTo(90,y+5,210,y-6,300,y+random()*4);
        ctx.lineWidth=.4+random();
        ctx.strokeStyle='rgba(234,230,218,.32)';
        ctx.stroke();
      }
    } else {
      for (let i=0;i<300;i++) {
        const x=random()*300, y=random()*150, reach=5+random()*31;
        const towardCenter = y<74 ? 1 : -1;
        const dx=defect==='center' ? (random()-.5)*9 : (x<150?1:-1)*reach*.8;
        const dy=defect==='center' ? towardCenter*reach : reach*.65;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dx,y+dy);
        ctx.strokeStyle=i%2 ? 'rgba(229,224,215,.21)' : 'rgba(42,42,39,.18)';
        ctx.lineWidth=.6+random()*2;
        ctx.stroke();
        if (defect==='pores') {
          for (let j=1;j<=3;j++) {
            const sx=x+dx*j/4, sy=y+dy*j/4;
            ctx.beginPath();ctx.moveTo(sx-dy*.25,sy+dx*.25);
            ctx.lineTo(sx,sy);ctx.lineTo(sx+dy*.3,sy-dx*.3);
            ctx.stroke();
          }
        }
      }
    }
    if (!reference && enrichment) {
      ctx.save();ctx.clip(detail);
      ctx.fillStyle='rgba(35,32,30,.32)';ctx.fillRect(0,0,300,150);
      for(let i=0;i<750;i++){
        const x=random()*300,y=random()*150;
        ctx.fillStyle=i%2?'rgba(22,21,19,.35)':'rgba(225,221,214,.24)';
        ctx.fillRect(x,y,1+random()*3,1+random());
      }
      ctx.restore();
    }
    ctx.restore();

    if (!reference && defect === 'pipe') {
      ctx.save();ctx.clip(detail);
      ctx.fillStyle='#282825';ctx.fillRect(0,0,300,148);
      for(let i=0;i<1600;i++){
        const x=95+random()*110,y=random()*127;
        ctx.fillStyle=i%2?'rgba(189,175,151,.23)':'rgba(0,0,0,.28)';
        ctx.fillRect(x,y,1+random()*3,1+random()*2);
      }
      ctx.restore();
    }
    ctx.fillStyle = '#e6e3db';
    ctx.font = '600 11px system-ui';
    ctx.textAlign = 'center';
    const views = {pipe:'Corte longitudinal do lingote',pores:'Vista ampliada entre dendritas',bands:'Corte longitudinal atacado',surface:'Face do veio · vista superficial',internal:'Corte do veio · vista ampliada',center:'Placa · corte transversal'};
    ctx.fillText(views[defect],150,163);
  }


  function render() {
    const defect = defects[mode][selection[mode]];
    const example = document.getElementById('defectExample');
    document.getElementById('defectCaption').textContent = defect.name;
    document.getElementById('defectRecognition').textContent = 'Como reconhecer. '+defect.recognition;
    document.getElementById('defectConditions').textContent = 'Condições que favorecem. '+defect.conditions;
    example.setAttribute('aria-label',defect.name+'. '+defect.recognition);
    draw(document.getElementById('defectReference'),true);
    draw(example,false);
  }
  function changeMode(next) {
    mode = next;
    select.replaceChildren(...defects[mode].map(defect=>new Option(defect.name,defect.id)));
    select.selectedIndex = selection[mode];
    render();
  }
  conventional.addEventListener('click',()=>changeMode('conventional'));
  continuous.addEventListener('click',()=>changeMode('continuous'));
  select.addEventListener('change',()=>{
    selection[mode] = select.selectedIndex;
    render();
  });
  document.getElementById('defectStudyLink').addEventListener('click',event=>{
    event.preventDefault();
    const summary = document.getElementById('castingReferences');
    summary.parentElement.open = true;
    summary.focus();
    summary.scrollIntoView({block:'nearest'});
  });
  changeMode(conventional.getAttribute('aria-pressed') === 'true' ? 'conventional' : 'continuous');
})();

