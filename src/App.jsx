import { useState, useEffect } from 'react';
import { MODELS } from './data';
import { fbAdd, fbGet } from './firebase';
import './index.css';

/* ─── colour tokens ─────────────────────────────────────── */
const C = {
  navy:'#0D0A1A', ocean:'#1A1130', purpleDeep:'#2D1F52',
  purple:'#7B3FA0', purpleMid:'#9B59C4', purpleLight:'#C084E8',
  gold:'#C9A84C', goldLight:'#E8C97A',
  cream:'#F5F0FC', gray:'#9A8BB5', white:'#FFFFFF',
  success:'#3D9B5A', error:'#C0392B',
};

/* ─── tiny animate hook ─────────────────────────────────── */
function useFadeIn(dep) {
  const [v, setV] = useState(false);
  useEffect(() => { setV(false); const t = setTimeout(() => setV(true), 40); return () => clearTimeout(t); }, [dep]);
  return v;
}

/* ═══════════════════════════════════════════════════════════
   APP ROOT
═══════════════════════════════════════════════════════════ */
export default function App() {
  const [screen,  setScreen]  = useState('home');
  const [model,   setModel]   = useState(null);
  const [mcqAns,  setMcqAns]  = useState({});
  const [rdAns,   setRdAns]   = useState([]);
  const [essay,   setEssay]   = useState('');
  const [mcqScore,setMcqScore]= useState(0);
  const [name,    setName]    = useState('');
  const [saveStatus, setSave] = useState('idle');
  const [teacherOk, setTeacherOk] = useState(false);
  const [tab, setTab]         = useState('mcq');

  const startModel = m => {
    setModel(m); setMcqAns({}); setRdAns(new Array(m.readingQs.length).fill(''));
    setEssay(''); setTab('mcq'); setName(''); setSave('idle'); setScreen('test');
  };

  const submit = () => {
    let s = 0;
    model.questions.forEach((q,i) => { if (mcqAns[i] === q.ans) s++; });
    setMcqScore(s); setScreen('results');
  };

  const saveResult = async grades => {
    setSave('saving');
    try {
      await fbAdd('exam_results', {
        studentName: name || 'Anonymous',
        modelId: model.id, modelTitle: model.title, topic: model.topic,
        mcqScore, readingScore: grades.r, writingScore: grades.w,
        totalScore: mcqScore + grades.r + grades.w,
        mcqAnswers: JSON.stringify(mcqAns),
        readingAnswers: rdAns,
        essayText: essay,
      });
      setSave('saved');
    } catch (e) { console.error(e); setSave('error'); }
  };

  const go = s => { setScreen(s); window.scrollTo(0,0); };

  return (
    <div style={{ minHeight:'100vh', background:`radial-gradient(ellipse at 30% 0%,rgba(123,63,160,.22) 0%,transparent 58%), radial-gradient(ellipse at 80% 90%,rgba(155,89,196,.1) 0%,transparent 50%), ${C.navy}` }}>
      {/* floating orbs */}
      <div style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:0,overflow:'hidden'}}>
        {[0,1,2,3,4,5].map(i=>(
          <div key={i} style={{
            position:'absolute',
            width:`${80+i*35}px`, height:`${80+i*35}px`, borderRadius:'50%',
            background:`rgba(${i%2?'123,63,160':'201,168,76'},.05)`,
            left:`${8+i*16}%`, top:`${4+i*14}%`,
            animation:`glow ${3+i}s ease-in-out infinite alternate`,
            animationDelay:`${i*.6}s`,
          }}/>
        ))}
      </div>

      <div style={{position:'relative',zIndex:1}}>
        {screen==='home'    && <HomeScreen    onStart={startModel} onTeacher={()=>go('teacher')} />}
        {screen==='test'    && <TestScreen    model={model} mcqAns={mcqAns} setMcqAns={setMcqAns} rdAns={rdAns} setRdAns={setRdAns} essay={essay} setEssay={setEssay} tab={tab} setTab={setTab} onSubmit={submit} onBack={()=>go('home')} />}
        {screen==='results' && <ResultsScreen score={mcqScore} model={model} name={name} setName={setName} onSave={saveResult} saveStatus={saveStatus} onHome={()=>go('home')} onRetry={()=>startModel(model)} />}
        {screen==='teacher' && <TeacherScreen onHome={()=>go('home')} unlocked={teacherOk} onUnlock={()=>setTeacherOk(true)} onRecords={()=>go('records')} />}
        {screen==='records' && <RecordsScreen onBack={()=>go('teacher')} />}
      </div>

      <footer style={{position:'fixed',bottom:0,left:0,right:0,textAlign:'center',padding:'7px',fontSize:'11px',color:'rgba(154,139,181,.5)',pointerEvents:'none',zIndex:10}}>
        جميع الحقوق محفوظة © <span style={{color:'rgba(192,132,232,.7)',fontWeight:700}}>أسماء طه</span> | 2026
      </footer>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   HOME SCREEN
