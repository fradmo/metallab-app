(() => {
  const el = id => document.getElementById(id);
  const lab = el('processLab');
  const canvas = el('labCanvas');
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  const steel = '#476478', dark = '#173e50', pale = '#a5c2cd';
  const hot = '#ffad37', amber = '#ffcb5e', blue = '#0786b1';
  const number = (value, digits = 0) => value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  });
  const parameter = (label, unit, min, max, step, value) => ({label, unit, min, max, step, value});
  const rectangle = (x, y, width, height, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  const line = (points, color, width = 2) => {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  const circle = (x, y, radius, color) => {
    ctx.beginPath(); ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color; ctx.fill();
  };
  const polygon = (points, color) => {
    ctx.beginPath(); ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  const text = (label, x, y) => {
    ctx.font = '600 13px system-ui'; ctx.fillStyle = dark; ctx.fillText(label, x, y);
  };
  const arrow = (x, y, length, color = blue) => {
    const end = x + length, tip = Math.sign(length) * 7;
    line([[x,y],[end,y],[end-tip,y-5],[end,y],[end-tip,y+5]], color);
  };
  function foundry(p, [volume, flow, chill]) {
    const filled = Math.min(1, 2 * p);
    const solid = Math.min(1, Math.max(0, 2 * p - 1) * chill / 2);
    rectangle(92, 93, 236, 117, steel);
    rectangle(112, 112, 196, 75, '#e3edf0');
    rectangle(139, 62, 17, 105, '#e3edf0');
    if (filled > 0) {
      const height = 75 * filled;
      rectangle(112, 187 - height, 196, height, hot);
      rectangle(112, 187 - height, 196 * solid, height, pale);
      if (p < .5) line([[99,43],[148,66],[148,157]], hot, 2 + flow / 35);
    }
    polygon([[62,29],[105,36],[96,53],[71,51]], dark);
    if (p >= .5) {
      arrow(106, 144, -25 - chill * 4);
      arrow(315, 144, 25 + chill * 4);
    }
    text('Canal de entrada', 163, 78);
    text('Molde e cavidade', 146, 228);
    return {
      stage: p < .5 ? 'Enchimento pelo canal' : 'Resfriamento após o enchimento',
      metrics: [['Tempo de enchimento', number(volume / flow, 1) + ' s'], ['Cavidade preenchida', number(filled * 100) + '%']]
    };
  }
  function forming(kind, p, [initial, reduction]) {
    const size = initial * 1.6, output = size * (1 - reduction / 100);
    const active = 1 - p * reduction / 100;
    if (kind === 'Forjamento') {
      const thickness = size * active, width = 85 / active;
      rectangle(112, 188, 196, 13, dark);
      rectangle(210 - width / 2, 188 - thickness, width, thickness, amber);
      rectangle(122, 175 - thickness, 176, 13, steel);
      line([[210,38],[210,166-thickness]], blue, 3);
      text('Matrizes de compressão', 128, 222);
    } else {
      const end = 214 + 125 * p;
      if (kind === 'Laminação') {
        for (const y of [129-output/2-30, 129+output/2+30]) {
          circle(210,y,30,steel); circle(210,y,20,pale); circle(210,y,6,dark);
          const angle = p * 20 * (y < 129 ? 1 : -1);
          line([[210,y],[210+17*Math.cos(angle),y+17*Math.sin(angle)]], dark, 2);
        }
      } else {
        polygon([[174,66],[236,66],[236,129-output/2],[215,129-output/2],[174,129-size/2]],steel);
        polygon([[174,192],[236,192],[236,129+output/2],[215,129+output/2],[174,129+size/2]],steel);
      }
      polygon([[66,129-size/2],[173,129-size/2],[214,129-output/2],[end,129-output/2],
        [end,129+output/2],[214,129+output/2],[173,129+size/2],[66,129+size/2]],amber);
      arrow(kind === 'Trefilação' ? 275 : 65, 208, 57);
      text(kind === 'Extrusão' ? 'Material empurrado' : kind === 'Trefilação' ? 'Fio puxado' : 'Chapa entre cilindros', 118, 230);
    }
    const final = initial * (kind === 'Forjamento' ? active : 1 - reduction / 100);
    const areaRatio = (final / initial) ** 2;
    return {stage: kind, metrics: [
      [kind === 'Forjamento' ? 'Altura atual' : 'Dimensão de saída', number(final, 1) + ' mm'],
      kind === 'Extrusão' || kind === 'Trefilação' ? ['Redução de área circular', number((1 - areaRatio) * 100, 1) + '%'] :
        ['Redução de espessura', number((1 - final / initial) * 100, 1) + '%']
    ]};
  }
  function machining(p, [speed, feed, depth]) {
    const x = 75 + p * 267, cut = depth * 9;
    rectangle(64, 148, 292, 58, steel);
    rectangle(64, 148, x - 64, cut, '#f8fbfc');
    line([[64,148+cut],[x,148+cut]], pale);
    polygon([[x,148+cut],[x+17,113],[x+62,96],[x+66,111],[x+24,133]], dark);
    if (p > 0 && p < 1) {
      const curl = 14 + feed * 32;
      ctx.beginPath(); ctx.moveTo(x,148+cut); ctx.bezierCurveTo(x-curl,141,x-curl,100,x-5,104);
      ctx.strokeStyle = hot; ctx.lineWidth = 2 + depth; ctx.stroke();
    }
    arrow(Math.min(x, 307), 70, 42);
    text('Ferramenta', Math.min(x + 10, 325), 88);
    text('Peça', 74, 229);
    return {stage:'Torneamento · vista esquemática do corte', metrics:[
      ['Taxa de remoção aproximada', number(speed * feed * depth, 1) + ' cm³/min'],
      ['Avanço por volta', number(feed, 2) + ' mm/volta']
    ]};
  }
  function welding(p, [current, voltage, speed]) {
    const heat = .8 * current * voltage / (1000 * speed);
    const x = 62 + 288 * p, width = Math.min(30, 5 + heat * 15);
    rectangle(60,114,300,32,steel); rectangle(60,155,300,32,steel);
    if (p > 0) rectangle(60,150-width/2,x-60,width,pale);
    circle(x,150,width/2,hot);
    polygon([[x-9,48],[x+5,47],[x+8,126],[x-4,126]],dark);
    line([[x+2,126],[x-4,136],[x+5,141],[x,148]],blue,3);
    text('Junta vista de cima', 61,211);
    text('Tocha e arco', Math.min(x+18,310),62);
    return {stage:'Cordão de solda por arco', metrics:[
      ['Aporte térmico estimado', number(heat, 2) + ' kJ/mm'],
      ['Potência elétrica', number(current * voltage / 1000, 2) + ' kW']
    ]};
  }
  function powder(p, [pressure, dwell]) {
    const compact = Math.min(1,p*2);
    const pressStroke = compact * (14 + pressure / 17);
    rectangle(112,56,18,152,steel); rectangle(290,56,18,152,steel);
    rectangle(112,193,196,15,dark);
    rectangle(144,50+pressStroke,132,20,steel);
    for (let i=0;i<112;i++) {
      const x = 140 + i % 16 * 9;
      const y = 181 - Math.floor(i/16) * (12-pressStroke/6) + Math.sin(i*64)*2;
      circle(x,y,p>.5 ? 3+Math.min(2,(2*p-1)*dwell/40) : 3,p>.5 ? hot : steel);
    }
    text('Punção', 185,36);
    return {stage:p<.5?'Compactação do pó':'Sinterização esquemática · formação de ligações',metrics:[
      ['Pressão nominal', number(pressure)+' MPa'], ['Patamar de sinterização', number(dwell)+' min']
    ]};
  }
  function additive(p, [height, layer, exposure]) {
    const count = Math.ceil(height/layer);
    const done = Math.floor(count*p);
    const scale = 7;
    rectangle(65,180,292,22,steel);
    rectangle(90,166,240,14,pale);
    const built = done ? Math.min(height,done*layer)*scale : 0;
    rectangle(130,166-built,140,built,dark);
    for (let i=1;i<done;i++) rectangle(130,166-i*layer*scale,140,.5,pale);
    const x = 131 + (p*count % 1)*137;
    line([[x,27],[x,166-built]], exposure > 180 ? hot : blue, 1+exposure/90);
    circle(x,166-built,2+exposure/90,hot);
    text('Laser e leito de pó', 69,220);
    return {stage:'Fusão a laser em leito de pó · corte esquemático',metrics:[
      ['Camadas concluídas', done+' / '+count], ['Altura nominal construída', number(Math.min(height,done*layer),2)+' mm']
    ]};
  }
  function heat(p, [peak, hold, cooling]) {
    const heatTime = 20, end = heatTime + hold + cooling;
    const elapsed = p * end;
    const temperature = elapsed < heatTime ? 25+(peak-25)*elapsed/heatTime :
      elapsed < heatTime+hold ? peak : peak-(peak-25)*(elapsed-heatTime-hold)/cooling;
    const x = t => 56 + t / end * 312;
    const y = temp => 205 - temp / 1050 * 153;
    line([[56,42],[56,205],[378,205]],steel);
    line([[x(0),y(25)],[x(heatTime),y(peak)],[x(heatTime+hold),y(peak)],[x(end),y(25)]],hot,3);
    circle(x(elapsed),y(temperature),6,blue);
    text('Temperatura (°C)', 54,28);
    text('Tempo (min)', 278,228);
    return {
      stage:elapsed<heatTime?'Aquecimento':elapsed<heatTime+hold?'Patamar de temperatura':'Resfriamento',
      metrics:[['Temperatura do ciclo', number(temperature)+' °C'],['Taxa média no resfriamento',number((peak-25)/cooling,1)+' °C/min']]
    };
  }
  const formingVariants = ['Extrusão','Trefilação','Laminação','Forjamento'];
  const modes = {
    foundry: {
      title:'Fundição', intro:'O metal líquido entra no molde pelos canais e reproduz a forma da cavidade ao solidificar.',
      params:[parameter('Volume da cavidade','cm³',100,700,25,350),parameter('Vazão média','cm³/s',25,175,5,75),parameter('Intensidade de resfriamento','nível',1,4,1,2)],
      observe:'A vazão altera o tempo calculado de enchimento. As setas e a faixa sólida representam a retirada de calor de forma esquemática.',
      exercise:'Dobre a vazão com o volume fixo. Compare o tempo de enchimento e depois varie apenas o resfriamento.',
      reference:'ASM International, Casting, vol. 15 (1988). Gating Systems e Gating and Risering abordam canais e alimentadores. Casting Defects descreve defeitos de fundição.',
      limits:'O tempo de enchimento é volume dividido pela vazão média. A distribuição do metal e o avanço da solidificação são esquemáticos. O modelo não calcula turbulência, porosidade ou rechupe.', draw:foundry
    },
    forming: {
      title:'Conformação mecânica', intro:'A forma muda por deformação plástica. Compare como a ferramenta aplica a carga em cada operação.',
      params:[parameter('Dimensão inicial','mm',10,50,1,30),parameter('Redução da dimensão','%',5,55,1,30)],
      variants:formingVariants,
      observe:'A extrusão empurra o material por uma matriz. A trefilação puxa o fio. A laminação reduz a espessura entre cilindros, e o forjamento comprime a peça entre matrizes.',
      exercise:'Use a mesma redução para comparar trefilação e laminação. A primeira exibe a redução de área circular, e a segunda, a redução de espessura.',
      limits:'A dimensão inicial representa diâmetro na extrusão e na trefilação, espessura na laminação e altura no forjamento. O esquema não calcula carga, atrito, retorno elástico ou defeitos.', draw:(p, values, kind) => forming(kind,p,values)
    },
    machining:{
      title:'Usinagem', intro:'No torneamento, a ferramenta remove material da peça na forma de cavaco.',
      params:[parameter('Velocidade de corte','m/min',30,250,5,120),parameter('Avanço','mm/volta',.05,.45,.01,.18),parameter('Profundidade de corte','mm',.5,4,.1,2)],
      observe:'A profundidade muda a camada removida no esquema. O avanço também afeta a forma esquemática do cavaco.',
      exercise:'Dobre o avanço mantendo velocidade e profundidade fixas. Compare a taxa de remoção.',
      limits:'A taxa aproximada é o produto de velocidade, avanço e profundidade, com unidades convertidas para cm³/min. O cavaco é ilustrativo. A simulação não calcula forças, temperatura nem desgaste.', draw:machining
    },
    welding:{
      title:'Soldagem', intro:'O arco fornece calor à junta e a tocha percorre a linha de união.',
      params:[parameter('Corrente','A',60,240,5,140),parameter('Tensão do arco','V',16,32,1,23),parameter('Velocidade de soldagem','mm/s',2,12,.5,5)],
      observe:'Com corrente e tensão fixas, aumentar a velocidade reduz a energia estimada por comprimento. A largura desenhada é apenas um indicador visual.',
      exercise:'Compare 4 e 8 mm/s sem mexer na corrente ou na tensão. Observe a estimativa de aporte térmico.',
      limits:'A estimativa usa corrente × tensão × eficiência de 0,8, dividida pela velocidade. A eficiência é uma hipótese do exemplo. O modelo não prevê penetração nem qualidade da junta.', draw:welding
    },
    powder:{
      title:'Metalurgia do pó', intro:'O pó é compactado na matriz. Depois, a sinterização favorece ligações entre as partículas.',
      params:[parameter('Pressão de compactação','MPa',100,800,25,400),parameter('Tempo no patamar','min',10,100,5,45)],
      observe:'Aumentar a pressão intensifica o rearranjo desenhado. O segundo estágio representa ligações entre partículas, não o pó sendo fundido por completo.',
      exercise:'Compare dois níveis de pressão no fim da compactação e depois mantenha a pressão fixa para variar o patamar.',
      limits:'O curso do punção e a formação de ligações são representações qualitativas. Densidade, retração e cinética exigem dados de material e temperatura.', draw:powder
    },
    additive:{
      title:'Manufatura aditiva', intro:'Na fusão a laser em leito de pó, a peça cresce pela sobreposição de camadas.',
      params:[parameter('Altura da peça','mm',6,18,1,12),parameter('Espessura da camada','mm',.03,.12,.01,.06),parameter('Potência do laser','W',80,300,10,170)],
      observe:'Camadas mais finas exigem mais passadas para a mesma altura. A potência altera apenas o traço visual do laser.',
      exercise:'Mantenha a altura em 12 mm e compare camadas de 0,04 e 0,08 mm.',
      limits:'O número de camadas arredonda a razão altura/espessura para cima. O esquema assume altura final nominal e não calcula fusão, porosidade ou acabamento.', draw:additive
    },
    heat:{
      title:'Tratamentos térmicos', intro:'Explore um ciclo ilustrativo de aquecimento, patamar e resfriamento.',
      params:[parameter('Temperatura de patamar','°C',400,1000,10,820),parameter('Tempo no patamar','min',5,90,5,30),parameter('Duração do resfriamento','min',1,120,1,45)],
      observe:'O patamar prolonga a permanência na temperatura escolhida. Encurtar o resfriamento aumenta a taxa média.',
      exercise:'Mantenha 820 °C e compare resfriamentos de 10 e 60 minutos. Observe como muda a inclinação da curva.',
      limits:'O gráfico prescreve um ciclo linear por etapas, com aquecimento de 20 minutos e temperatura inicial e final de 25 °C. Fases e dureza dependem da liga e de dados TTT ou CCT.', draw:heat
    }
  };
  let current, inputs = [], progress = 0, running = false, frame, start;
  const play = el('labPlay'), slider = el('labProgress'), variant = el('labVariant');
  function redraw() {
    ctx.clearRect(0,0,420,260);
    const result = current.draw(progress,inputs.map(input=>input.valueAsNumber),variant.value);
    el('labStage').textContent = result.stage;
    el('labProgressValue').textContent = number(progress*100)+'%';
    slider.value = progress*100;
    const items = result.metrics.map(([label,value]) => {
      const box = document.createElement('div'), caption = document.createElement('small'), reading = document.createElement('strong');
      caption.textContent = label;
      reading.textContent = value;
      box.append(caption,reading);
      return box;
    });
    el('labMetrics').replaceChildren(...items);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(frame);
    play.textContent = 'Reproduzir';
  }
  function tick(time) {
    progress = Math.min(1,(time-start)/8000);
    redraw();
    if (progress < 1) frame = requestAnimationFrame(tick);
    else pause();
  }
  play.onclick = () => {
    if (running) { pause(); return; }
    if (progress === 1) progress = 0;
    start = performance.now()-progress*8000;
    running = true;
    play.textContent = 'Pausar';
    frame = requestAnimationFrame(tick);
  };
  el('labReset').onclick = () => { pause(); progress=0; redraw(); };
  el('labStep').onclick = () => { pause(); progress=Math.min(1,progress+.1); redraw(); };
  slider.oninput = () => { pause(); progress=slider.valueAsNumber/100; redraw(); };
  variant.onchange = () => { pause(); progress=0; redraw(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  function route(focus) {
    const key = location.hash.slice(1);
    const mode = Object.hasOwn(modes, key) ? modes[key] : null;
    pause();
    lab.hidden = !mode;
    if (!mode) return;
    current = mode;
    progress = 0;
    el('labTitle').textContent = mode.title;
    el('labIntro').textContent = mode.intro;
    el('labObserve').textContent = mode.observe;
    el('labExercise').textContent = mode.exercise;
    el('labLimits').textContent = mode.limits;
    el('labReference').textContent = mode.reference ?? '';
    el('labReference').hidden = !mode.reference;
    canvas.setAttribute('aria-label','Esquema de '+mode.title.toLocaleLowerCase('pt-BR'));
    el('labVariantLabel').hidden = !mode.variants;
    variant.replaceChildren(...(mode.variants ?? []).map(name=>new Option(name,name)));
    inputs = [];
    el('labParams').replaceChildren(...mode.params.map(spec => {
      const label = document.createElement('label');
      const value = document.createElement('output');
      const input = document.createElement('input');
      input.type = 'range';
      for (const property of ['min','max','step','value']) input[property] = spec[property];
      const update = () => { value.textContent = number(input.valueAsNumber, spec.step < 1 ? (spec.step < .1 ? 2 : 1) : 0)+' '+spec.unit; };
      update();
      input.oninput = () => { update(); redraw(); };
      label.append(spec.label,value,input);
      inputs.push(input);
      return label;
    }));
    redraw();
    if (focus) { lab.querySelector('.back').focus({preventScroll:true}); window.scrollTo(0,0); }
  }
  window.addEventListener('hashchange', () => route(true));
  route(false);
})();

