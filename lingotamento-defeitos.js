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
        id:'bands', name:'Macrossegregação tipo A',
        recognition:'Canais estreitos e inclinados entre a superfície e o eixo, na metade superior do lingote. O violeta indica metal sólido enriquecido em soluto em relação à matriz ao redor.',
        conditions:'Durante a solidificação, líquido enriquecido pode subir por canais entre dendritas. Quando esse líquido solidifica, deixa regiões cuja composição difere da do restante do lingote. O esquema destaca o padrão tipo A.'
      },
      {
        id:'hot', name:'Trincamento a quente',
        recognition:'Abertura irregular, às vezes ramificada, em uma região que solidifica tarde. O exemplo mostra uma trinca que aflora na borda.',
        conditions:'A contração restringida pode solicitar a região pastosa quando a rede sólida ainda tem pouca ductilidade e a alimentação de líquido é limitada.'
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
      },
      {
        id:'cross', name:'Trinca transversal superficial',
        recognition:'Fissura na face do veio orientada transversalmente à direção de extração. No corte animado, sua abertura aparece na borda.',
        conditions:'A deformação em tração durante o endireitamento pode abrir ou propagar uma trinca, especialmente se a superfície estiver em uma faixa de baixa ductilidade.'
      }
    ]
  };
  let mode = 'conventional';
  const selection = {conventional:0, continuous:0};

  const marks = {
    hot:'M0 0l-7-5-4 1-6-7-7-3 8 1 6 5 4-1 6 5z M-10-5l-5 6-7 1 7-3z',
    cross:'M0 0l14-3 9 2 12-4 18 1-18 1-12 5-9-2-14 4z',
    pipe:'M122 31H178L175 35L169 37L171 40L164 43L165 47L158 52L160 55L155 57L154 65L152 66L152 75L149 82L148 71L144 66L145 61L140 59L141 55L136 49L137 46L131 43L132 39L126 36Z',
    pores:'M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z M142 111l6-4 4 4-4 7z M159 119l4-3 4 3-2 5z',
    surface:'M98 40l6 11-2 9 9 12-5 12 7 17-5 13 2 13-6-14 2-12-8-15 4-13-5-10Z',
    internal:'M181 61l-7 14-8 6-6 16 3-16 8-8Z M172 101l-11 7-6 12 2-14Z M188 84l-5 9-8 3 6-7Z',
    center:'M149 37C156 47 149 58 155 69S151 86 156 99S154 124 148 137C145 125 150 116 144 104S145 84 142 72S147 50 149 37Z'
  };
  const input = id => document.getElementById(id);
  const controls = ids => ids.map(input);
  const ingControls = controls(['ingFeeding','ingInterdendritic','ingFlow','ingRestraint']);
  const ccControls = controls(['ccCooling','ccSupport','ccFlow','ccStraighten']);
  const solidificationFrames = {
    hot: ['M0 0l-8-4 8 2z','M0 0l-7-5-4 1-6-7 7 5 4-1 6 5z',marks.hot],
    cross: ['M0 0l13-3-13 5z','M0 0l14-3 9 2 12-4-12 6-9-2-14 4z',marks.cross],
    pipe: ['M142 31H158L153 38L148 40Z','M133 31H167L157 45L151 62L144 51Z',marks.pipe],
    pores: ['M146 61l5-5 7 3-2 7-7 3z','M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z',marks.pores],
    bands: [
      'M147 99Q148 96 150 98Q158 113 161 128Q159 132 157 128Q154 114 147 99Z M267 104Q269 101 271 104Q265 120 262 131Q259 134 258 131Q260 120 267 104Z',
      'M144 87Q146 84 149 87Q159 103 165 131Q164 137 160 132Q154 105 144 87Z M266 90Q269 85 272 88Q264 103 259 128Q257 134 254 130Q257 104 266 90Z M159 120Q161 118 163 120Q171 133 177 157Q175 161 172 157Q168 138 159 120Z M251 123Q254 120 256 123Q248 138 245 158Q242 161 240 158Q242 139 251 123Z',
      'M143 79Q146 75 150 80Q160 95 166 116L171 135Q172 141 168 140Q164 138 163 129Q154 99 143 79Z M270 78Q273 74 276 79Q265 98 261 116L255 137Q253 141 250 138Q250 133 253 124Q259 94 270 78Z M155 116Q157 111 161 114Q169 127 174 145L180 165Q180 170 176 168Q173 166 172 159Q165 135 155 116Z M255 115Q258 111 261 115Q253 131 249 144L243 165Q240 171 237 165Q241 145 246 132Q250 121 255 115Z M171 154Q174 150 177 155Q183 165 186 180L191 193Q190 199 186 195Q184 193 183 187Q178 170 171 154Z M242 153Q246 150 247 155Q241 166 237 181L233 194Q229 198 227 194Q230 180 234 169Q237 159 242 153Z'
    ],
    surface: ['M98 40l2 9 1 5-1 7-1-6z','M98 40l2 9 1 5-1 7 2 6-.4 9 1.4 8-2-7 .5-9-2-6 .6-7z',marks.surface],
    internal: ['M181 61l-6 12-3 5 2-7z','M181 61l-6 12-3 5-7 6-5 11 4-12 7-7 3-5z',marks.internal],
    center: ['M148 37l6 10-2 15-6 2z','M148 37l6 10-2 15 5 22-6 18-7-15 2-26z',marks.center]
  };

  const ingRules = [
    {id:'hot', on:([,,,restraint])=>restraint===2, at:[.75,.86,.97]},
    {id:'pipe', on:([feeding])=>feeding===2, at:[.71,.85,.97]},
    {id:'pores', on:([feeding,dendrites])=>dendrites===2||(dendrites===1&&feeding>=1), at:[.68,.83,.96]},
    {id:'bands', on:([,,flow])=>flow===2, at:[.45,.63,.87]}
  ];
  const ccRules = [
    {id:'cross', on:([,,,strain])=>strain===2, at:[9,15,21]},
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
  const ingLayers = {pipe:input('ingTopCut'), pores:input('ingSolidCut'), bands:input('ingDefectFrames'), hot:input('ingSolidCut')};
  const ns = 'http://www.w3.org/2000/svg';
  const statusIng = input('ingDefectStatus'), statusCc = input('ccDefectStatus');
  const ingTransforms = {
    hot:'translate(297 216) scale(1.75 1.5)',
    pipe:'translate(210 50) scale(1.15 1.45) translate(-150 -31)',
    pores:'translate(210 148) scale(1.3 1.25) translate(-150 -61)',
  };
  const visible = active=>active.filter(frame=>frame.index>=0);
  window.castingDefectFrames = {
    conventional(progress) {
      const active = frames(ingRules,ingControls,progress);
      updateStatus(statusIng,active);
      const current = visible(active);
      input('ingSegLegend').hidden = !current.some(frame=>frame.id==='bands');
      const key = current.map(({id,index})=>id+index).join('/');
      if (key === ingKey) return;
      ingKey = key;
      for (const layer of Object.values(ingLayers)) layer.replaceChildren();
      for (const {id,index} of current) {
        const shape = document.createElementNS(ns,'path');
        shape.setAttribute('d',solidificationFrames[id][index]);
        if (ingTransforms[id]) shape.setAttribute('transform',ingTransforms[id]);
        if (id !== 'bands') shape.setAttribute('fill','black');
        ingLayers[id].append(shape);
        if (id === 'hot' && index > 0) {
          const left = shape.cloneNode();
          left.setAttribute('transform','translate(123 164) scale(-1.45 1.2)');
          ingLayers.hot.append(left);
          if (index === 2) {
            const shoulder = shape.cloneNode();
            shoulder.setAttribute('transform','translate(297 126) scale(1.03 1.06)');
            ingLayers.hot.append(shoulder);
          }
        }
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
          transform = new DOMMatrix().translate(170,project(1)+7).scale(1.48,.92).translate(-98,-40);
        } else if (id === 'cross') {
          transform = new DOMMatrix().translate(170,project(1)+135).scale(1.23,1.55);
        } else if (id === 'internal') {
          transform = new DOMMatrix().translate(276,project(Math.max(1.25,depth*.49))).scale(1.16,.9).translate(-179,-61);
        } else {
          const y = project(depth)+4;
          transform = new DOMMatrix().translate(230,y).scale(1.08,Math.min(.74,(494-y)/100)).translate(-151,-37);
          enrichment = new Path2D();
          enrichment.addPath(shape,transform);
          continue;
        }
        profile.addPath(shape,transform);
        if (id === 'surface' && index > 0) {
          profile.addPath(shape,new DOMMatrix().translate(290,project(1)+62).scale(-1.15,.72).translate(-98,-40));
        }
      }
      ctx.fillStyle = '#192b39';
      ctx.fill(outline);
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
    surface: ['trinca-superficial',718,724,'Face do veio'],
    internal: ['trinca-interna',718,724,'Corte do veio'],
    center: ['segregacao-central',719,724,'Corte transversal da placa']
  };

  const map = input('defectMap');
  const art = map.getContext('2d');
  function drawMap(highlight) {
    art.setTransform(2,0,0,2,0,0);
    art.clearRect(0,0,420,255);
    const plate = mode === 'continuous';
    const colours = {edge:'#263c52', face:'#7f9eae', cut:'#d7e6ea', light:'#a8c3ce', depth:'#527083', crack:'#27394b', enriched:'#7d6b9b', badge:'#006473'};
    function shape(data, fill, stroke, width = 2) {
      const path = new Path2D(data);
      if (fill) { art.fillStyle = fill; art.fill(path); }
      if (stroke) { art.strokeStyle = stroke; art.lineWidth = width; art.lineJoin = 'round'; art.lineCap = 'round'; art.stroke(path); }
    }
    function dot(x,y,r,fill,stroke) {
      art.beginPath(); art.arc(x,y,r,0,2*Math.PI); art.fillStyle=fill; art.fill();
      if (stroke) { art.strokeStyle=stroke; art.lineWidth=2; art.stroke(); }
    }
    function label(value,x,y,align='center',fill=colours.edge,size=13) {
      art.textAlign=align; art.font='700 '+size+'px system-ui'; art.fillStyle=fill; art.fillText(value,x,y);
    }
    art.fillStyle='#edf6f7';art.fillRect(0,0,420,255);
    for(let x=12;x<420;x+=14) for(let y=14;y<255;y+=14) dot(x,y,.65,'#ccdee3');
    const dark=colours.crack, band=colours.enriched;
    let positions;
    if (!plate) {
      shape('M110 226Q209 204 318 224Q215 246 110 226Z','#d5e5e9');
      shape('M130 51L164 29H289L320 51L290 208L267 223H151Z',colours.depth,colours.edge);
      shape('M130 51L164 29H289L320 51H295L265 43H186L160 51Z',colours.light,colours.edge);
      const section = 'M130 51H189L198 61L205 63L208 76L216 91L220 76L229 69L236 51H294L268 222H154Z';
      shape(section,colours.cut,colours.edge);
      art.save();
      art.clip(new Path2D(section));
      for (let y=35;y<302;y+=8) shape('M124 '+y+'l175 -76',null,'#98b4bf',1.1);
      art.restore();
      shape('M189 51L195 42L236 42L236 51L229 69L220 76L216 91L208 76L205 63L198 61Z','#263645',dark);
      shape('M147 77L170 204M279 76L258 205',null,'#a8c3ce',3);
      art.save();
      art.clip(new Path2D(section));
      art.translate(130,51);
      art.scale(.94,.72);
      art.translate(-123,-50);
      shape(solidificationFrames.bands[2],highlight===2?'#8b70ad':'#a097b0');
      art.clip(new Path2D(solidificationFrames.bands[2]));
      for (let y=80;y<300;y+=10) shape('M124 '+y+'l175 -76',null,'#cdb9df',1);
      art.restore();
      for(const [x,y,r] of [[202,108,2.6],[230,129,3.2],[210,138,2],[216,151,3.8],[200,165,2.6],[223,176,2.3],[210,183,2.8]]) {
        shape('M'+(x-r)+' '+y+'l'+r+' '+(-r)+' '+r+' '+(r*.7)+' '+(-r*.45)+' '+r+'z',dark);
      }
      shape('M272 194l-10-8-6 0-4-8-9-4m13 12-5 7-8 2m9-17-2-6 M146 158l8-7 8-1 7-9 10-2m-17 11 5 7 9 5 M285 105l-8 5-8-2-7 6',null,dark,3.5);
      label('Corte longitudinal do lingote',210,244);
      positions=[[214,63,85,48],[221,151,105,161],[163,106,99,105],[264,189,329,179]];
    } else {
      shape('M88 78L266 36 342 74 164 119Z',colours.face,colours.edge);
      shape('M88 78L164 119V196L88 156Z',colours.depth,colours.edge);
      shape('M164 119L342 74V152L164 196Z',colours.cut,colours.edge);
      shape('M92 86L160 122V193L92 153Z',colours.light);
      for (let i=0;i<6;i++) shape('M'+(115+i*23)+' '+(72-i*5)+'l69 35',null,'#678997',1.7);
      shape('M107 88l23-7 20-2 20-7 15-3 13-5 17-3 17-7 M154 110l18-7 12 0 20-8 12-1 16-8',null,dark,4.2);
      shape('M240 43l14 9 2 4 10 4 4 6 16 8m-21-14 8-2',null,dark,4.3);
      shape('M177 157l20-5 9 1 21-7 10 1 24-8 9 1 54-15',null,band,6.3);
      for (const [x,y] of [[199,130],[225,172],[265,121],[294,152]]) shape('M'+x+' '+y+'l9-9 6-1 7-9',null,dark,3.3);
      shape('M137 215l148-36m-8-3 8 3-6 7',null,'#256d83',2.6);
      label('Extração',212,225,'center','#256d83');
      label('Face e corte esquemáticos do veio',210,244);
      positions=[[177,71,93,40],[227,162,131,154],[272,137,346,177],[266,59,337,37]];
    }
    for (const [i,[x,y,bx,by]] of positions.entries()) {
      const selected = i === highlight;
      shape('M'+x+' '+y+'L'+bx+' '+by,null,selected?colours.badge:'#526b78',selected?2.7:1.3);
      if (selected) dot(x,y,8,'rgba(231,247,249,.12)',colours.badge);
      dot(bx,by,selected?14:11,selected?colours.badge:'#f7fcfd',colours.badge);
      label(String(i+1),bx,by+4,'center',selected?'#ffffff':colours.badge,selected?15:12);
    }
  }


  function render() {
    const defect = defects[mode][selection[mode]];
    const example = document.getElementById('defectExample');
    document.getElementById('defectCaption').textContent = defect.name;
    document.getElementById('defectRecognition').textContent = 'Como reconhecer. '+defect.recognition;
    document.getElementById('defectConditions').textContent = 'Condições que favorecem. '+defect.conditions;
    drawMap(selection[mode]);
    map.setAttribute('aria-label','Mapa de '+(mode === 'continuous' ? 'veio em corte' : 'lingote em corte')+'. Destaque: '+defect.name);
    input('defectSegLegend').hidden = defect.id !== 'bands';
    const photo = photos[defect.id];
    input('defectPhoto').hidden = !photo;
    if (!photo) return;
    const [file, width, height, view] = photo;
    example.alt = view + '. ' + defect.recognition;
    example.width = width;
    example.height = height;
    example.src = 'defeitos/' + file + '.jpg';
  }
  function changeMode(next) {
    mode = next;
    select.replaceChildren(...defects[mode].map((defect,i)=>new Option((i+1)+' · '+defect.name,defect.id)));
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

