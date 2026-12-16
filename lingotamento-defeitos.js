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
    path(body,steel,dark);
    ctx.save();
    ctx.clip(new Path2D(body));
    for (let x = -40; x < 210; x += 11) path('M'+x+' 145l120 -125',null,hatch,1);
    ctx.restore();
    if (isContinuous) path('M223 43v65m-5-7 5 7 5-7',null,blue);
    const marks = {
      pipe:'M123 31H178L165 51L158 59L151 83L143 74L139 56Z',
      pores:'M146 61l5-5 7 3-2 7-7 3z M135 83l5-4 5 5-2 6-7-1z M154 95l5-4 6 2 2 5-7 4z M142 111l6-4 4 4-4 7z M159 119l4-3 4 3-2 5z',
      bands:'M111 60L138 74L148 92L143 96L131 82L112 68Z M190 65L164 78L152 100L157 103L171 85L191 72Z M146 108L152 103L157 108L153 131H148Z',
      surface:'M98 40l9 11-2 15 5 15-6 15 4 20-10 11v-21l3-10-3-10z',
      internal:'M179 61l-4 21-13 12-2 18-5-23 14-13z',
      center:'M148 37l6 10-2 15 5 22-6 18 3 24-5 11-4-20 1-15-4-15 4-26z'
    };
    if (defect) {
      const isComposition = defect.id === 'bands' || defect.id === 'center';
      path(marks[defect.id],isComposition ? '#e9b450' : dark,isComposition ? '#704b19' : '#ffcf7a',1.5);
    }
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

