// 기말 최종 프로토타입: 시작 → 퀴즈 → 결과 → 오답 복습 → 재도전
const questions = [
  {id:1,category:'계정 보안',title:'안전한 비밀번호 사용 방법으로 적절한 것은?',choices:['모든 사이트에 같은 비밀번호를 사용한다','길고 서로 다른 비밀번호를 사용한다','친구와 비밀번호를 공유한다'],answer:1,explanation:'사이트마다 길고 서로 다른 비밀번호를 사용하면 계정 유출 위험을 낮출 수 있습니다.'},
  {id:2,category:'네트워크',title:'공공 와이파이를 이용할 때 주의할 점은?',choices:['모르는 와이파이에도 자동 연결한다','접속망을 확인하고 민감한 정보 입력에 주의한다','보안 설정을 모두 끈다'],answer:1,explanation:'공공 와이파이를 이용할 때는 신뢰할 수 있는 네트워크인지 확인해야 합니다.'},
  {id:3,category:'웹 보안',title:'피싱 사이트가 의심되는 상황은?',choices:['사이트 주소가 공식 주소와 미묘하게 다르다','페이지에 이미지가 많다','브라우저 글씨가 선명하다'],answer:0,explanation:'공식 주소와 조금 다른 도메인은 피싱 사이트의 신호일 수 있습니다.'},
  {id:4,category:'계정 보안',title:'이중 인증(2단계 인증)의 목적은 무엇인가요?',choices:['비밀번호를 더 짧게 만들기 위해서','추가 확인 단계로 계정을 보호하기 위해서','로그인 기록을 모두 삭제하기 위해서'],answer:1,explanation:'이중 인증은 비밀번호가 유출되어도 추가 확인을 요구하여 계정을 보호합니다.'},
  {id:5,category:'웹 보안',title:'출처가 불분명한 첨부파일을 받았을 때 적절한 행동은?',choices:['바로 실행한다','주변 사람에게 무조건 전달한다','발신자와 파일의 안전성을 먼저 확인한다'],answer:2,explanation:'확인되지 않은 첨부파일은 악성코드 감염 위험이 있으므로 실행 전에 출처를 확인합니다.'}
];
const storageKey = 'securityQuizWrongAnswersV2'; // 중간고사 데이터도 이어서 사용
const $ = id => document.getElementById(id);
let wrongIds = readWrongIds();
let previousClear = null;
let quizIds = [];
let questionIndex = 0;
let answers = {};
let checked = {};
let currentScreen = 'home';

