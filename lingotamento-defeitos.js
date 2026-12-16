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

  const photos = {
    pipe: ['rechupe',698,732,'Corte longitudinal do lingote'],
    pores: ['microporosidade',731,732,'Vista ampliada entre dendritas'],
    bands: ['macrossegregacao',706,732,'Corte longitudinal do lingote'],
    surface: ['trinca-superficial',718,724,'Face do veio'],
    internal: ['trinca-interna',718,724,'Corte do veio'],
    center: ['segregacao-central',719,724,'Corte transversal da placa']
  };

  function render() {
    const defect = defects[mode][selection[mode]];
    const example = document.getElementById('defectExample');
    document.getElementById('defectCaption').textContent = defect.name;
    document.getElementById('defectRecognition').textContent = 'Como reconhecer. '+defect.recognition;
    document.getElementById('defectConditions').textContent = 'Condições que favorecem. '+defect.conditions;
    const [file, width, height, view] = photos[defect.id];
    example.alt = view + '. ' + defect.recognition;
    example.width = width;
    example.height = height;
    example.src = 'defeitos/' + file + '.jpg';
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

