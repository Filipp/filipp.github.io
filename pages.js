'use strict';
(()=>{
  const {people,contacts,software,cases}=portfolioContent;
  const reader=$('reader'),after=$('after'),journey=$('journey'),mast=$('mast');
  const currentPage=()=>{
    const path=local?location.hash.slice(1):location.pathname;
    const id=path.match(/\/projects\/([\w-]+)(?:\.html|\/|\/index\.html)?$/)?.[1];
    return Object.hasOwn(cases,id)?id:'';
  };
  let page='',galleryIndex=0,transition=null;
  const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const paragraphs=s=>[s].flat().filter(Boolean).map(line=>`<p>${esc(line)}</p>`).join('');
  const ref=(id,label,style='')=>`<a href="${pageURL(id)}" data-page="${id}" class="${style}">${label}</a>`;
  const telegram=(label,style='')=>`<a href="${contacts.telegram}" target="_blank" rel="noopener noreferrer" class="${style}">${label} ${icon('out')}</a>`;
  const chips=values=>`<div class="chips">${values.map(tag=>`<span>${esc(tag)}</span>`).join('')}</div>`;
  const section=(title,body,id='')=>`<section class="chapter"${id?' id="'+id+'"':''}><h2>${title}</h2><div class="prose">${body}</div></section>`;
  const cvChapter=(title,body)=>`<section class="chapter"><h3>${title}</h3><div class="prose">${body}</div></section>`;
  const back=()=>`<a href="${pageURL('')}" data-section="work" class="backLink">${icon('back')} ${t('К портфолио','Back to work')}</a>`;
  const sectionURL=place=>(local?'':pageURL(''))+'#'+place;
  const cvLink=()=>`<a href="${sectionURL('resume')}" data-section="resume" class="pill cvLink">${icon('documentIcon')}${t('Резюме','Résumé')}</a>`;
  function pdfLink(short=false){
    const pdf=lang?'Filipp_Asanov_CG_Artist_EN.pdf':'Filipp_Asanov_CG_Artist_RU.pdf';
    const title=t('Скачать резюме PDF','Download résumé (EN, PDF)');
    return `<a href="${url('media/'+pdf)}" download="${pdf}" aria-label="${title}" class="download${short?' pill':' pill primary'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>${short?t('Резюме PDF','Résumé PDF'):title}</a>`;
  }
  function contactBar(landing=false){
    return `<div class="endBar">
      ${landing?`<h3>${t('Контакты','Contact')}</h3>`:''}
      <div class="endLinks">
        <a class="pill socialMain" href="${contacts.telegram}" target="_blank" rel="noopener noreferrer">${icon('send')}Telegram</a>
        ${landing?pdfLink(true):cvLink()}
        <a class="pill" href="${contacts.showreel}" rel="noopener noreferrer" target="_blank">${icon('play')}${t('Шоурил','Showreel')}</a>
        <a class="pill" href="${contacts.linkedin}" rel="noopener noreferrer" target="_blank">${icon('linkedinIcon')}LinkedIn</a>
      </div>
      ${landing?`<a class="phone" href="${contacts.phoneHref}">${contacts.phone}</a>`:''}
      <a class="address" href="${contacts.emailHref}">${contacts.email}</a>
      <div class="colophon"><span>© 2021–${new Date().getFullYear()} ${people[lang].person.name}</span>
      ${landing?`<button data-section="home">${t('На главную','Home')} ${icon('back')}</button>`:
        `<button class="returnWork" data-section="work">${icon('gridIcon')}${t('К портфолио','Back to work')}</button>`}</div>
    </div>`;
  }
  function jobs(){
    return people[lang].experience.map(job=>{
      const work=job.projects?job.projects.map(item=>{
        const title=item.slug?ref(item.slug,esc(item.title)+' '+icon('out'),'inlineProject'):esc(item.title);
        return `<div class="client"><div class="clientTitle">${title}</div>${paragraphs(item.description)}</div>`;
      }).join(''):`<ul>${job.bullets.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>`;
      return `<article class="job"><div class="tenure">${job.organization?`<b>${esc(job.organization)}</b>`:''}<span>${job.displayDate}</span></div>
      <div><h4 class="jobTitle">${esc(job.publicRole)}</h4>${work}</div></article>`;
    }).join('');
  }
  const softwareArt={"after-effects":"<svg class=\"softwareIcon\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 96\">\r\n  <rect x=\"1.5\" y=\"1.5\" width=\"97\" height=\"93\" rx=\"17\" stroke=\"#9999ff\" stroke-opacity=\".52\" stroke-width=\"3\" fill=\"#00005b\"/>\r\n  <path fill=\"#9999ff\" fill-rule=\"evenodd\" d=\"M12 69L26 27Q26.5 26 26.5 22H40L56 69H45L42 59H25L22 69ZM27.6 50H39.5L33.4 30ZM67 54C67.6 62 77 63 86 59V67C82 70 77 70 73.5 70C62.5 70 56.8 62.5 56.8 51.8C56.8 41.3 63.5 33 74 33C85 33 90.5 41 88.6 53.8Q84 54.4 78 54ZM66.8 47.4H79.7C79.8 38.8 68.2 38.3 66.8 47.4Z\"/>\r\n</svg>","blender":"<svg class=\"softwareIcon\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 128\"><path d=\"M84.665 108.417c-17.386 0-31.479-13.294-31.479-29.691 0-16.395 14.093-29.689 31.479-29.689 17.387 0 31.48 13.294 31.48 29.689 0 16.397-14.093 29.691-31.48 29.691z\" fill=\"#fff\"/><path d=\"M66.54 75.381c.23-4.165 2.275-7.841 5.353-10.444 3.024-2.559 7.087-4.122 11.524-4.122 4.437 0 8.5 1.563 11.524 4.122 3.078 2.603 5.12 6.279 5.355 10.442.235 4.287-1.486 8.27-4.506 11.216-3.079 3.002-7.466 4.888-12.373 4.888-4.907 0-9.297-1.886-12.376-4.888-3.02-2.948-4.738-6.929-4.5-11.214\" fill=\"#265787\"/><path d=\"M39.657 83.815c.028 1.627.55 4.797 1.33 7.278 1.64 5.24 4.424 10.088 8.299 14.364a42.897 42.897 0 0 0 14.514 10.42 46.667 46.667 0 0 0 19.064 3.967 46.811 46.811 0 0 0 19.058-4.03c5.649-2.528 10.536-6.066 14.509-10.467 3.867-4.288 6.647-9.15 8.29-14.392a36.59 36.59 0 0 0 1.557-8.033c.207-2.656.119-5.32-.257-7.978a37.1 37.1 0 0 0-5.29-14.477 40.573 40.573 0 0 0-9.65-10.642l.006-.005-39.052-29.99-.1-.08c-2.567-1.965-6.876-1.96-9.692.013-2.852 1.995-3.173 5.289-.64 7.372l-.007.008 16.286 13.25-49.651.05h-.07c-4.102.002-8.043 2.7-8.829 6.099-.797 3.469 1.992 6.343 6.254 6.362v.011l25.163-.047L5.84 87.337l-.172.13C1.435 90.709.063 96.105 2.729 99.519c2.711 3.474 8.467 3.477 12.75.016l24.507-20.054s-.354 2.71-.329 4.334zm62.976 9.062c-5.048 5.15-12.113 8.066-19.77 8.08-7.656.017-14.726-2.877-19.777-8.016a23.495 23.495 0 0 1-5.4-8.45 21.98 21.98 0 0 1-1.241-9.439 22.325 22.325 0 0 1 2.71-8.89 24.552 24.552 0 0 1 6.008-7.145c4.907-4.002 11.153-6.166 17.695-6.174 6.542-.008 12.788 2.138 17.695 6.124a24.436 24.436 0 0 1 6.008 7.12 22.375 22.375 0 0 1 2.71 8.885 21.996 21.996 0 0 1-1.241 9.438 23.623 23.623 0 0 1-5.397 8.467\" fill=\"#e87d0d\"/></svg>","embergen":"<svg class=\"softwareIcon\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 128 144\">\r\n  <defs>\r\n    <linearGradient id=\"coal\" x2=\"0.9\" y2=\"1\"><stop stop-color=\"#ff7700\"/><stop offset=\"1\" stop-color=\"#8f0d09\"/></linearGradient>\r\n    <linearGradient id=\"ember\" x2=\"0.4\" y2=\"1\"><stop stop-color=\"#ffed3b\"/><stop offset=\".54\" stop-color=\"#ff8900\"/><stop offset=\"1\" stop-color=\"#e93307\"/></linearGradient>\r\n    <linearGradient id=\"gold\" x2=\"0\" y2=\"1\"><stop stop-color=\"#fffd8a\"/><stop offset=\"1\" stop-color=\"#ffbe08\"/></linearGradient>\r\n  </defs>\r\n  <path fill=\"url(#coal)\" d=\"M105 34C147 78 115 143 63 143C27 143 0 116 0 81C0 50 24 22 55 18L99 12Z\"/>\r\n  <path fill=\"url(#ember)\" d=\"M110 0Q122 31 82 51Q99 53 110 46Q106 66 84 70Q90 75 100 74Q92 88 78 89C53 90 61 125 93 118Q113 116 124 98C107 148 45 160 14 120C-17 79 7 20 57 16Q89 15 110 0Z\"/>\r\n  <path fill=\"url(#gold)\" d=\"M110 0C108 27 72 35 48 39Q65 40 76 37C67 54 36 44 24 72Q24 91 36 102C10 85 12 53 46 39Q20 43 3 65Q14 23 59 16Q90 14 110 0Z\"/>\r\n  <path fill=\"#ffce1d\" d=\"M110 46Q105 57 69 60Q50 63 48 79Q42 56 77 53Z\"/>\r\n</svg>","houdini":"<svg class=\"softwareIcon\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 130 130\">\r\n  <rect width=\"130\" height=\"130\" rx=\"8\" fill=\"#f37132\"/>\r\n  <path fill=\"white\" d=\"M0 37C33 10 92 25 105 68Q114 111 75 130H23Q7 121 0 108V73Q20 43 50 50C82 55 84 105 55 109C32 112 18 94 36 81C38 91 45 97 54 90C66 79 53 60 33 67C3 77 5 113 40 120C78 129 98 87 82 59C65 29 24 31 0 55Z\"/>\r\n</svg>","inventor":"<svg class=\"softwareIcon\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 2.7504 337.7664 308.0152\">\r\n  <g transform=\"scale(4)\">\r\n    <path fill=\"#705a01\" d=\"m 13.6308,0.7255 0.02,-0.0339 64.1293,14.1717 h 6.6615 V 77.6914 H 11.9881 c -2.513,0 -4.5502,-2.0372 -4.5502,-4.5502 v -6.1561 z\"/>\r\n    <path fill=\"#dbae03\" d=\"M 78.2288,63.6907 H 13.6308 V 0.7255 l 0.0199,-0.0379 h 60.0279 c 2.513,0 4.5502,2.0372 4.5502,4.5502 z\"/>\r\n    <path fill=\"#eacd5d\" d=\"M 0,8.913 V 71.9161 L 13.6507,63.6907 V 0.6876 Z\"/>\r\n  </g>\r\n  <path fill=\"#ffffff\" d=\"m 200.47358,81.768122 v 93.762868 h 18.79312 v 26.31251 h -73.92302 v -26.31251 h 18.58597 V 81.768122 H 145.34368 V 55.663679 h 73.92302 v 26.104443 z\"/>\r\n</svg>","photoshop":"<svg class=\"softwareIcon\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 96\">\r\n  <rect x=\"1.5\" y=\"1.5\" width=\"97\" height=\"93\" rx=\"17\" stroke=\"#31a8ff\" stroke-opacity=\".55\" stroke-width=\"3\" fill=\"#001e36\"/>\r\n  <path fill=\"#31a8ff\" fill-rule=\"evenodd\" d=\"M18 70V21Q26 20.5 33 20.5C48 20.5 54 27.5 54 37C54 50.5 43 55.2 28.5 54V70ZM28.5 29.5V45.2C39 46.3 43.5 43 43.5 37C43.5 31.7 39.5 28.3 28.5 29.5ZM81 35V44C76 41.2 66.5 39.1 66.5 43.6C66.5 48.5 83.3 48.4 83.3 59.3C83.3 70.7 68.8 73.5 57.3 68.3V59C62.2 62.4 73.3 64.7 73.3 60.3C73.3 55 56.8 55.4 56.8 44C56.8 34 68.4 30.1 81 35Z\"/>\r\n</svg>"};
  const appIcons={
    'SideFX Houdini':'houdini', 'Blender':'blender', 'EmberGen':'embergen',
    'Adobe After Effects':'after-effects', 'Autodesk Inventor':'inventor', 'Adobe Photoshop':'photoshop'
  };
  function softwareList(){
    return `<div class="chips software" role="list">${software.map(name=>{
      const image=softwareArt[appIcons[name]]||'';
      return `<span role="listitem">${image}${esc(name)}</span>`;
    }).join('')}</div>`;
  }
  function buildAfter(){
    const {person,education,about,techniques}=people[lang];
    const [role,...locationAndGoal]=person.resumeHeadline.split(' · ');
    after.innerHTML=`<div class="folio landing">
      <section id="about" aria-labelledby="aboutTitle">
        <div class="bio">
          <h2 id="aboutTitle" tabindex="-1">${t('Обо мне','About me')}</h2>
          <div class="portrait">
            <img class="headshot" src="${url('media/portrait.webp')}" loading="lazy" alt="${esc(person.name)}">
            <svg class="sketch volleyball" aria-hidden="true" viewBox="0 0 112 106">
              <path d="M56 18C74 5 103 20 106 45C110 70 86 90 61 85C36 80 25 57 34 36Q41 22 58 16"/>
              <path d="M66 51Q76 34 65 14M66 51Q50 44 31 56M66 51Q76 67 95 75M53 18Q61 30 55 48M34 65Q52 55 72 59M84 82Q56 74 47 60M91 33Q91 50 76 61M80 17Q87 43 70 55"/>
              <path d="M18 45Q8 50 4 55M22 61L5 76M35 78Q18 89 13 100"/>
            </svg>
            <svg class="sketch bike" aria-hidden="true" viewBox="0 0 195 121">
              <path d="M48 53C15 45 0 78 13 98S58 119 69 93S59 51 40 52M158 50C131 43 114 66 119 89C123 114 155 122 174 103C196 80 182 48 152 50"/>
              <path d="M40 82L73 33L94 84L40 82M73 33L132 28L94 84M151 80Q137 50 128 12L145 9Q157 11 151 19M74 35L65 14M49 13Q75 16 81 13M94 84L86 98L78 99M95 84L102 70L109 70"/>
              <path d="M91 76C78 81 89 98 99 90S99 74 91 76M34 39L15 39M41 28L24 26"/>
            </svg>
            <svg class="sketch sparkle" aria-hidden="true" viewBox="0 0 64 58">
              <path d="M19 48L4 44M31 33Q21 20 13 18M46 23L45 4"/>
            </svg>
          </div>
          <div class="bioText">${paragraphs([about.intro,...about.paragraphs])}</div>
        </div>
      </section>
      <section class="resume" id="resume" aria-labelledby="resumeTitle">
        <div class="resumeTop">
          <div><h2 id="resumeTitle" tabindex="-1">${t('Резюме','Résumé')}</h2>
            <p>${esc(person.name)} · ${esc(role)}<span>${esc(locationAndGoal.join(' · '))}</span></p>
          </div>
          <div class="actions">
            ${pdfLink()}
            ${telegram('Telegram','pill')}
            <a href="${contacts.emailHref}" class="pill" aria-label="${t('Написать на почту','Email me')}">${t('Почта','Email')} ${icon('out')}</a>
          </div>
        </div>
        <section class="career" id="experience">
          <h3>${t('Опыт работы','Work experience')}</h3>${jobs()}
        </section>
        ${cvChapter(t('Инструменты','Software'),softwareList())}
        ${cvChapter(t('Навыки','Skills'),`<ul class="skills">${techniques.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)}
        ${cvChapter(t('Образование','Education'),paragraphs([education.institution,...education.degrees.map(d=>d.degree+', '+d.graduationYear)]))}
        ${contactBar(true)}
      </section>
    </div>`;
  }

  function project(id){
    const p=entries.find(x=>x.id===id),data=cases[id],copy=data.text[lang],next=entries[(p.number+1)%entries.length];
    const {clips,photos}=data;
    const steps=copy.pipeline.map((step,i)=>`<li><span>${fmt(i)}</span><div><h3>${esc(step.title)}</h3>${paragraphs(step.description)}</div></li>`).join('');
    const isProcess=i=>id==='foton'?i>0:id==='rmk-vr'&&(i===1||i===2);
    const gallery=photos.map((item,i)=>`<button class="plate" style="--ratio:${item.w/item.h};--heightPct:${100*item.h/item.w}%" type="button" data-image="${i}">
      <img src="${url(item.src)}" width="${item.w}" height="${item.h}" decoding="async" loading="${local?'eager':'lazy'}" alt="${esc(item.label[lang])}"><span>${icon('out')}</span></button>`).join('');
    const films=clips.length?`<section class="films" id="films">
      <h2>${t('В движении','In motion')}</h2>
      <div class="screening">
        <div class="cinema"><video id="film" controls playsinline preload="none"></video></div>
        <div class="playlist">${clips.map((item,i)=>`<button type="button" data-film="${i}" aria-pressed="${i===0}">
        <img src="${url(item.poster)}" loading="lazy" alt=""><span><b>${isProcess(i)?t('Процесс','Process'):t('Итог','Final')}</b>${esc(item.label[lang])}</span>${icon('play')}</button>`).join('')}</div>
      </div>
    </section>`:'';
    const intro=`<section class="caseTop">
      <div class="caseCopy">${chips(p.tags[lang])}
        <h1 tabindex="-1">${esc(p.title[lang])}</h1>
        <p class="caseByline">${esc(contributions[id][lang])}${data.tools.length?'<small>'+esc(data.tools.join(' · '))+'</small>':''}</p>
        <button class="pill watchFull" data-jump="${clips.length?'films':'plates'}">${clips.length?t('Смотреть видео','Watch films'):t('Смотреть изображения','View images')} ${icon('forward')}</button>
      </div>
      <div class="coverArt" data-id="${id}" style="${styleFor(p)}">
        <div class="media"><div class="plane"><img src="${p.cover}" alt="${esc(p.title[lang])}">${p.film?`<video muted playsinline loop preload="none" aria-hidden="true"></video>`:''}</div></div>
        ${p.film?`<button type="button" class="cue" id="coverToggle"></button>`:''}
      </div>
    </section>`;
    return `<article class="folio single">
      <div class="pageTop">${back()}<span>${fmt(p.number)} / ${fmt(entries.length-1)}</span></div>
      ${intro}
      ${section(t('О проекте','About the project'),paragraphs([...new Set([copy.description,copy.context,copy.task])]))}
      ${films}
      ${section(t('Моя роль','My role'),paragraphs(copy.role))}
      ${section(t('Как решал задачу','Approach'),paragraphs(copy.approach))}
      ${section(t('Этапы работы','Process'),`<ol class="process">${steps}</ol>`)}
      <section id="plates"><div class="blockTop"><h2>${t('Детали проекта','Project gallery')}</h2><span>${String(photos.length).padStart(2,'0')}</span></div>
        <div class="plates">${gallery}</div></section>
      ${section(t('Результат','Result'),paragraphs(copy.result)+(copy.credit?`<small>${esc(copy.credit)}</small>`:''))}
      <div class="following">
        ${ref(next.id,`<div><span>${t('Следующий проект','Next project')}</span><h2>${esc(next.title[lang])} ${icon('forward')}</h2></div><img src="${next.cover}" loading="lazy" alt="">`,'nextProject')}
      </div>
      ${contactBar()}
    </article>`;
  }
  let monitor=null;
  function showImage(i){
    const items=cases[page].photos;
    galleryIndex=mod(i,items.length);
    const item=items[galleryIndex];
    $('largeImage').src=url(item.src);$('largeImage').alt=item.label[lang];
    $('largeCaption').textContent=fmt(galleryIndex)+' / '+fmt(items.length-1)+'   '+item.label[lang];
    if(!viewer.open)viewer.showModal();
  }
  $('viewerNext').onclick=()=>showImage(galleryIndex+1);
  $('viewerPrev').onclick=()=>showImage(galleryIndex-1);
  $('viewerClose').onclick=()=>viewer.close();
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();showImage(galleryIndex+(e.key==='ArrowRight'?1:-1))}
  });
  let touchX=0;
  viewer.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX},{passive:true});
  viewer.addEventListener('touchend',e=>{const d=touchX-e.changedTouches[0].clientX;if(Math.abs(d)>55)showImage(galleryIndex+Math.sign(d))},{passive:true});
  function chooseClip(i,play=false){
    const film=$('film'),clip=cases[page].clips[i];
    for(const b of reader.querySelectorAll('[data-film]'))b.setAttribute('aria-pressed',String(+b.dataset.film===i));
    if(film.dataset.index!==String(i)){
      film.pause();
      film.dataset.index=i;film.poster=url(clip.poster);
      film.src=url(clip.src);setLabel(film,clip.label[lang]);
    }
    if(play){
      film.play().catch(()=>{});
      if(film.getBoundingClientRect().top<mast.offsetHeight)film.scrollIntoView({block:'center',behavior:reduced.matches?'auto':'smooth'});
    }
  }
  function bindPlayer(time=0){
    monitor?.disconnect();
    const cover=reader.querySelector('.plane video');
    if(!cover)return;
    const toggle=$('coverToggle'),film=$('film');
    let run=requested&&!reduced.matches,inView=true;
    const label=()=>{
      setLabel(toggle,run?t('Пауза','Pause'):t('Воспроизвести','Play'));
      toggle.innerHTML=icon(run?'pause':'play');
    };
    function sync(){
      if(run&&inView&&!document.hidden&&film.paused){
        cover.play().catch(err=>{if(err.name!=='AbortError'){run=false;label()}});
      }else cover.pause();
      label();
    }
    cover.muted=true;
    cover.onplaying=()=>cover.classList.add('on');
    cover.src=url('media/'+page+'.mp4');
    if(time)cover.currentTime=time;
    toggle.onclick=()=>{run=!run;sync()};
    chooseClip(0);
    film.onplay=sync;film.onpause=sync;
    monitor=new IntersectionObserver(rows=>{
      for(const row of rows){
        if(row.target===film&&!row.isIntersecting)film.pause();
        if(row.target===cover){inView=row.isIntersecting;sync()}
      }
    });
    monitor.observe(cover);monitor.observe(film);sync();
  }
  function renderPage(time){
    monitor?.disconnect();
    for(const v of reader.querySelectorAll('video')){v.onpause=null;v.pause();v.removeAttribute('src');v.load()}
    reader.innerHTML=page?project(page):'';
    const title=page?entries.find(x=>x.id===page).title[lang]:t('CG Artist · Предметная анимация и FX','CG Artist · Product animation and FX');
    document.title=title+' — '+people[lang].person.name;
    for(const link of document.querySelectorAll('#homeNav a[data-section]')){
      link.href=sectionURL(link.dataset.section);
    }
    trackSection();
    if(page)bindPlayer(time);
  }

  // Each entry has a real HTML address on the server. An extracted file uses
  // a fragment so Back and Forward work without a local server.
  function snapshot(){
    return {page,top:scrollY,item:selected().id,filter:selectedFilter,
      place:page?'reader':scene.past?(scrollY>=sectionTop('resume')-2?'resume':'about'):scene.p>.5?'work':'home'};
  }
  function savePosition(){
    history.replaceState(snapshot(),'');
  }
  const isSection=place=>place==='about'||place==='resume';
  function linkedSection(){
    const hash=location.hash.replace(/^#\/?/,'');
    if(isSection(hash))return hash;
    if(/^\/resume(?:\.html|\/|\/index\.html)?$/.test(location.pathname))return 'resume';
    return '';
  }
  function sectionTop(place){
    const gap=place==='resume'?0:Math.min(innerWidth<761?22:32,innerHeight*.035);
    const offset=mast.offsetHeight+gap;
    $(place).style.setProperty('--landingOffset',offset+'px');
    return Math.round(scrollY+$(place).getBoundingClientRect().top-offset);
  }
  scene.sectionTop=sectionTop;
  function focusSection(place){
    $(place+'Title').focus({preventScroll:true});
  }
  function setPage(next,restore){
    const was=page;
    const time=!was&&next===playingID&&scene.p===1?movie.currentTime:0;
    page=next;
    scene.reading=!!page;
    root.classList.toggle('reading',!!page);
    journey.inert=!!page;
    after.hidden=!!page;
    reader.hidden=!page;
    if(page){
      scene.suspend();
      renderPage(time);
      scrollTo(0,restore?.top||0);
      reader.querySelector('h1').focus({preventScroll:true});
    }else{
      renderPage();
      const p=entries.find(x=>x.id===(restore?.item||was));
      if(p&&(!list.includes(p)||selected()!==p||restore?.filter!==undefined&&restore.filter!==selectedFilter)){
        changeFilter(restore?.filter??(list.includes(p)?selectedFilter:0),p);
      }
      const place=restore?.place||'work';
      if(place==='home')scene.restore('home');
      else if(isSection(place))scene.restore('work',restore?.top??sectionTop(place));
      else scene.restore('work');
      trackSection();
      if(isSection(place))focusSection(place);
      else if(place==='work')active?.querySelector('.media').focus({preventScroll:true});
      else $('name').focus({preventScroll:true});
    }
  }
  function navigate(next,restore=null,historyMove=false){
    if(next===page&&!historyMove){
      if(page)scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});
      return;
    }
    if(viewer.open)viewer.close();
    if(dialog.open)dialog.close();
    if(page!==next)sound.sweep(next?1:-1,.72);
    transition?.skipTransition();
    if(!historyMove)savePosition();
    const fromCard=!page&&next===selected().id&&scene.p===1&&!scene.past;
    const toCard=!!page&&!next&&(restore?.place||'work')==='work'&&(!restore?.item||restore.item===page)&&scrollY<innerHeight*.45;
    const following=!historyMove&&page&&next&&reader.querySelector('.nextProject')?.dataset.page===next;
    const before=fromCard?active?.querySelector('.media'):toCard?reader.querySelector('.coverArt .media'):following?reader.querySelector('.nextProject img'):null;
    const startBox=before?.getBoundingClientRect();
    const update=()=>{
      if(!historyMove)history.pushState({page:next},'',!next&&isSection(restore?.place)?sectionURL(restore.place):pageURL(next));
      setPage(next,restore);
      if(!historyMove)savePosition();
      return fromCard||following?reader.querySelector('.coverArt'):toCard?active?.querySelector('.media'):null;
    };
    if(reduced.matches){update();return}
    if((fromCard||toCard)&&document.startViewTransition){
      hint.classList.remove('visible');
      if(before)before.style.viewTransitionName='cover';
      let dest;
      const vt=document.startViewTransition(()=>{
        if(before)before.style.viewTransitionName='';
        dest=update();
        if(fromCard)dest=dest?.querySelector('.media');
        if(dest)dest.style.viewTransitionName='cover';
      });
      transition=vt;
      // A manual scroll should reveal the live document immediately.
      let y;
      const release=()=>{if(transition===vt&&Math.abs(scrollY-y)>4)vt.skipTransition()};
      vt.updateCallbackDone.then(()=>{
        y=scrollY;window.addEventListener('scroll',release,{passive:true});
      }).catch(()=>{});
      vt.ready.catch(()=>{});
      vt.finished.finally(()=>{
        window.removeEventListener('scroll',release);
        if(dest)dest.style.viewTransitionName='';
        if(transition===vt)transition=null;
      });
    }else{
      const dest=update();
      const opts={duration:680,easing:'cubic-bezier(.2,.76,.19,1)'};
      if(dest&&startBox){
        const b=dest.getBoundingClientRect();
        dest.animate([{transformOrigin:'0 0',transform:`translate(${startBox.left-b.left}px,${startBox.top-b.top}px) scale(${startBox.width/b.width},${startBox.height/b.height})`},{transformOrigin:'0 0',transform:'none'}],opts);
      }
      const panel=next?(dest?reader.querySelector('.caseCopy'):reader.firstElementChild):scene.past?after:stage;
      panel?.animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{...opts,duration:520});
      if(next&&dest)reader.querySelector('.pageTop')?.animate([{opacity:0},{opacity:1}],opts);
    }
  }
  function goTo(place){
    if(page){navigate('',{place});return}
    const anchor=linkedSection();
    if((isSection(place)||anchor)&&anchor!==place){
      savePosition();
      history.pushState({...snapshot(),place,top:undefined},'',isSection(place)?sectionURL(place):pageURL(''));
    }
    if(isSection(place)){
      scene.toSection(sectionTop(place));
      focusSection(place);
    }else if(place==='work'){
      if(!scene.past&&scene.p===1){$('browse').click();return}
      scene.toWork(true);
    }else{
      scene.toSection(0);$('name').focus({preventScroll:true});
    }
  }
  function trackSection(){
    const marker=mast.offsetHeight+Math.min(160,(innerHeight-mast.offsetHeight)*.32);
    const current=page?'work':$('resume').getBoundingClientRect().top<=marker?'resume':
      $('about').getBoundingClientRect().top<=marker?'about':scrollY>=scene.workTop()-1?'work':'';
    for(const [place,id] of [['work','workNav'],['about','aboutOpen'],['resume','resumeOpen']]){
      const el=$(id);
      if(place===current){
        const type=page?'page':'location';
        if(el.getAttribute('aria-current')!==type)el.setAttribute('aria-current',type);
      }else if(el.hasAttribute('aria-current'))el.removeAttribute('aria-current');
    }
  }
  // A card can still be clicked after a small scroll into the next section.
  // Its history entry always belongs to the centered carousel.
  scene.openPage=id=>{
    alignGallery();
    navigate(id);
  };
  scene.translatePage=()=>{
    if(!local){
      const path=new URL(location.href);
      path.searchParams.set('lang',lang?'en':'ru');
      history.replaceState(history.state,'',path.href);
    }
    const top=scrollY,clip=$('film'),time=reader.querySelector('.plane video')?.currentTime||0;
    const state=clip&&{index:+clip.dataset.index,time:clip.currentTime,playing:!clip.paused};
    const anchor=linkedSection();
    const pinned=!page&&anchor&&Math.abs(top-sectionTop(anchor))<4;
    buildAfter();scene.geometry();renderPage(time);
    if(state){chooseClip(state.index,state.playing);if(state.time)$('film').currentTime=state.time}
    scrollTo(0,pinned?sectionTop(anchor):top);trackSection();
  };
  document.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
    const link=e.target.closest('[data-page],[data-section],[data-jump],[data-image],[data-film]');
    if(!link)return;
    e.preventDefault();
    const d=link.dataset;
    if(d.page)navigate(d.page);
    else if(d.section)goTo(d.section);
    else if(d.image!==undefined)showImage(+d.image);
    else if(d.film!==undefined)chooseClip(+d.film,true);
    else if(d.jump){
      $(d.jump).scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
      if(d.jump==='films')chooseClip(0,true);
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&page&&!viewer.open&&!dialog.open)goTo('work');
  });
  window.addEventListener('scroll',trackSection,{passive:true});
  window.addEventListener('resize',trackSection);
  window.addEventListener('popstate',e=>{
    const locale=prefs.validLanguage(new URLSearchParams(location.search).get('lang'));
    if(locale)useLanguage(locale,true);
    const anchor=linkedSection();
    navigate(currentPage(),e.state||(anchor?{place:anchor}:null),true);
  });
  for(const button of document.querySelectorAll('.toWork'))button.onclick=()=>goTo('work');
  buildAfter();
  const initial=currentPage(),anchor=linkedSection();
  if(!initial&&anchor){
    // Accept saved links to the old résumé in both the offline and server versions.
    history.replaceState(null,'',sectionURL(anchor));
    setPage('',{place:anchor});
    const start=scrollY;
    document.fonts.ready.then(()=>{
      if(!page&&linkedSection()===anchor&&Math.abs(scrollY-start)<3)scrollTo(0,sectionTop(anchor));
    });
  }else if(initial||history.state?.place)setPage(initial,history.state);
  else renderPage();
  trackSection();
  savePosition();
})();
