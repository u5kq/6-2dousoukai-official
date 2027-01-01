/* LIVING SCRAPBOOK — automatic season, time and event theme */
(()=> {
  const root=document.documentElement;
  const meta=document.querySelector('meta[name="theme-color"]');
  const header=document.querySelector('.topbar');
  const seasonNames={spring:'春',summer:'夏',autumn:'秋',winter:'冬'};
  const timeNames={morning:'朝',day:'昼',evening:'夕方',night:'夜'};
  const seasonIcons={spring:'✿',summer:'☀',autumn:'🍂',winter:'❄'};
  const eventNames={
    'new-year':'お正月','hinamatsuri':'ひな祭り','tanabata':'七夕',
    'halloween':'ハロウィン','christmas':'クリスマス','new-year-eve':'大晦日'
  };
  function getEvent(month,day){
    if(month===1&&day<=3)return 'new-year';
    if(month===3&&day===3)return 'hinamatsuri';
    if(month===7&&day===7)return 'tanabata';
    if(month===10&&day===31)return 'halloween';
    if(month===12&&(day===24||day===25))return 'christmas';
    if(month===12&&day===31)return 'new-year-eve';
    return '';
  }
  function update(){
    const now=new Date();
    const month=now.getMonth()+1,day=now.getDate(),hour=now.getHours();
    const season=month<=2||month===12?'winter':month<=5?'spring':month<=8?'summer':'autumn';
    const time=hour>=5&&hour<10?'morning':hour>=10&&hour<16?'day':hour>=16&&hour<19?'evening':'night';
    const event=getEvent(month,day);
    root.dataset.season=season;root.dataset.time=time;
    if(event)root.dataset.event=event;else delete root.dataset.event;
    const icon=event==='new-year'?'✧':event==='hinamatsuri'?'✿':event==='tanabata'?'☆':event==='halloween'?'✦':event==='christmas'?'❄':event==='new-year-eve'?'✧':seasonIcons[season];
    const label=event?eventNames[event]:seasonNames[season];
    const clockLabel=label+' · '+timeNames[time];
    let indicator=header?.querySelector('.living-theme-indicator');
    if(header&&!indicator){
      indicator=document.createElement('span');indicator.className='living-theme-indicator';
      indicator.setAttribute('aria-label','現在の季節と時間帯');
      header.append(indicator);
    }
    if(indicator)indicator.innerHTML='<span class="living-theme-icon" aria-hidden="true">'+icon+'</span><span>'+clockLabel+'</span>';
    if(meta){
      const colors={spring:'#fff7f5',summer:'#f2fbff',autumn:'#fff8ef',winter:'#f4f8ff'};
      meta.setAttribute('content',colors[season]);
    }
  }
  update();
  let lastKey='';
  const tick=()=>{const d=new Date(),key=[d.getFullYear(),d.getMonth(),d.getDate(),d.getHours()].join('-');if(key!==lastKey){lastKey=key;update();}};
  tick();window.setInterval(tick,60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update();});
})();