const projects = [
  {id:'foton',category:['animation','fx'],title:['FOTON — анимация сборки','FOTON — assembly animation'],tags:[['Houdini','Процедурная анимация'],['Houdini','Procedural animation']],film:true,previewFrom:4.8},
  {id:'rmk-vr',category:['fx'],title:['РМК — взрыв в карьере','RMK — quarry blast'],tags:[['FX','Симуляция пыли','VR'],['FX','Dust simulation','VR']],film:true},
  {id:'watches',category:['animation','render'],title:['Авторские часы','Custom watches'],tags:[['Предметная анимация','Свет и материалы'],['Product animation','Lighting & materials']],film:true},
  {id:'music-motion',category:['animation'],title:['Музыка в движении','Music in motion'],tags:[['3D-анимация','Сценическая графика'],['3D animation','Stage visuals']],film:true},
  {id:'epoks',category:['render'],title:['Эпокс — взгляд изнутри','Epoks — inside the structure'],tags:[['Техническая визуализация','Разрезы'],['Technical rendering','Cutaways']],film:false},
  {id:'neter',category:['render'],title:['НЭТЕР — предметная серия','NETER — product series'],tags:[['Предметный рендер','Blender'],['Product rendering','Blender']],film:false}
];

const contributions = {
  foton:['В Houdini восстановил движение сопла по G-code и анимировал сборку машины. В Blender поставил свет и камеру.', 'I reconstructed the nozzle path from G-code and animated the assembly in Houdini. I set up lighting and cameras in Blender.'],
  'rmk-vr':['Симулировал пыль в EmberGen, анимировал разлёт породы в Blender и подготовил слои для композитинга.', 'I simulated dust in EmberGen, animated flying debris in Blender and delivered separate passes for compositing.'],
  watches:['Смоделировал корпус, циферблат и браслет. В Blender настроил материалы и анимировал часы.', 'I modelled the case, dial and bracelet, then created the materials and animated the watches in Blender.'],
  'music-motion':['Собрал цветочные композиции в 3D и анимировал их для концертных экранов.', 'I built 3D floral compositions and animated them for live shows.'],
  epoks:['По чертежам собрал 3D-модели и показал в разрезе, как устроены узлы конструкции.', 'I built models from technical drawings and created cutaway views of the assemblies.'],
  neter:['Подготовил геометрию, настроил материалы и свет в Blender для серии предметных рендеров.', 'I prepared the geometry, materials and lighting in Blender for a series of product renders.']
};