═══════════════════════════════════════════════════════════ */
function HomeScreen({ onStart, onTeacher }) {
  const visible = useFadeIn('home');
  const [hov, setHov] = useState(null);

  return (
    <div>
      {/* ── Header ── */}
      <header style={{background:'linear-gradient(135deg,#1B0D35,#0D0A1A)',borderBottom:'1px solid rgba(201,168,76,.15)',padding:'16px 32px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100,backdropFilter:'blur(12px)'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <div style={{width:42,height:42,background:'linear-gradient(135deg,#C9A84C,#E8C97A)',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,boxShadow:'0 4px 15px rgba(201,168,76,.35)',animation:'pulse 3s ease infinite'}}>📚</div>
          <div>
            <div style={{fontSize:18,fontWeight:800,color:C.white,letterSpacing:1}}>IELTS PREP</div>
            <div style={{fontSize:11,color:C.gold,fontWeight:300}}>Comprehensive Training System</div>
          </div>
        </div>
        <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:8}}>
          <button onClick={onTeacher} style={{background:'linear-gradient(135deg,rgba(123,63,160,.3),rgba(123,63,160,.1))',border:'1.5px solid rgba(180,120,230,.6)',color:C.purpleLight,padding:'9px 20px',borderRadius:10,cursor:'pointer',fontFamily:'Inter,sans-serif',fontSize:14,fontWeight:600,boxShadow:'0 2px 14px rgba(123,63,160,.2)',transition:'all .25s'}}>
            👩‍🏫 Teacher's Section
          </button>
          <span style={{background:'linear-gradient(135deg,#7B3FA0,#9B59C4,#C9A84C)',color:C.white,padding:'5px 16px',borderRadius:20,fontSize:12,fontWeight:700,boxShadow:'0 2px 12px rgba(123,63,160,.4)'}}>Beginner Level</span>
        </div>
      </header>

      {/* ── Hero ── */}
      <div style={{textAlign:'center',padding:'56px 32px 40px',opacity:visible?1:0,transform:visible?'translateY(0)':'translateY(20px)',transition:'opacity .6s ease,transform .6s ease'}}>
        <h2 style={{fontSize:'clamp(28px,5vw,46px)',fontWeight:800,background:'linear-gradient(135deg,#fff,#E8C97A)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',marginBottom:12,lineHeight:1.2,fontFamily:"'Playfair Display',Georgia,serif"}}>
          IELTS Tests<br/>Beginner Level
        </h2>
        <p style={{color:C.gray,fontSize:15,fontWeight:300,maxWidth:480,margin:'0 auto 28px'}}>14 comprehensive practice tests with MCQs, reading passages, and essay writing</p>
        <div style={{display:'flex',justifyContent:'center',gap:20,flexWrap:'wrap',marginBottom:52}}>
          {[['14','Test Models'],['20','MCQ per model'],['3','Sections']].map(([n,l],i)=>(
            <div key={l} style={{padding:'14px 22px',background:'rgba(45,31,82,.4)',border:'1px solid rgba(201,168,76,.15)',borderRadius:10,textAlign:'center',transition:'all .25s',animationDelay:`${i*.1}s`}}>
              <div style={{fontSize:28,fontWeight:900,background:'linear-gradient(135deg,#C9A84C,#C084E8)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text'}}>{n}</div>
              <div style={{fontSize:11,color:C.gray,marginTop:2}}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Model Grid ── */}
      <div style={{padding:'0 32px 80px',maxWidth:1100,margin:'0 auto'}}>
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:28}}>
          <h3 style={{fontSize:18,fontWeight:700,color:C.white}}>Choose a Model</h3>
          <div style={{flex:1,height:1,background:'linear-gradient(90deg,rgba(201,168,76,.4),transparent)'}}/>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(175px,1fr))',gap:18}}>
          {MODELS.map((m,i)=>(
            <div key={m.id} onClick={()=>onStart(m)} onMouseEnter={()=>setHov(m.id)} onMouseLeave={()=>setHov(null)}
              style={{background:hov===m.id?'linear-gradient(145deg,rgba(80,40,130,.6),rgba(13,10,26,.9))':'linear-gradient(145deg,rgba(45,31,82,.45),rgba(13,10,26,.8))',border:`1px solid ${hov===m.id?'rgba(192,132,232,.5)':'rgba(201,168,76,.12)'}`,borderRadius:16,padding:'24px 18px',cursor:'pointer',textAlign:'center',transition:'all .3s ease',transform:hov===m.id?'translateY(-6px)':'translateY(0)',boxShadow:hov===m.id?'0 16px 40px rgba(100,40,160,.35)':'none',position:'relative',overflow:'hidden',animationDelay:`${i*.04}s`}}>
              {hov===m.id && <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:'linear-gradient(90deg,#7B3FA0,#C9A84C,#E8C97A)'}}/>}
              <div style={{fontSize:30,marginBottom:8}}>{m.emoji}</div>
              <div style={{fontSize:22,fontWeight:900,background:'linear-gradient(135deg,#9B59C4,#C9A84C)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',lineHeight:1,marginBottom:8}}>{i+1}</div>
              <div style={{fontSize:14,fontWeight:700,color:C.white,marginBottom:4}}>{m.title}</div>
              <div style={{fontSize:11,color:C.gray}}>{m.topic}</div>
              <div style={{display:'flex',gap:5,justifyContent:'center',marginTop:12,flexWrap:'wrap'}}>
                {['20 Q','Reading','Essay'].map(t=>(
                  <span key={t} style={{padding:'2px 8px',borderRadius:20,fontSize:9,fontWeight:600,background:'rgba(201,168,76,.1)',color:C.gold,border:'1px solid rgba(201,168,76,.2)'}}>{t}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEST SCREEN
═══════════════════════════════════════════════════════════ */
function TestScreen({ model, mcqAns, setMcqAns, rdAns, setRdAns, essay, setEssay, tab, setTab, onSubmit, onBack }) {
  const visible = useFadeIn(model?.id);
  const wordCount = essay.trim() ? essay.trim().split(/\s+/).length : 0;
  const answered  = Object.keys(mcqAns).length;

  const tabs = [
    {id:'mcq',    label:'📝 MCQ',           done:answered===20},
    {id:'reading',label:'📖 Reading',        done:rdAns.every(a=>a.trim())},
    {id:'writing',label:'✍️ Essay',           done:wordCount>=50},
  ];

  return (
    <div style={{opacity:visible?1:0,transition:'opacity .4s'}}>
      {/* header */}
      <div style={{background:'linear-gradient(135deg,#1B0D35,#0D0A1A)',borderBottom:'1px solid rgba(201,168,76,.15)',padding:'14px 32px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100}}>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <button onClick={onBack} style={{background:'rgba(201,168,76,.1)',border:'1px solid rgba(201,168,76,.3)',color:C.gold,padding:'7px 18px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'Inter,sans-serif',transition:'all .2s'}}>← Back</button>
          <div>
            <div style={{fontSize:16,fontWeight:700,color:C.white}}>{model.title} – {model.topic}</div>
            <div style={{fontSize:11,color:C.gold}}>Beginner Level · IELTS</div>
          </div>
        </div>
        <div style={{fontSize:13,color:C.gray}}>{answered} / 20 answered</div>
      </div>

      {/* tabs */}
      <div style={{display:'flex',background:'rgba(13,10,26,.5)',borderBottom:'1px solid rgba(201,168,76,.12)',padding:'0 32px',overflowX:'auto'}}>
        {tabs.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:'14px 24px',background:'none',border:'none',borderBottom:`3px solid ${tab===t.id?C.gold:'transparent'}`,color:tab===t.id?C.gold:C.gray,cursor:'pointer',fontFamily:'Inter,sans-serif',fontSize:13,fontWeight:600,whiteSpace:'nowrap',transition:'all .2s'}}>
            {t.done?`✅ ${t.label.split(' ').slice(1).join(' ')}`:t.label}
          </button>
        ))}
      </div>

      <div style={{maxWidth:860,margin:'0 auto',padding:'32px 24px 80px'}}>

        {/* MCQ */}
        {tab==='mcq' && (
          <div>
            <SectionHead icon="📝" title="Multiple Choice Questions" sub="Choose the correct answer for each question – 20 questions"/>
            {/* progress */}
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:24,background:'rgba(45,31,82,.3)',borderRadius:10,padding:'12px 18px'}}>
              <span style={{fontSize:12,color:C.gray,whiteSpace:'nowrap'}}>Progress:</span>
              <div style={{flex:1,height:6,background:'rgba(154,139,181,.15)',borderRadius:3,overflow:'hidden'}}>
                <div style={{height:'100%',width:`${(answered/20)*100}%`,background:'linear-gradient(90deg,#7B3FA0,#C084E8)',borderRadius:3,transition:'width .5s ease'}}/>
              </div>
              <span style={{fontSize:12,color:C.gray,whiteSpace:'nowrap'}}>{answered} / 20</span>
            </div>
            {model.questions.map((q,qi)=>(
              <div key={qi} style={{background:'linear-gradient(145deg,rgba(45,31,82,.3),rgba(13,10,26,.6))',border:`1px solid ${mcqAns[qi]!==undefined?'rgba(201,168,76,.25)':'rgba(201,168,76,.08)'}`,borderRadius:16,padding:'24px',marginBottom:16,transition:'border-color .3s'}}>
                <div style={{display:'flex',alignItems:'flex-start',gap:12,marginBottom:16}}>
                  <span style={{width:30,height:30,background:'linear-gradient(135deg,#C9A84C,#E8C97A)',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:900,color:C.navy,flexShrink:0}}>{qi+1}</span>
                  <p style={{fontSize:15,fontWeight:600,color:C.white,lineHeight:1.6,margin:0}}>{q.q}</p>
                </div>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                  {q.opts.map((opt,oi)=>{
                    const sel=mcqAns[qi]===oi;
                    return(
                      <div key={oi} onClick={()=>setMcqAns(p=>({...p,[qi]:oi}))} style={{display:'flex',alignItems:'center',gap:10,padding:'11px 14px',background:sel?'rgba(201,168,76,.12)':'rgba(13,10,26,.4)',border:`1.5px solid ${sel?'#C9A84C':'rgba(154,139,181,.18)'}`,borderRadius:10,cursor:'pointer',transition:'all .2s',color:sel?C.gold:C.cream,fontSize:13}}>
                        <span style={{width:26,height:26,borderRadius:'50%',background:sel?'#C9A84C':'rgba(154,139,181,.15)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,flexShrink:0,color:sel?C.navy:C.gray,transition:'all .2s'}}>
                          {String.fromCharCode(65+oi)}
                        </span>
                        {opt}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reading */}
        {tab==='reading' && (
          <div>
            <SectionHead icon="📖" title="Reading Comprehension" sub="Read the passage and answer the questions – manually graded"/>
            <div style={{background:'linear-gradient(145deg,rgba(45,31,82,.25),rgba(13,10,26,.5))',border:'1px solid rgba(201,168,76,.15)',borderRadius:16,padding:'28px',marginBottom:24,position:'relative',overflow:'hidden'}}>
              <div style={{position:'absolute',top:-20,right:20,fontSize:120,color:'rgba(201,168,76,.04)',pointerEvents:'none',lineHeight:1,fontFamily:'Georgia,serif'}}>"</div>
              <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'linear-gradient(135deg,#C9A84C,#E8C97A)',color:C.navy,padding:'5px 14px',borderRadius:20,fontSize:11,fontWeight:700,marginBottom:18}}>📄 Reading Passage</div>
              <p style={{fontSize:16,lineHeight:2.1,color:C.cream,fontFamily:'Georgia,serif',margin:0}}>{model.passage}</p>
            </div>
            {model.readingQs.map((q,i)=>(
              <div key={i} style={{background:'rgba(13,10,26,.6)',border:'1.5px solid rgba(154,139,181,.18)',borderRadius:14,padding:'18px 22px',marginBottom:16}}>
                <label style={{display:'block',fontSize:13,fontWeight:600,color:C.gray,marginBottom:10}}>Question {i+1}: {q}</label>
                <textarea value={rdAns[i]} onChange={e=>{const a=[...rdAns];a[i]=e.target.value;setRdAns(a);}} placeholder="Write your answer here..." style={{width:'100%',minHeight:70,background:'transparent',border:'none',outline:'none',color:C.cream,fontSize:15,resize:'vertical',lineHeight:1.7,fontFamily:'Inter,sans-serif'}}/>
              </div>
            ))}
          </div>
        )}

        {/* Writing */}
        {tab==='writing' && (
          <div>
            <SectionHead icon="✍️" title="Essay Writing" sub="Write a complete essay based on the given topic – manually graded"/>
            <div style={{background:'linear-gradient(145deg,rgba(201,168,76,.08),rgba(45,31,82,.2))',border:'1px solid rgba(201,168,76,.25)',borderRadius:16,padding:'24px',marginBottom:20}}>
              <div style={{fontSize:11,fontWeight:700,color:C.gold,letterSpacing:1,textTransform:'uppercase',marginBottom:10}}>📌 Essay Topic</div>
              <p style={{fontSize:15,fontWeight:600,color:C.white,lineHeight:1.8,margin:0}}>{model.essay}</p>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginBottom:20}}>
              {[['🎯','Clear introduction'],['📊','Body & examples'],['✅','Strong conclusion']].map(([ic,t])=>(
                <div key={t} style={{background:'rgba(45,31,82,.3)',border:'1px solid rgba(154,139,181,.15)',borderRadius:10,padding:'12px',textAlign:'center'}}>
                  <div style={{fontSize:20,marginBottom:4}}>{ic}</div>
                  <div style={{fontSize:11,color:C.gray}}>{t}</div>
                </div>
              ))}
            </div>
            <div style={{background:'rgba(13,10,26,.7)',border:`1.5px solid ${wordCount>=50?'rgba(61,155,90,.5)':'rgba(154,139,181,.25)'}`,borderRadius:16,padding:'22px',transition:'border-color .3s',marginBottom:24}}>
              <textarea value={essay} onChange={e=>setEssay(e.target.value)} placeholder="Write your essay here... (at least 50 words)" style={{width:'100%',minHeight:280,background:'transparent',border:'none',outline:'none',color:C.cream,fontSize:16,lineHeight:2.1,resize:'vertical',fontFamily:'Georgia,serif'}}/>
              <div style={{display:'flex',justifyContent:'space-between',marginTop:12,paddingTop:12,borderTop:'1px solid rgba(154,139,181,.1)'}}>
                <span style={{fontSize:13,color:C.gray}}>Word count: <strong style={{color:wordCount>=50?C.success:C.gold}}>{wordCount}</strong></span>
                <span style={{fontSize:13,color:C.gray}}>Minimum: <strong>50 words</strong></span>
              </div>
            </div>
            <div style={{padding:'28px',background:'linear-gradient(145deg,rgba(45,31,82,.3),rgba(13,10,26,.6))',border:'1px solid rgba(201,168,76,.2)',borderRadius:16,textAlign:'center'}}>
              <div style={{fontSize:18,fontWeight:800,color:C.white,marginBottom:6}}>Ready to submit?</div>
              <div style={{fontSize:13,color:C.gray,marginBottom:20}}>Make sure you have completed all sections before submitting</div>
              <button onClick={onSubmit} style={{background:'linear-gradient(135deg,#C9A84C,#E8C97A)',color:C.navy,border:'none',padding:'14px 40px',borderRadius:12,fontFamily:'Inter,sans-serif',fontSize:16,fontWeight:800,cursor:'pointer',boxShadow:'0 6px 24px rgba(201,168,76,.35)',transition:'all .25s'}}>Submit Test 🎓</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   RESULTS SCREEN
═══════════════════════════════════════════════════════════ */
function ResultsScreen({ score, model, name, setName, onSave, saveStatus, onHome, onRetry }) {
  const [r, setR] = useState('');
  const [w, setW] = useState('');

  const msg = score>=18?'Excellent! Outstanding performance 🌟':score>=15?'Very good! Keep practising':score>=12?'Good! Strong foundation':score>=8?'Acceptable. Review vocabulary':'Keep practising. You can do it!';
  const trophy = score>=18?'🏆':score>=12?'🥈':'📝';
  const total = score + (parseInt(r)||0) + (parseInt(w)||0);

  return (
    <div style={{minHeight:'100vh',display:'flex',flexDirection:'column',alignItems:'center',padding:'40px 20px 80px',overflowY:'auto'}}>
      <div style={{maxWidth:680,width:'100%',animation:'scaleIn .7s cubic-bezier(.34,1.56,.64,1) both'}}>

        {/* main card */}
        <div style={{background:'linear-gradient(145deg,rgba(60,35,100,.4),rgba(13,10,26,.9))',border:'1px solid rgba(201,168,76,.25)',borderRadius:24,padding:'44px 36px',textAlign:'center',position:'relative',overflow:'hidden',marginBottom:20}}>
          <div style={{position:'absolute',top:0,left:0,right:0,height:4,background:'linear-gradient(90deg,#7B3FA0,#C9A84C,#E8C97A,#9B59C4)'}}/>
          <div style={{fontSize:70,marginBottom:12,animation:'scaleIn .8s cubic-bezier(.34,1.56,.64,1) .3s both'}}>{trophy}</div>
          <div style={{fontSize:74,fontWeight:900,background:'linear-gradient(135deg,#C9A84C,#E8C97A)',WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',backgroundClip:'text',lineHeight:1}}>{score}</div>
          <div style={{fontSize:18,color:C.white,margin:'8px 0 4px',fontWeight:700}}>/ 20 in Multiple Choice</div>
          <div style={{fontSize:14,color:C.gray,marginBottom:28}}>{msg}</div>

          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:24}}>
            {[['📝','MCQ',`${score} / 20`],['📖','Reading','Manual'],['✍️','Essay','Manual']].map(([ic,lbl,val])=>(
              <div key={lbl} style={{background:'rgba(13,10,26,.5)',border:'1px solid rgba(154,139,181,.15)',borderRadius:12,padding:'14px'}}>
                <div style={{fontSize:22,marginBottom:4}}>{ic}</div>
                <div style={{fontSize:16,fontWeight:900,color:C.gold}}>{val}</div>
                <div style={{fontSize:11,color:C.gray}}>{lbl}</div>
              </div>
            ))}
          </div>

          <div style={{background:'rgba(201,168,76,.08)',border:'1px solid rgba(201,168,76,.2)',borderRadius:10,padding:'14px 18px',marginBottom:24,fontSize:13,color:C.goldLight,lineHeight:1.7,textAlign:'left'}}>
            ℹ️ <strong>Reading and Writing</strong> sections are graded manually by the teacher.
          </div>

          <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap'}}>
            <button onClick={onHome}  style={{background:'linear-gradient(135deg,#C9A84C,#E8C97A)',color:C.navy,border:'none',padding:'13px 28px',borderRadius:10,fontFamily:'Inter,sans-serif',fontSize:14,fontWeight:800,cursor:'pointer'}}>🏠 Back to Home</button>
            <button onClick={onRetry} style={{background:'transparent',color:C.cream,border:'1.5px solid rgba(154,139,181,.3)',padding:'13px 28px',borderRadius:10,fontFamily:'Inter,sans-serif',fontSize:14,fontWeight:600,cursor:'pointer'}}>🔄 Retry</button>
          </div>
        </div>

        {/* save to firebase */}
        <div style={{background:'linear-gradient(145deg,rgba(45,31,82,.35),rgba(13,10,26,.85))',border:'1px solid rgba(201,168,76,.2)',borderRadius:20,padding:'28px 28px',position:'relative',overflow:'hidden'}}>
          <div style={{position:'absolute',top:0,left:0,right:0,height:3,background:'linear-gradient(90deg,#7B3FA0,#C9A84C)'}}/>
          <div style={{fontSize:15,fontWeight:700,color:C.white,marginBottom:16}}>💾 Save Result to Firebase</div>

          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Student name (optional)" style={{width:'100%',background:'rgba(13,10,26,.6)',border:'1.5px solid rgba(154,139,181,.2)',borderRadius:8,color:C.cream,padding:'10px 14px',fontSize:14,fontFamily:'Inter,sans-serif',outline:'none',marginBottom:14,boxSizing:'border-box'}}/>

          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginBottom:14}}>
            {[['Reading Grade (/ 20)',r,setR],['Writing Grade (/ 20)',w,setW]].map(([lbl,val,set])=>(
              <div key={lbl}>
                <div style={{fontSize:11,color:C.gray,marginBottom:4}}>{lbl}</div>
                <input type="number" min="0" max="20" value={val} onChange={e=>set(e.target.value)} placeholder="—" style={{width:'100%',background:'rgba(13,10,26,.7)',border:'1.5px solid rgba(201,168,76,.4)',borderRadius:8,color:C.gold,padding:'10px',fontSize:20,fontWeight:900,textAlign:'center',fontFamily:'Inter,sans-serif',outline:'none',boxSizing:'border-box'}}/>
              </div>
            ))}
          </div>

          {(r||w) && (
            <div style={{textAlign:'center',fontSize:18,fontWeight:800,color:C.gold,marginBottom:14}}>
              Total: {total} / 60
            </div>
          )}

          <button
            onClick={()=>onSave({r:parseInt(r)||0,w:parseInt(w)||0})}
            disabled={saveStatus==='saving'||saveStatus==='saved'}
            style={{width:'100%',background:saveStatus==='saved'?'rgba(61,155,90,.25)':'linear-gradient(135deg,#C9A84C,#E8C97A)',color:saveStatus==='saved'?'#3D9B5A':C.navy,border:saveStatus==='saved'?'1px solid rgba(61,155,90,.4)':'none',padding:'13px',borderRadius:10,fontFamily:'Inter,sans-serif',fontSize:15,fontWeight:800,cursor:saveStatus==='saved'?'default':'pointer',transition:'all .3s',boxSizing:'border-box'}}>
            {saveStatus==='idle'  && '💾 Save to Records'}
            {saveStatus==='saving'&& '⏳ Saving…'}
            {saveStatus==='saved' && '✅ Saved Successfully!'}
            {saveStatus==='error' && '❌ Error – Try Again'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   TEACHER SCREEN
═══════════════════════════════════════════════════════════ */
function TeacherScreen({ onHome, unlocked, onUnlock, onRecords }) {
  const [pw, setPw]       = useState('');
  const [err, setErr]     = useState(false);
  const [local, setLocal] = useState(unlocked);
  const [sel, setSel]     = useState(null);
  const [grR, setGrR]     = useState('');
  const [grW, setGrW]     = useState('');
  const [notes, setNotes] = useState([]);
  const [essayN,setEssayN]= useState('');
  const [saved, setSaved] = useState(false);

  const tryUnlock = () => {
    if (pw === 'Dr.asmaa555') { setLocal(true); onUnlock(); setErr(false); }
    else { setErr(true); setPw(''); }
  };

  const openModel = m => {
    setSel(m); setGrR(''); setGrW('');
    setNotes(new Array(m.readingQs.length).fill(''));
    setEssayN(''); setSaved(false);
  };

  const totalGrade = (parseInt(grR)||0) + (parseInt(grW)||0);

  if (!local) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:20}}>
      <div style={{maxWidth:400,width:'100%',background:'linear-gradient(145deg,#1B0D35,#0D0A1A)',border:'1.5px solid rgba(201,168,76,.4)',borderRadius:20,padding:'44px 36px',textAlign:'center',animation:'scaleIn .5s cubic-bezier(.34,1.56,.64,1) both',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',top:0,left:0,right:0,height:4,background:'linear-gradient(90deg,#7B3FA0,#C9A84C,#E8C97A)'}}/>
        <div style={{fontSize:52,marginBottom:14}}>👩‍🏫</div>
        <h3 style={{fontSize:22,fontWeight:900,color:C.white,marginBottom:6}}>Teacher's Section</h3>
        <p style={{fontSize:14,color:C.gray,marginBottom:24}}>Enter your password to access</p>
        <input type="password" value={pw} onChange={e=>setPw(e.target.value)} onKeyDown={e=>e.key==='Enter'&&tryUnlock()} placeholder="Password" style={{width:'100%',background:'rgba(13,10,26,.8)',border:`1.5px solid ${err?'rgba(192,57,43,.6)':'rgba(154,139,181,.3)'}`,borderRadius:10,color:C.cream,padding:'12px 16px',fontSize:16,textAlign:'center',letterSpacing:3,outline:'none',fontFamily:'Inter,sans-serif',marginBottom:10,transition:'border-color .2s',boxSizing:'border-box'}}/>
        {err && <div style={{color:C.error,fontSize:13,fontWeight:700,marginBottom:12}}>Incorrect password. Please try again.</div>}
        <div style={{display:'flex',gap:10,justifyContent:'center'}}>
          <button onClick={tryUnlock} style={{background:'linear-gradient(135deg,#C9A84C,#E8C97A)',color:C.navy,border:'none',padding:'11px 28px',borderRadius:10,fontFamily:'Inter,sans-serif',fontSize:15,fontWeight:900,cursor:'pointer'}}>Enter</button>
          <button onClick={onHome}    style={{background:'transparent',color:C.gray,border:'1.5px solid rgba(154,139,181,.3)',padding:'11px 28px',borderRadius:10,fontFamily:'Inter,sans-serif',fontSize:15,fontWeight:600,cursor:'pointer'}}>Cancel</button>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* header */}
      <div style={{background:'linear-gradient(135deg,#1B0D35,#0D0A1A)',borderBottom:'1px solid rgba(201,168,76,.2)',padding:'14px 32px',display:'flex',alignItems:'center',justifyContent:'space-between',position:'sticky',top:0,zIndex:100}}>
        <div style={{display:'flex',alignItems:'center',gap:14}}>
          <button onClick={sel?()=>setSel(null):onHome} style={{background:'rgba(201,168,76,.1)',border:'1px solid rgba(201,168,76,.3)',color:C.gold,padding:'7px 18px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'Inter,sans-serif'}}>
            ← {sel?'Models':'Home'}
          </button>
          <div>
            <div style={{fontSize:15,fontWeight:700,color:C.white}}>{sel?`${sel.title} – Grading`:"Teacher's Section"}</div>
            <div style={{fontSize:11,color:C.gold}}>Dr. Asmaa – IELTS Beginner Level</div>
          </div>
        </div>
        <button onClick={onRecords} style={{background:'linear-gradient(135deg,rgba(123,63,160,.3),rgba(123,63,160,.1))',border:'1.5px solid rgba(180,120,230,.5)',color:C.purpleLight,padding:'8px 16px',borderRadius:10,cursor:'pointer',fontFamily:'Inter,sans-serif',fontSize:13,fontWeight:600}}>
          📊 Records
        </button>
      </div>

      <div style={{maxWidth:800,margin:'0 auto',padding:'32px 24px 80px'}}>
        {!sel ? (
          <>
            <SectionHead icon="📋" title="Choose a Model to Grade" sub="Select the model the student submitted"/>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(155px,1fr))',gap:14}}>
              {MODELS.map((m,i)=>(
                <div key={m.id} onClick={()=>openModel(m)} style={{background:'linear-gradient(145deg,rgba(45,31,82,.5),rgba(13,10,26,.8))',border:'1px solid rgba(201,168,76,.15)',borderRadius:12,padding:'16px 14px',cursor:'pointer',textAlign:'center',transition:'all .25s'}}>
                  <div style={{fontSize:22,marginBottom:4}}>{m.emoji}</div>
                  <div style={{fontSize:18,fontWeight:900,color:'rgba(201,168,76,.6)',marginBottom:4}}>{i+1}</div>
                  <div style={{fontSize:12,fontWeight:700,color:C.white}}>{m.title}</div>
                  <div style={{fontSize:10,color:C.gray}}>{m.topic}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div>
            {/* Reading */}
            <GradeSection title="📖 Reading Comprehension Answers">
              {sel.readingQs.map((q,i)=>(
                <div key={i} style={{background:'rgba(13,10,26,.6)',border:'1px solid rgba(154,139,181,.18)',borderRadius:12,padding:'16px 20px',marginBottom:12}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.gold,marginBottom:4}}>Question {i+1}</div>
                  <div style={{fontSize:13,color:C.gray,marginBottom:10,lineHeight:1.6}}>{q}</div>
                  <textarea value={notes[i]} onChange={e=>{const a=[...notes];a[i]=e.target.value;setNotes(a);}} placeholder="Write notes or paste student answer here..." rows={2}
                    style={{width:'100%',background:'rgba(201,168,76,.04)',border:'1px dashed rgba(201,168,76,.25)',borderRadius:6,color:C.cream,fontSize:14,padding:'8px 12px',resize:'vertical',outline:'none',fontFamily:'Inter,sans-serif',boxSizing:'border-box'}}/>
                </div>
              ))}
              <GradeInput label="Reading Grade" value={grR} onChange={setGrR}/>
            </GradeSection>

            {/* Essay */}
            <GradeSection title="✍️ Student Essay">
              <div style={{background:'rgba(13,10,26,.6)',border:'1px solid rgba(154,139,181,.18)',borderRadius:12,padding:'18px 22px',marginBottom:12}}>
                <div style={{fontSize:11,fontWeight:700,color:C.gold,marginBottom:6}}>📌 Essay Topic</div>
                <div style={{fontSize:13,color:C.gray,lineHeight:1.7,marginBottom:14,paddingBottom:14,borderBottom:'1px solid rgba(154,139,181,.1)'}}>{sel.essay}</div>
                <div style={{fontSize:12,fontWeight:700,color:C.cream,marginBottom:8}}>✏️ Student Essay</div>
                <textarea value={essayN} onChange={e=>setEssayN(e.target.value)} placeholder="Paste or type student essay here for review..."
                  style={{width:'100%',minHeight:160,background:'rgba(201,168,76,.04)',border:'1px dashed rgba(201,168,76,.2)',borderRadius:6,color:C.cream,fontSize:15,lineHeight:1.9,padding:'12px 16px',resize:'vertical',outline:'none',fontFamily:'Georgia,serif',boxSizing:'border-box'}}/>
                {essayN && <div style={{marginTop:8,display:'inline-flex',gap:6,background:'rgba(201,168,76,.1)',border:'1px solid rgba(201,168,76,.25)',color:C.gold,fontSize:12,fontWeight:700,padding:'4px 12px',borderRadius:20}}>
                  📊 {essayN.trim().split(/\s+/).length} words
                </div>}
              </div>
              <GradeInput label="Writing Grade" value={grW} onChange={setGrW}/>
            </GradeSection>

            {/* Total */}
            {(grR||grW) && (
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'18px 22px',background:'linear-gradient(135deg,rgba(201,168,76,.12),rgba(201,168,76,.04))',border:'1.5px solid rgba(201,168,76,.35)',borderRadius:12,marginBottom:16}}>
                <span style={{fontSize:16,fontWeight:900,color:C.white}}>📊 Reading + Writing</span>
                <span style={{fontSize:26,fontWeight:900,color:C.gold}}>{totalGrade} / 40</span>
              </div>
            )}

            <button onClick={()=>setSaved(true)} style={{width:'100%',background:'linear-gradient(135deg,#C9A84C,#E8C97A)',color:C.navy,border:'none',padding:'14px',borderRadius:10,fontFamily:'Inter,sans-serif',fontSize:16,fontWeight:900,cursor:'pointer',boxShadow:'0 4px 16px rgba(201,168,76,.3)',boxSizing:'border-box'}}>
              💾 Save Grades
            </button>
            {saved && <div style={{marginTop:12,textAlign:'center',fontSize:14,color:C.success,fontWeight:700}}>✅ Grades saved successfully!</div>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   RECORDS SCREEN
═══════════════════════════════════════════════════════════ */
function RecordsScreen({ onBack }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fbGet('exam_results').then(data => { setRecords(data); setLoading(false); }).catch(e => { console.error(e); setLoading(false); });
  }, []);

  const fmt = ts => {
    if (!ts || !ts.toLocaleDateString) return '—';
    return ts.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  };

  return (
    <div>
      <div style={{background:'linear-gradient(135deg,#1B0D35,#0D0A1A)',borderBottom:'1px solid rgba(201,168,76,.2)',padding:'14px 32px',display:'flex',alignItems:'center',gap:14,position:'sticky',top:0,zIndex:100}}>
        <button onClick={onBack} style={{background:'rgba(201,168,76,.1)',border:'1px solid rgba(201,168,76,.3)',color:C.gold,padding:'7px 18px',borderRadius:8,cursor:'pointer',fontSize:13,fontWeight:600,fontFamily:'Inter,sans-serif'}}>← Back</button>
        <div>
          <div style={{fontSize:16,fontWeight:700,color:C.white}}>Student Records</div>
          <div style={{fontSize:11,color:C.gold}}>All saved exam results – Firebase</div>
        </div>
      </div>

      <div style={{maxWidth:900,margin:'0 auto',padding:'32px 24px 80px'}}>
        {loading ? (
          <div style={{textAlign:'center',padding:60,color:C.gray}}>
            <div style={{fontSize:40,animation:'spin 1s linear infinite',display:'inline-block',marginBottom:12}}>⏳</div>
            <div>Loading records…</div>
          </div>
        ) : records.length===0 ? (
          <div style={{textAlign:'center',padding:60,color:C.gray}}>
            <div style={{fontSize:48,marginBottom:16}}>📭</div>
            <div style={{fontSize:16,marginBottom:6}}>No records saved yet.</div>
            <div style={{fontSize:13}}>Records appear here after students submit and save their results.</div>
          </div>
        ) : (
          <>
            <div style={{fontSize:14,color:C.gray,marginBottom:20}}>{records.length} result{records.length!==1?'s':''} saved</div>
            {records.map((r,i)=>(
              <div key={r.id||i} style={{background:'linear-gradient(145deg,rgba(45,31,82,.35),rgba(13,10,26,.8))',border:'1px solid rgba(201,168,76,.15)',borderRadius:16,padding:'22px 24px',marginBottom:14}}>
                <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',flexWrap:'wrap',gap:12,marginBottom:12}}>
                  <div>
                    <div style={{fontSize:16,fontWeight:700,color:C.white,marginBottom:2}}>{r.studentName||'Anonymous'}</div>
                    <div style={{fontSize:13,color:C.gold}}>{r.modelTitle} – {r.topic}</div>
                    <div style={{fontSize:12,color:C.gray,marginTop:2}}>{fmt(r.timestamp)}</div>
                  </div>
                  <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                    {[['MCQ',(r.mcqScore??'—')+'/20'],['Reading',(r.readingScore??'—')+'/20'],['Writing',(r.writingScore??'—')+'/20'],['Total',(r.totalScore??'—')+'/60']].map(([l,v])=>(
                      <div key={l} style={{textAlign:'center',background:'rgba(13,10,26,.5)',border:'1px solid rgba(154,139,181,.15)',borderRadius:10,padding:'8px 14px',minWidth:62}}>
                        <div style={{fontSize:15,fontWeight:900,color:l==='Total'?C.gold:C.purpleLight}}>{v}</div>
                        <div style={{fontSize:10,color:C.gray}}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {r.essayText && (
                  <div style={{padding:'10px 14px',background:'rgba(13,10,26,.4)',borderRadius:8,borderLeft:'3px solid rgba(201,168,76,.3)',marginBottom:8}}>
                    <div style={{fontSize:11,color:C.gold,fontWeight:700,marginBottom:4}}>✍️ Essay excerpt</div>
                    <div style={{fontSize:12,color:C.gray,lineHeight:1.7,maxHeight:60,overflow:'hidden'}}>
                      {typeof r.essayText==='string'?r.essayText.substring(0,200):''}…
                    </div>
                  </div>
                )}
                {Array.isArray(r.readingAnswers) && r.readingAnswers.some(a=>a) && (
                  <div>
                    {r.readingAnswers.map((a,j)=>a?(
                      <div key={j} style={{fontSize:12,color:C.gray,padding:'3px 0',borderBottom:'1px solid rgba(154,139,181,.07)'}}>
                        <span style={{color:C.purpleLight,fontWeight:600}}>Q{j+1}:</span> {a}
                      </div>
                    ):null)}
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

/* ─── shared tiny components ────────────────────────────── */
function SectionHead({ icon, title, sub }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:28}}>
      <div style={{width:48,height:48,background:'linear-gradient(135deg,#C9A84C,#E8C97A)',borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{icon}</div>
      <div>
        <div style={{fontSize:20,fontWeight:800,color:C.white}}>{title}</div>
        {sub && <div style={{fontSize:13,color:C.gray,marginTop:2}}>{sub}</div>}
      </div>
    </div>
  );
}

function GradeSection({ title, children }) {
  return (
    <div style={{marginBottom:28}}>
      <div style={{display:'flex',alignItems:'center',gap:10,fontSize:15,fontWeight:700,color:C.white,marginBottom:16,padding:'10px 16px',background:'rgba(201,168,76,.06)',borderRight:'3px solid rgba(192,132,232,.7)',borderRadius:'0 8px 8px 0'}}>
        {title}
      </div>
      {children}
    </div>
  );
}

function GradeInput({ label, value, onChange }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:14,marginTop:14,background:'rgba(201,168,76,.06)',border:'1px solid rgba(201,168,76,.2)',borderRadius:10,padding:'14px 18px'}}>
      <label style={{fontSize:14,fontWeight:700,color:C.white,whiteSpace:'nowrap'}}>{label}:</label>
      <input type="number" min="0" max="20" value={value} onChange={e=>onChange(e.target.value)} placeholder="0"
        style={{width:80,background:'rgba(13,10,26,.7)',border:'1.5px solid rgba(201,168,76,.4)',borderRadius:8,color:C.gold,fontSize:22,fontWeight:900,textAlign:'center',padding:'8px',outline:'none',fontFamily:'Inter,sans-serif'}}/>
      <span style={{fontSize:14,color:C.gray}}>/ 20</span>
    </div>
  );
}