function readWrongIds(){
  try { const list=JSON.parse(localStorage.getItem(storageKey)||'[]'); return Array.isArray(list)?list.filter(id=>questions.some(q=>q.id===id)):[]; }
  catch { return []; }
}
function saveWrongIds(){
  try {localStorage.setItem(storageKey,JSON.stringify(wrongIds));return true;}
  catch {return false;}
}
function showScreen(name){
  currentScreen=name;
  document.querySelectorAll('.screen').forEach(s=>s.hidden=s.id!==name);
  if(name==='home') updateHome();
  if(name==='review') renderReviews();
  window.scrollTo(0,0);
}
function updateHome(){
  $('nav-count').textContent=wrongIds.length;
  $('home-saved').textContent=wrongIds.length ? `현재 오답 노트에 ${wrongIds.length}문제가 저장되어 있습니다.` : '저장된 오답이 없습니다. 퀴즈를 풀어 보세요.';
}
function startQuiz(mode='all'){
  quizIds=mode==='wrong'?[...wrongIds]:questions.map(q=>q.id);
  if(quizIds.length===0){showScreen('review');$('review-feedback').textContent='다시 풀 오답이 없습니다. 홈에서 전체 퀴즈를 시작해 보세요.';return;}
  answers={};checked={};questionIndex=0;
  $('quiz-mode').textContent=mode==='wrong'?'오답 다시 풀기':'기초 보안 퀴즈';
  showScreen('quiz');renderQuestion();
}
function activeQuestion(){return questions.find(q=>q.id===quizIds[questionIndex]);}
function renderQuestion(){
  const q=activeQuestion();
  const isChecked=!!checked[q.id];
  $('progress-label').textContent=`${questionIndex+1} / ${quizIds.length}번 문제`;
  const percent=Math.round((questionIndex+1)/quizIds.length*100);
  $('progress-fill').style.width=percent+'%';$('progress-track').setAttribute('aria-valuenow',String(percent));
  $('question-category').textContent=q.category;$('question-text').textContent=q.title;
  $('choice-list').replaceChildren();
  q.choices.forEach((choice,i)=>{
    const label=document.createElement('label');label.className='choice';
    const radio=document.createElement('input');radio.type='radio';radio.name='answer';radio.value=String(i);
    radio.checked=answers[q.id]===i;radio.disabled=isChecked;
    radio.addEventListener('change',()=>{answers[q.id]=i;setFeedback('');});
    label.append(radio,document.createTextNode(choice));$('choice-list').append(label);
  });
  if(isChecked){
    const correct=answers[q.id]===q.answer;
    setFeedback(`${correct?'정답입니다!':'오답입니다. 정답은 '+q.choices[q.answer]+'입니다.'} ${q.explanation}${correct?'':' 오답 노트에 저장했습니다.'}`,correct?'success':'error');
  }else setFeedback('');
  $('check-btn').hidden=isChecked;$('next-btn').hidden=!isChecked;
  $('next-btn').textContent=questionIndex===quizIds.length-1?'최종 결과 보기':'다음 문제';
  $('previous-btn').disabled=questionIndex===0;
}
function setFeedback(message,kind=''){$('answer-feedback').textContent=message;$('answer-feedback').className=`feedback ${kind}`;}
$('answer-form').addEventListener('submit',event=>{
  event.preventDefault();const q=activeQuestion();
  if(checked[q.id])return;
  if(!Number.isInteger(answers[q.id])){setFeedback('답을 선택하지 않았습니다. 보기 중 하나를 고른 뒤 정답 확인하기를 눌러 주세요.','error');return;}
  checked[q.id]=true;
  if(answers[q.id]!==q.answer && !wrongIds.includes(q.id)){
    wrongIds.push(q.id);
    const saved=saveWrongIds();
    if(!saved){renderQuestion();setFeedback('오답입니다. '+q.explanation+' 브라우저 저장이 차단되어 새로고침하면 오답이 사라질 수 있습니다.','error');return;}
  }
  updateHome();renderQuestion();
});
$('previous-btn').addEventListener('click',()=>{if(questionIndex>0){questionIndex--;renderQuestion();}});
$('next-btn').addEventListener('click',()=>{
  if(!checked[activeQuestion().id])return;
  if(questionIndex<quizIds.length-1){questionIndex++;renderQuestion();}else renderResult();
});
function renderResult(){
  const correctIds=quizIds.filter(id=>{const q=questions.find(item=>item.id===id);return answers[id]===q.answer;});
  $('result-score').textContent=`${correctIds.length} / ${quizIds.length}문제 정답`;
  const wrongThisRun=quizIds.length-correctIds.length;
  $('result-summary').textContent=wrongThisRun?`이번에 틀린 문제는 ${wrongThisRun}개입니다. 오답 노트에서 해설을 확인하고 다시 도전해 보세요.`:'모든 문제를 맞혔습니다! 다른 문제도 공부하고 싶다면 퀴즈를 다시 시작해 보세요.';
  $('result-list').replaceChildren();
  quizIds.forEach(id=>{
    const q=questions.find(item=>item.id===id);const right=answers[id]===q.answer;
    const li=document.createElement('li');const title=document.createElement('strong');title.textContent=q.title;
    const status=document.createElement('p');status.className=right?'result-good':'result-bad';status.textContent=right?'정답':'오답';
    const explain=document.createElement('p');explain.textContent=`정답: ${q.choices[q.answer]} · ${q.explanation}`;
    li.append(title,status,explain);$('result-list').append(li);
  });
  showScreen('result');
}
function renderReviews(){
  updateHome();const category=$('category-filter').value;
  const visible=wrongIds.map(id=>questions.find(q=>q.id===id)).filter(Boolean).filter(q=>category==='all'||q.category===category);
  $('review-list').replaceChildren();
  $('review-feedback').textContent=wrongIds.length?`저장된 오답 ${wrongIds.length}개 · 현재 보이는 문제 ${visible.length}개`:'저장된 오답이 없습니다. 홈에서 퀴즈를 시작해 보세요.';
  if(!visible.length){
    const li=document.createElement('li');li.textContent=wrongIds.length?'이 분야에는 저장된 오답이 없습니다. 다른 분야를 선택해 보세요.':'복습할 문제가 아직 없습니다.';$('review-list').append(li);
  }
  visible.forEach(q=>{
    const li=document.createElement('li');const categoryText=document.createElement('div');categoryText.className='review-category';categoryText.textContent=q.category;
    const name=document.createElement('strong');name.textContent=q.title;
    const answer=document.createElement('p');answer.textContent=`정답: ${q.choices[q.answer]}`;
    const explanation=document.createElement('p');explanation.textContent=q.explanation;
    const done=document.createElement('button');done.type='button';done.className='secondary';done.textContent='복습 완료';
    done.addEventListener('click',()=>{wrongIds=wrongIds.filter(id=>id!==q.id);previousClear=null;$('undo-btn').hidden=true;saveWrongIds();renderReviews();});
    li.append(categoryText,name,answer,explanation,done);$('review-list').append(li);
  });
  $('retry-wrong-btn').disabled=wrongIds.length===0;
  $('clear-btn').disabled=wrongIds.length===0;
}
$('category-filter').addEventListener('change',renderReviews);
$('clear-btn').addEventListener('click',()=>{
  if(!wrongIds.length){$('review-feedback').textContent='삭제할 오답이 없습니다.';return;}
  previousClear=[...wrongIds];wrongIds=[];saveWrongIds();renderReviews();$('undo-btn').hidden=false;
  $('review-feedback').textContent='오답을 모두 삭제했습니다. 잘못 삭제했다면 삭제 취소를 누르세요.';
});
$('undo-btn').addEventListener('click',()=>{
  if(!previousClear)return;
  wrongIds=[...new Set([...wrongIds,...previousClear])];previousClear=null;saveWrongIds();$('undo-btn').hidden=true;renderReviews();
  $('review-feedback').textContent='삭제 전 오답 목록을 복구했습니다.';
});
$('retry-wrong-btn').addEventListener('click',()=>startQuiz('wrong'));
$('start-btn').addEventListener('click',()=>startQuiz());
$('result-retry-btn').addEventListener('click',()=>startQuiz());
$('result-review-btn').addEventListener('click',()=>showScreen('review'));
$('review-home-btn').addEventListener('click',()=>showScreen('home'));
document.querySelectorAll('[data-go]').forEach(button=>button.addEventListener('click',()=>showScreen(button.dataset.go)));
$('logo-link').addEventListener('click',event=>{event.preventDefault();showScreen('home');});
$('leave-quiz').addEventListener('click',()=>{
  if(typeof $('exit-dialog').showModal==='function')$('exit-dialog').showModal();
  else if(window.confirm('진행 중인 퀴즈를 취소하고 홈으로 이동할까요?')){quizIds=[];answers={};checked={};showScreen('home');}
});
$('cancel-exit').addEventListener('click',()=>$('exit-dialog').close());
$('confirm-exit').addEventListener('click',()=>{$('exit-dialog').close();quizIds=[];answers={};checked={};questionIndex=0;showScreen('home');});
updateHome();showScreen('home');
