(() => {
  const select = document.getElementById('castingDefect');
  const conventional = document.getElementById('ing');
  const continuous = document.getElementById('cc');
  const steel = '#476478', dark = '#173e50', hatch = '#7896a6', blue = '#0786b1';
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
    pipe:'M123 31H178L165 51L158 59L151 83L143 74L139 56Z',
    pores:'M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z M142 111l6-4 4 4-4 7z M159 119l4-3 4 3-2 5z',
    bands:'M111 60L138 74L148 92L143 96L131 82L112 68Z M190 65L164 78L152 100L157 103L171 85L191 72Z M146 108L152 103L157 108L153 131H148Z',
    surface:'M98 40l9 11-2 15 5 15-6 15 4 20-10 11v-21l3-10-3-10z',
    internal:'M179 61l-4 21-13 12-2 18-5-23 14-13z',
    center:'M148 37l6 10-2 15 5 22-6 18 3 24-5 11-4-20 1-15-4-15 4-26z'
  };
  const input = id => document.getElementById(id);
  const controls = ids => ids.map(input);
  const ingControls = controls(['ingFeeding','ingInterdendritic','ingFlow']);
  const ccControls = controls(['ccCooling','ccSupport','ccFlow']);
  const solidificationFrames = {
    pipe: ['M142 31H158L153 38L148 40Z','M133 31H167L157 45L151 62L144 51Z',marks.pipe],
    pores: ['M146 61l5-5 7 3-2 7-7 3z','M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z',marks.pores],
    bands: ['M111 60L125 68L123 73L112 68Z','M111 60L138 74L148 92L143 96L131 82L112 68Z M190 65L174 74L171 80L191 72Z',marks.bands],
    surface: ['M98 40l7 11-7 13z','M98 40l9 11-2 15 5 15-6 15-6-10z',marks.surface],
    internal: ['M179 61l-4 13-4 3 2-12z','M179 61l-4 21-13 12 5-14z',marks.internal],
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
        tint.addColorStop(0,'rgba(180,205,216,0)');
        tint.addColorStop(.5,'rgba(180,205,216,.62)');
        tint.addColorStop(1,'rgba(180,205,216,0)');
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

  function draw(canvas, defect) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(2,0,0,2,0,0);
    ctx.clearRect(0,0,300,170);
    function path(data, fill, stroke, width = 2) {
      const shape = new Path2D(data);
      if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.lineJoin = 'round';
        ctx.stroke(shape);
      }
    }
    const isContinuous = mode === 'continuous';
    const body = isContinuous ? 'M98 22H202V144H98Z' : 'M89 31H211L193 144H107Z';
    const outline = new Path2D(body);
    const profile = new Path2D(outline);
    const enrichment = defect && ['bands','center'].includes(defect.id);
    if (defect && !enrichment) profile.addPath(new Path2D(marks[defect.id]));
    ctx.save();
    ctx.clip(outline);
    ctx.clip(profile,'evenodd');
    path(body,steel,dark);
    for (let x = -40; x < 210; x += 11) path('M'+x+' 145l120 -125',null,hatch,1);
    ctx.restore();
    if (isContinuous) path('M223 43v65m-5-7 5 7 5-7',null,blue);

    if (enrichment) path(marks[defect.id],'rgba(180,205,216,.52)');
    ctx.fillStyle = dark;
    ctx.font = '600 12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(isContinuous ? 'Corte longitudinal do veio' : 'Corte longitudinal do lingote',150,163);
  }

  function render() {
    const defect = defects[mode][selection[mode]];
    const example = document.getElementById('defectExample');
    document.getElementById('defectCaption').textContent = defect.name;
    document.getElementById('defectRecognition').textContent = 'Como reconhecer. '+defect.recognition;
    document.getElementById('defectConditions').textContent = 'Condições que favorecem. '+defect.conditions;
    example.setAttribute('aria-label',defect.name+'. '+defect.recognition);
    draw(document.getElementById('defectReference'));
    draw(example,defect);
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

