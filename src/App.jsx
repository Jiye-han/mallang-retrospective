import { useState, useRef, useCallback } from "react";
import html2canvas from "html2canvas";

const COLORS = {
  pink: "#F2C4CE", pinkDeep: "#D98EA0", pinkLight: "#FDF0F3",
  green: "#C8E6C0", greenDeep: "#7BAE7F", greenLight: "#F0FAF0",
  sky: "#B3E0F2", skyDeep: "#5BAED4", skyLight: "#EEF8FD",
  yellow: "#F5D66B", yellowDeep: "#E8B84B", yellowLight: "#FFFBEE",
  cream: "#FFFDF7", textDark: "#3A2A2A", textMid: "#7A5A5A", textLight: "#B09090",
};

const MENU_ITEMS = [
  { id:"sandwich", emoji:"🥪", name:"샌드위치", desc:"핵심 성과", explain:"가장 공들여 만든 것. 든든하게 채워준 결과물이나 프로젝트예요.", example:"예) 완성한 보고서, 새로 시작한 루틴, 해낸 발표", question:"이달에 내가 가장 공들인 일이나 결과물은 무엇인가요?", placeholder:"작은 것도 괜찮아요. 나만 아는 것도요.", color:COLORS.yellowLight, accent:COLORS.yellowDeep },
  { id:"gimbap", emoji:"🍙", name:"김밥", desc:"숨은 노력", explain:"하나하나 정성껏 싸는 것. 겉으론 안 보이지만 꾸준히 한 것들이에요.", example:"예) 매일 쓴 일기, 조용히 지킨 약속, 혼자 버틴 날들", question:"겉으론 티 안 났지만, 나 혼자 알고 있는 노력이 있었나요?", placeholder:"아무도 못 봤지만 분명히 있었던 것들.", color:COLORS.greenLight, accent:COLORS.greenDeep },
  { id:"fruit", emoji:"🍇", name:"과일", desc:"뜻밖의 즐거움", explain:"계획에 없었는데 달콤했던 순간들. 예상 밖 선물 같은 경험이에요.", example:"예) 우연히 한 대화, 생각지 못한 칭찬, 즉흥적인 나들이", question:"계획에 없었는데 기분 좋았던 일, 만남, 발견이 있었나요?", placeholder:"예상 밖이었던 달콤한 순간들.", color:COLORS.pinkLight, accent:COLORS.pinkDeep },
  { id:"drink", emoji:"🧃", name:"음료", desc:"버티게 한 것", explain:"지칠 때 한 모금. 나를 다시 일으켜준 사람, 말, 습관이에요.", example:"예) 힘이 됐던 한마디, 유튜브 영상, 산책, 좋아하는 카페", question:"그달에 나를 다시 일으켜준 것이 있었나요?", placeholder:"사람이든, 말 한마디든, 습관이든.", color:COLORS.skyLight, accent:COLORS.skyDeep },
];

const MONTHS = [
  { id:"jan", label:"1월", narrative:"자, 돗자리를 펼쳐요.\n1월의 나는 어떤 하루들을 보냈나요?\n담고 싶은 메뉴를 골라 도시락을 싸봐요." },
  { id:"feb", label:"2월", narrative:"두 번째 칸을 열어요.\n2월은 어땠나요? 잘 기억 안 나도 괜찮아요.\n떠오르는 것부터 담아봐요." },
  { id:"mar", label:"3월", narrative:"마지막 칸이에요.\n3월, 1분기의 마무리였던 그달.\n어떤 메뉴로 채워볼까요?" },
];

const OTHER_STEPS = [
  { id:"coat", emoji:"🧥", label:"겉옷 벗기", title:"이제 내려놔도 괜찮아요", color:COLORS.pinkLight, accent:COLORS.pinkDeep, narrative:"돗자리에 앉으니 생각보다 따뜻하네요.\n겉옷을 벗어도 될 것 같아요.\n소풍 끝나고 집에 가져가지 않아도 되는 것들이에요. 🧥", questions:[{id:"heavy",menu:"🧥 겉옷",text:"1분기 동안 나를 가장 무겁게 했던 것이 있었나요?",placeholder:"여기 내려놔도 괜찮아요."}] },
  { id:"blossom", emoji:"🌸", label:"벚꽃 발견", title:"벚꽃이 피고 있네요", color:COLORS.pinkLight, accent:COLORS.pinkDeep, narrative:"돗자리 위로 나뭇가지를 올려다보니,\n벚꽃이 피고 있네요.\n저 꽃처럼, 아주 조용히 피어난 변화도 발견해보세요. 🌸", questions:[{id:"change",menu:"🌸 벚꽃",text:"작년 이맘때랑 비교해보면, 나 달라진 게 있지 않나요?",placeholder:"크지 않아도 괜찮아요."}] },
  { id:"sky", emoji:"☀️", label:"하늘 보기", title:"반짝반짝 햇빛이 들어와요", color:COLORS.skyLight, accent:COLORS.skyDeep, narrative:"벚꽃 사이로 햇빛이 반짝반짝 들어오네요. 🌤\n저 햇빛처럼 잠깐이었어도, 다 꺼내봐요.", questions:[{id:"joy",menu:"☀️ 햇빛",text:"1분기 동안 나를 기분 좋게 했던 순간들이 있었나요?",placeholder:"고마웠던 사람, 반짝했던 대화, 예상치 못했던 즐거움."}] },
  { id:"wind", emoji:"🍃", label:"잎새 바람", title:"나에게 말을 건네볼게요", color:COLORS.greenLight, accent:COLORS.greenDeep, narrative:"바람이 살랑 불어와요.\n이번엔 나에게 말을 건네볼게요.\n여기선 나만 알아요. 🍃", questions:[{id:"thanks",menu:"🍃 바람",text:"1분기 동안 수고한 나에게, 고맙다고 잘했다고 한 마디 해줄 수 있나요?",placeholder:"짧아도 괜찮아요. 진심이면 충분해요."}] },
  { id:"pack", emoji:"🏡", label:"자리 정리", title:"슬슬 정리할 시간이에요", color:COLORS.yellowLight, accent:COLORS.yellowDeep, narrative:"슬슬 자리를 정리할 시간이에요.\n소풍은 끝나도, 뭔가는 남아야 하잖아요.", questions:[
    {id:"leave",menu:"🗑 두고 갈 것",text:"1분기에서 두고 갈 것 하나 — 더 이상 들고 다니지 않아도 되는 것",placeholder:"여기 놔두고 가도 괜찮아요."},
    {id:"take",menu:"🎒 가져갈 것",text:"집으로 가져갈 것 하나 — 2분기에도 품고 싶은 것",placeholder:"소중하게 챙겨갈 것."},
  ]},
];

// ── 저장 훅 ──
function useSaveCard() {
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const save = useCallback(async (ref, filename) => {
    if (!ref.current) return;
    setSaving(true);
    try {
      const canvas = await html2canvas(ref.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
        logging: false,
      });
      const link = document.createElement("a");
      link.download = filename || "mallang.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (e) {
      alert("저장 중 오류가 생겼어요. 스크린샷으로 저장해주세요 📸");
    } finally {
      setSaving(false);
    }
  }, []);

  return { saving, done, save };
}

// ── 메뉴 설명 카드 ──
function MenuGuideCard() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginBottom:"20px" }}>
      <button onClick={() => setOpen(o=>!o)} style={{ width:"100%", background:"white", border:`2px solid ${COLORS.yellowDeep}`, borderRadius: open?"14px 14px 0 0":"14px", padding:"12px 16px", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"space-between", fontFamily:"'Noto Sans KR',sans-serif", transition:"all 0.3s" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
          <span style={{ fontSize:"18px" }}>🧺</span>
          <span style={{ fontSize:"13px", fontWeight:700, color:COLORS.yellowDeep }}>도시락 메뉴가 뭔가요?</span>
        </div>
        <span style={{ fontSize:"14px", color:COLORS.yellowDeep, transition:"transform 0.3s", display:"inline-block", transform:open?"rotate(180deg)":"rotate(0deg)" }}>▾</span>
      </button>
      {open && (
        <div style={{ background:COLORS.yellowLight, borderRadius:"0 0 14px 14px", border:`2px solid ${COLORS.yellowDeep}`, borderTop:"none", padding:"16px" }}>
          {MENU_ITEMS.map((menu,i) => (
            <div key={menu.id} style={{ display:"flex", gap:"12px", alignItems:"flex-start", paddingBottom:i<MENU_ITEMS.length-1?"14px":0, marginBottom:i<MENU_ITEMS.length-1?"14px":0, borderBottom:i<MENU_ITEMS.length-1?`1px solid ${COLORS.yellow}80`:"none" }}>
              <div style={{ width:"44px", height:"44px", borderRadius:"12px", background:menu.color, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"22px", flexShrink:0 }}>{menu.emoji}</div>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:"6px", marginBottom:"4px" }}>
                  <span style={{ fontSize:"13px", fontWeight:700, color:menu.accent, fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.name}</span>
                  <span style={{ fontSize:"11px", color:COLORS.textLight, background:"white", padding:"2px 8px", borderRadius:"10px", fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.desc}</span>
                </div>
                <p style={{ fontSize:"12px", color:COLORS.textMid, lineHeight:1.7, margin:0, fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.explain}</p>
                <p style={{ fontSize:"11px", color:COLORS.textLight, marginTop:"4px", fontStyle:"italic", fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.example}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── 도시락 통 ──
function LunchboxSelector({ monthId, selectedMenus, onToggle }) {
  const filledSlots = [...selectedMenus, null, null, null, null].slice(0,4);
  return (
    <div>
      <MenuGuideCard />
      <p style={{ fontSize:"12px", color:COLORS.textLight, marginBottom:"12px", textAlign:"center", fontFamily:"'Noto Sans KR',sans-serif" }}>담고 싶은 메뉴를 골라요 (최소 1개, 최대 4개)</p>
      <div style={{ display:"flex", gap:"10px", justifyContent:"center", marginBottom:"18px", flexWrap:"wrap" }}>
        {MENU_ITEMS.map(menu => {
          const isSel = selectedMenus.includes(menu.id);
          return (
            <button key={menu.id} onClick={() => onToggle(monthId, menu.id)} style={{ background:isSel?menu.accent:"white", border:`2px solid ${isSel?menu.accent:"#E8D0D0"}`, borderRadius:"50px", padding:"8px 16px", cursor:"pointer", transition:"all 0.3s cubic-bezier(0.34,1.56,0.64,1)", display:"flex", alignItems:"center", gap:"6px", transform:isSel?"scale(1.06)":"scale(1)", boxShadow:isSel?`0 4px 14px ${menu.accent}55`:"none" }}>
              <span style={{ fontSize:"18px" }}>{menu.emoji}</span>
              <span style={{ fontSize:"12px", fontWeight:700, color:isSel?"white":COLORS.textMid, fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.name}</span>
            </button>
          );
        })}
      </div>
      <div style={{ background:"white", border:"3px solid #DEC8B0", borderRadius:"20px", overflow:"hidden", boxShadow:"0 6px 28px rgba(200,150,100,0.12)" }}>
        <div style={{ background:"linear-gradient(135deg,#F2C4CE,#F5D66B)", padding:"10px 18px", display:"flex", alignItems:"center", gap:"8px" }}>
          <span style={{ fontSize:"18px" }}>🧺</span>
          <span style={{ fontSize:"13px", fontWeight:700, color:"white", fontFamily:"'Noto Sans KR',sans-serif" }}>나의 도시락</span>
          <span style={{ fontSize:"11px", color:"rgba(255,255,255,0.85)", marginLeft:"auto", fontFamily:"'Noto Sans KR',sans-serif" }}>{selectedMenus.length}/4</span>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"2px", background:"#DEC8B0", padding:"2px" }}>
          {filledSlots.map((menuId,slot) => {
            const menu = menuId ? MENU_ITEMS.find(m=>m.id===menuId) : null;
            return (
              <div key={slot} style={{ background:menu?menu.color:"#FAFAF8", minHeight:"88px", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", transition:"background 0.4s ease", padding:"12px" }}>
                {menu ? (
                  <div style={{ textAlign:"center" }}>
                    <span style={{ fontSize:"28px", display:"block" }}>{menu.emoji}</span>
                    <span style={{ fontSize:"11px", color:menu.accent, fontWeight:700, fontFamily:"'Noto Sans KR',sans-serif", marginTop:"5px", display:"block" }}>{menu.name}</span>
                    <span style={{ fontSize:"10px", color:COLORS.textLight, fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.desc}</span>
                  </div>
                ) : (
                  <div style={{ textAlign:"center" }}>
                    <span style={{ fontSize:"20px", opacity:0.15 }}>＋</span>
                    <p style={{ fontSize:"10px", color:"#D0C0C0", fontFamily:"'Noto Sans KR',sans-serif", marginTop:"4px" }}>비어있어요</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function QuestionSection({ monthId, selectedMenus, answers, onAnswer }) {
  if (!selectedMenus.length) return null;
  return (
    <div style={{ marginTop:"24px" }}>
      <p style={{ fontSize:"12px", color:COLORS.textLight, marginBottom:"16px", textAlign:"center", fontFamily:"'Noto Sans KR',sans-serif" }}>담은 메뉴에 대해 써봐요 🌸</p>
      {selectedMenus.map(menuId => {
        const menu = MENU_ITEMS.find(m=>m.id===menuId);
        if (!menu) return null;
        const key = `${monthId}_${menuId}`;
        return (
          <div key={key} style={{ background:menu.color, borderRadius:"16px", padding:"16px", marginBottom:"14px", borderLeft:`3px solid ${menu.accent}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:"8px", marginBottom:"10px" }}>
              <span style={{ fontSize:"20px" }}>{menu.emoji}</span>
              <span style={{ fontSize:"12px", fontWeight:700, color:menu.accent, fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.name}</span>
              <span style={{ fontSize:"11px", color:COLORS.textLight, fontFamily:"'Noto Sans KR',sans-serif" }}>{menu.desc}</span>
            </div>
            <p style={{ fontSize:"14px", color:COLORS.textDark, lineHeight:1.7, marginBottom:"10px", fontFamily:"'Noto Sans KR',sans-serif", fontWeight:500 }}>{menu.question}</p>
            <textarea value={answers[key]||""} onChange={e=>onAnswer(key,e.target.value)} placeholder={menu.placeholder} rows={3} />
          </div>
        );
      })}
    </div>
  );
}

// ── 결과 카드 3종 ──
function MonthlyCard({ answers, selectedMenus, cardRef }) {
  const today = new Date();
  return (
    <div ref={cardRef} style={{ background:"linear-gradient(145deg,#FFFBEE,#FFFDF7)", borderRadius:"24px", padding:"28px 24px", boxShadow:"0 8px 40px rgba(232,184,75,0.2)" }}>
      <div style={{ textAlign:"center", marginBottom:"20px", paddingBottom:"14px", borderBottom:`2px dashed ${COLORS.yellow}` }}>
        <div style={{ fontSize:"28px" }}>🧺</div>
        <p style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"18px", fontWeight:800, color:COLORS.textDark, marginTop:"8px" }}>나의 봄날 도시락</p>
        <p style={{ fontSize:"11px", color:COLORS.textLight, marginTop:"4px" }}>2025 1분기 · {today.getFullYear()}년 {today.getMonth()+1}월 {today.getDate()}일</p>
      </div>
      {MONTHS.map(month => {
        const menus = selectedMenus[month.id];
        if (!menus?.length) return null;
        return (
          <div key={month.id} style={{ background:"white", borderRadius:"16px", padding:"14px 16px", marginBottom:"12px", boxShadow:"0 2px 8px rgba(232,184,75,0.1)" }}>
            <p style={{ fontSize:"13px", fontWeight:700, color:COLORS.yellowDeep, marginBottom:"10px", fontFamily:"'Nanum Myeongjo',serif" }}>🧺 {month.label} 도시락</p>
            {menus.map(menuId => {
              const menu = MENU_ITEMS.find(m=>m.id===menuId);
              const key = `${month.id}_${menuId}`;
              if (!answers[key]) return null;
              return (
                <div key={key} style={{ marginBottom:"8px", paddingLeft:"10px", borderLeft:`2px solid ${menu.accent}` }}>
                  <span style={{ fontSize:"11px", color:menu.accent, fontWeight:700 }}>{menu.emoji} {menu.name}</span>
                  <p style={{ fontSize:"12px", color:COLORS.textMid, lineHeight:1.7, marginTop:"2px" }}>{answers[key]}</p>
                </div>
              );
            })}
          </div>
        );
      })}
      <div style={{ textAlign:"center", marginTop:"16px" }}>
        <p style={{ fontSize:"11px", color:COLORS.textLight }}>하이아웃풋클럽 · made by 졔</p>
      </div>
    </div>
  );
}

function KPTCard({ answers, cardRef }) {
  const today = new Date();
  return (
    <div ref={cardRef} style={{ background:"linear-gradient(145deg,#FDF0F3,#FFFDF7,#EEF8FD)", borderRadius:"24px", padding:"28px 24px", boxShadow:"0 8px 40px rgba(217,142,160,0.2)" }}>
      <div style={{ textAlign:"center", marginBottom:"20px", paddingBottom:"14px", borderBottom:`2px dashed ${COLORS.pink}` }}>
        <div style={{ fontSize:"28px" }}>🪞</div>
        <p style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"18px", fontWeight:800, color:COLORS.textDark, marginTop:"8px" }}>1분기 회고</p>
        <p style={{ fontSize:"11px", color:COLORS.textLight, marginTop:"4px" }}>2025 1분기 · {today.getFullYear()}년 {today.getMonth()+1}월 {today.getDate()}일</p>
      </div>
      {[
        {label:"🧥 내려놓은 것", sub:"Keep — 더 이상 들고 다니지 않아도 되는 것", id:"heavy", color:COLORS.pinkLight, accent:COLORS.pinkDeep},
        {label:"🌸 달라진 나", sub:"Problem → Growth — 작년과 비교해 달라진 것", id:"change", color:COLORS.pinkLight, accent:COLORS.pinkDeep},
        {label:"☀️ 반짝했던 것", sub:"Like — 나를 기분 좋게 한 순간들", id:"joy", color:COLORS.skyLight, accent:COLORS.skyDeep},
        {label:"🗑 두고 갈 것", sub:"Stop — 정리할 것", id:"leave", color:COLORS.yellowLight, accent:COLORS.yellowDeep},
        {label:"🎒 챙겨갈 것", sub:"Try — 2분기에 품고 갈 것", id:"take", color:COLORS.greenLight, accent:COLORS.greenDeep},
      ].map(s => answers[s.id] && (
        <div key={s.id} style={{ background:s.color, borderRadius:"14px", padding:"14px 16px", marginBottom:"10px", borderLeft:`3px solid ${s.accent}` }}>
          <p style={{ fontSize:"12px", fontWeight:700, color:s.accent, marginBottom:"2px" }}>{s.label}</p>
          <p style={{ fontSize:"10px", color:COLORS.textLight, marginBottom:"6px", fontStyle:"italic" }}>{s.sub}</p>
          <p style={{ fontSize:"13px", color:COLORS.textMid, lineHeight:1.7 }}>{answers[s.id]}</p>
        </div>
      ))}
      <div style={{ textAlign:"center", marginTop:"16px" }}>
        <p style={{ fontSize:"11px", color:COLORS.textLight }}>하이아웃풋클럽 · made by 졔</p>
      </div>
    </div>
  );
}

function PraiseCard({ answers, cardRef }) {
  const today = new Date();
  return (
    <div ref={cardRef} style={{ background:"linear-gradient(145deg,#F0FAF0,#FFFDF7,#EEF8FD)", borderRadius:"24px", padding:"32px 28px", boxShadow:"0 8px 40px rgba(123,174,127,0.2)", textAlign:"center" }}>
      <div style={{ marginBottom:"24px" }}>
        <div style={{ fontSize:"36px", marginBottom:"12px" }}>🌸</div>
        <p style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"20px", fontWeight:800, color:COLORS.textDark }}>나에게 전하는 말</p>
        <p style={{ fontSize:"11px", color:COLORS.textLight, marginTop:"4px" }}>2025 1분기 · {today.getFullYear()}년 {today.getMonth()+1}월 {today.getDate()}일</p>
      </div>

      {answers.thanks && (
        <div style={{ background:"white", borderRadius:"20px", padding:"24px", marginBottom:"16px", boxShadow:"0 4px 20px rgba(123,174,127,0.15)", position:"relative" }}>
          <span style={{ fontSize:"32px", display:"block", marginBottom:"12px" }}>🍃</span>
          <p style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"16px", color:COLORS.textDark, lineHeight:1.9, fontStyle:"italic" }}>
            "{answers.thanks}"
          </p>
        </div>
      )}

      {answers.joy && (
        <div style={{ background:COLORS.skyLight, borderRadius:"16px", padding:"16px", marginBottom:"12px", borderLeft:`3px solid ${COLORS.skyDeep}` }}>
          <p style={{ fontSize:"11px", fontWeight:700, color:COLORS.skyDeep, marginBottom:"6px" }}>☀️ 반짝했던 순간</p>
          <p style={{ fontSize:"13px", color:COLORS.textMid, lineHeight:1.7 }}>{answers.joy}</p>
        </div>
      )}

      <div style={{ marginTop:"20px", padding:"16px", background:`linear-gradient(135deg,${COLORS.pink}25,${COLORS.green}25)`, borderRadius:"14px" }}>
        <p style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"15px", color:COLORS.pinkDeep, fontStyle:"italic" }}>
          "과정이야, 잘하고 있어" 🌸
        </p>
      </div>

      <p style={{ fontSize:"11px", color:COLORS.textLight, marginTop:"16px" }}>하이아웃풋클럽 · made by 졔</p>
    </div>
  );
}

// ── 결과 전체 ──
function ResultSection({ answers, selectedMenus }) {
  const [activeCard, setActiveCard] = useState("monthly");
  const monthlyRef = useRef(null);
  const kptRef = useRef(null);
  const praiseRef = useRef(null);
  const { saving, done, save } = useSaveCard();

  const today = new Date();
  const refs = { monthly: monthlyRef, kpt: kptRef, praise: praiseRef };
  const filenames = {
    monthly: `봄날소풍_월간카드_${today.getFullYear()}.png`,
    kpt: `봄날소풍_회고카드_${today.getFullYear()}.png`,
    praise: `봄날소풍_칭찬카드_${today.getFullYear()}.png`,
  };

  const tabs = [
    { id:"monthly", label:"🗓 월간 카드" },
    { id:"kpt", label:"🪞 회고 카드" },
    { id:"praise", label:"🌸 칭찬 카드" },
  ];

  return (
    <div>
      {/* 탭 */}
      <div style={{ display:"flex", gap:"8px", marginBottom:"20px", justifyContent:"center" }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveCard(tab.id)} style={{
            background: activeCard===tab.id ? COLORS.pinkDeep : "white",
            color: activeCard===tab.id ? "white" : COLORS.textMid,
            border: `2px solid ${activeCard===tab.id ? COLORS.pinkDeep : "#E8D0D0"}`,
            borderRadius:"50px", padding:"8px 16px", cursor:"pointer",
            fontSize:"12px", fontWeight:700, transition:"all 0.3s",
            fontFamily:"'Noto Sans KR',sans-serif",
          }}>{tab.label}</button>
        ))}
      </div>

      {/* 카드 */}
      <div style={{ display: activeCard==="monthly" ? "block" : "none" }}>
        <MonthlyCard answers={answers} selectedMenus={selectedMenus} cardRef={monthlyRef} />
      </div>
      <div style={{ display: activeCard==="kpt" ? "block" : "none" }}>
        <KPTCard answers={answers} cardRef={kptRef} />
      </div>
      <div style={{ display: activeCard==="praise" ? "block" : "none" }}>
        <PraiseCard answers={answers} cardRef={praiseRef} />
      </div>

      {/* 저장 버튼 */}
      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"12px", marginTop:"24px" }}>
        <button
          onClick={() => save(refs[activeCard], filenames[activeCard])}
          disabled={saving}
          style={{
            background: done
              ? "linear-gradient(135deg,#7BAE7F,#5BAE7F)"
              : "linear-gradient(135deg,#F2C4CE,#D98EA0)",
            color:"white", border:"none", borderRadius:"50px",
            padding:"16px 40px", fontSize:"16px", fontWeight:700,
            cursor: saving ? "wait" : "pointer", transition:"all 0.3s",
            boxShadow:"0 4px 20px rgba(217,142,160,0.4)",
            fontFamily:"'Noto Sans KR',sans-serif",
            display:"flex", alignItems:"center", gap:"10px",
          }}
        >
          <span style={{ fontSize:"20px" }}>{done?"✅":saving?"⏳":"📥"}</span>
          <span>{done?"저장 완료!":saving?"저장 중...":"이미지로 저장하기"}</span>
        </button>
        <p style={{ fontSize:"12px", color:COLORS.textLight, textAlign:"center", lineHeight:1.8 }}>
          PNG로 저장돼요 · 인스타, 노션, 카카오에 공유해보세요 🌸
        </p>
      </div>
    </div>
  );
}

// ── 메인 ──
export default function MallangRetrospective() {
  const allStepIds = ["intro",...MONTHS.map(m=>m.id),...OTHER_STEPS.map(s=>s.id),"result"];
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedMenus, setSelectedMenus] = useState({ jan:[], feb:[], mar:[] });
  const [answers, setAnswers] = useState({});

  const stepId = allStepIds[currentStep];
  const progress = (currentStep / (allStepIds.length-1)) * 100;
  const currentMonth = MONTHS.find(m=>m.id===stepId);
  const currentOther = OTHER_STEPS.find(s=>s.id===stepId);

  const toggleMenu = (monthId, menuId) => setSelectedMenus(prev => {
    const cur = prev[monthId];
    if (cur.includes(menuId)) return {...prev,[monthId]:cur.filter(id=>id!==menuId)};
    if (cur.length>=4) return prev;
    return {...prev,[monthId]:[...cur,menuId]};
  });

  const handleAnswer = (key,val) => setAnswers(prev=>({...prev,[key]:val}));

  const canProceed = () => {
    if (stepId==="intro"||stepId==="result") return true;
    const month = MONTHS.find(m=>m.id===stepId);
    if (month) {
      const menus = selectedMenus[stepId];
      if (!menus.length) return false;
      return menus.every(menuId=>answers[`${stepId}_${menuId}`]?.trim());
    }
    const other = OTHER_STEPS.find(s=>s.id===stepId);
    if (other) return other.questions.every(q=>answers[q.id]?.trim());
    return true;
  };

  const NavButtons = ({ isLast }) => (
    <div style={{ display:"flex", gap:"12px", justifyContent:"flex-end", marginTop:"28px", alignItems:"center" }}>
      {currentStep>0 && <button className="btn-prev" onClick={()=>setCurrentStep(p=>p-1)}>← 이전</button>}
      <button className="btn-next" onClick={()=>setCurrentStep(p=>p+1)} disabled={!canProceed()}>
        {isLast?"카드 완성하기 🌸":"다음으로 →"}
      </button>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(160deg,${COLORS.pinkLight} 0%,${COLORS.cream} 40%,${COLORS.skyLight} 70%,${COLORS.greenLight} 100%)`, position:"relative", overflow:"hidden" }}>
      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes cardIn{from{opacity:0;transform:translateY(20px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-18px) rotate(8deg)}}
        .main-card{animation:cardIn 0.5s cubic-bezier(0.34,1.56,0.64,1)}
        textarea{width:100%;border:2px solid #F2C4CE;border-radius:14px;padding:14px 16px;font-family:'Noto Sans KR',sans-serif;font-size:14px;color:#3A2A2A;resize:none;outline:none;transition:border-color 0.3s,box-shadow 0.3s;line-height:1.8;background:rgba(255,253,247,0.95);min-height:80px;box-sizing:border-box}
        textarea:focus{border-color:#D98EA0;box-shadow:0 0 0 3px rgba(217,142,160,0.15)}
        textarea::placeholder{color:#C0A0A0}
        .btn-next{background:linear-gradient(135deg,#F2C4CE,#D98EA0);color:white;border:none;border-radius:50px;padding:14px 36px;font-size:15px;font-weight:700;cursor:pointer;transition:all 0.3s;box-shadow:0 4px 16px rgba(217,142,160,0.4);font-family:'Noto Sans KR',sans-serif}
        .btn-next:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(217,142,160,0.5)}
        .btn-next:disabled{opacity:0.4;cursor:not-allowed;transform:none}
        .btn-prev{background:transparent;color:#B09090;border:2px solid #E8D0D0;border-radius:50px;padding:12px 24px;font-size:14px;cursor:pointer;transition:all 0.3s;font-family:'Noto Sans KR',sans-serif}
        .btn-prev:hover{border-color:#D98EA0;color:#D98EA0}
        .petal{position:absolute;animation:float 6s ease-in-out infinite;opacity:0.3;pointer-events:none;font-size:16px}
      `}</style>

      {[{top:"6%",left:"4%",d:"0s"},{top:"14%",right:"6%",d:"1.5s"},{top:"55%",left:"2%",d:"2s"},{bottom:"25%",right:"4%",d:"0.8s"},{bottom:"40%",left:"7%",d:"3s"}].map((p,i)=>(
        <div key={i} className="petal" style={{top:p.top,left:p.left,right:p.right,bottom:p.bottom,animationDelay:p.d}}>🌸</div>
      ))}

      <div style={{ maxWidth:"520px", margin:"0 auto", padding:"40px 20px 80px", animation:"fadeUp 0.8s ease" }}>

        {/* 헤더 */}
        <div style={{ textAlign:"center", marginBottom:"28px" }}>
          <p style={{ fontSize:"11px", letterSpacing:"3px", color:COLORS.pinkDeep, marginBottom:"8px", textTransform:"uppercase" }}>말랑말랑 1분기 회고</p>
          <h1 style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"clamp(22px,5vw,32px)", fontWeight:800, color:COLORS.textDark, lineHeight:1.3 }}>나의 봄날 소풍 🧺</h1>
        </div>

        {/* 도트 */}
        <div style={{ display:"flex", justifyContent:"center", gap:"6px", marginBottom:"16px", flexWrap:"wrap" }}>
          {allStepIds.map((id,i)=>(
            <div key={id} onClick={()=>i<currentStep&&setCurrentStep(i)} style={{ width:i===currentStep?"22px":"8px", height:"8px", borderRadius:i===currentStep?"4px":"50%", background:i===currentStep?COLORS.pinkDeep:i<currentStep?COLORS.pink:"#F0E0E0", transition:"all 0.3s", cursor:i<currentStep?"pointer":"default" }} />
          ))}
        </div>

        {/* 진행바 */}
        <div style={{ height:"3px", background:"#F0E0E0", borderRadius:"2px", marginBottom:"28px", overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${progress}%`, background:`linear-gradient(90deg,${COLORS.pink},${COLORS.pinkDeep})`, borderRadius:"2px", transition:"width 0.5s ease" }} />
        </div>

        {/* INTRO */}
        {stepId==="intro" && (
          <div key="intro" className="main-card" style={{ background:"rgba(255,253,247,0.96)", borderRadius:"28px", padding:"36px 28px", boxShadow:"0 8px 48px rgba(217,142,160,0.15)" }}>
            <span style={{ fontSize:"40px" }}>🌅</span>
            <p style={{ fontSize:"11px", letterSpacing:"2px", color:COLORS.yellowDeep, marginTop:"12px", textTransform:"uppercase" }}>떠나기 전</p>
            <h2 style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"22px", fontWeight:700, color:COLORS.textDark, margin:"6px 0 18px" }}>소풍 준비</h2>
            <div style={{ background:COLORS.yellowLight, borderRadius:"16px", padding:"20px", borderLeft:`3px solid ${COLORS.yellowDeep}` }}>
              <p style={{ fontSize:"14px", color:COLORS.textMid, lineHeight:2, whiteSpace:"pre-line" }}>{"소풍 떠나기 전, 잠깐 멈춰도 괜찮아요.\n\n사진첩을 열어보세요. 일기가 있다면 넘겨봐도 좋아요.\n1분기 동안 내 화면에, 내 손에, 뭐가 많이 담겨 있나요?\n\n그냥 바라보는 것만으로도 충분해요. 천천히요. 🍃"}</p>
            </div>
            <div style={{ display:"flex", justifyContent:"flex-end", marginTop:"28px" }}>
              <button className="btn-next" onClick={()=>setCurrentStep(p=>p+1)}>소풍 시작하기 🌸</button>
            </div>
          </div>
        )}

        {/* 월별 */}
        {currentMonth && (
          <div key={stepId} className="main-card" style={{ background:"rgba(255,253,247,0.96)", borderRadius:"28px", padding:"36px 28px", boxShadow:"0 8px 48px rgba(217,142,160,0.15)" }}>
            <span style={{ fontSize:"36px" }}>🧺</span>
            <p style={{ fontSize:"11px", letterSpacing:"2px", color:COLORS.yellowDeep, marginTop:"10px", textTransform:"uppercase" }}>{currentMonth.label} 도시락</p>
            <h2 style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"22px", fontWeight:700, color:COLORS.textDark, margin:"6px 0 16px" }}>{currentMonth.label}의 도시락을 싸요</h2>
            <div style={{ background:COLORS.yellowLight, borderRadius:"16px", padding:"16px 18px", marginBottom:"24px", borderLeft:`3px solid ${COLORS.yellowDeep}` }}>
              <p style={{ fontSize:"14px", color:COLORS.textMid, lineHeight:1.9, whiteSpace:"pre-line" }}>{currentMonth.narrative}</p>
            </div>
            <LunchboxSelector monthId={stepId} selectedMenus={selectedMenus[stepId]} onToggle={toggleMenu} />
            <QuestionSection monthId={stepId} selectedMenus={selectedMenus[stepId]} answers={answers} onAnswer={handleAnswer} />
            <NavButtons />
          </div>
        )}

        {/* 나머지 */}
        {currentOther && (
          <div key={stepId} className="main-card" style={{ background:"rgba(255,253,247,0.96)", borderRadius:"28px", padding:"36px 28px", boxShadow:"0 8px 48px rgba(217,142,160,0.15)", border:`1px solid ${currentOther.accent}20` }}>
            <span style={{ fontSize:"36px" }}>{currentOther.emoji}</span>
            <p style={{ fontSize:"11px", letterSpacing:"2px", color:currentOther.accent, marginTop:"10px", textTransform:"uppercase" }}>{currentOther.label}</p>
            <h2 style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"22px", fontWeight:700, color:COLORS.textDark, margin:"6px 0 16px" }}>{currentOther.title}</h2>
            <div style={{ background:currentOther.color, borderRadius:"16px", padding:"16px 18px", marginBottom:"24px", borderLeft:`3px solid ${currentOther.accent}` }}>
              <p style={{ fontSize:"14px", color:COLORS.textMid, lineHeight:1.9, whiteSpace:"pre-line" }}>{currentOther.narrative}</p>
            </div>
            {currentOther.questions.map((q,qi)=>(
              <div key={q.id} style={{ marginBottom:qi<currentOther.questions.length-1?"20px":0 }}>
                <span style={{ fontSize:"12px", fontWeight:700, color:currentOther.accent, background:currentOther.color, padding:"4px 12px", borderRadius:"20px", display:"inline-block", marginBottom:"10px" }}>{q.menu}</span>
                <p style={{ fontSize:"14px", color:COLORS.textDark, lineHeight:1.7, marginBottom:"10px", fontWeight:500 }}>{q.text}</p>
                <textarea value={answers[q.id]||""} onChange={e=>handleAnswer(q.id,e.target.value)} placeholder={q.placeholder} rows={3} />
              </div>
            ))}
            <NavButtons isLast={stepId==="pack"} />
          </div>
        )}

        {/* 결과 */}
        {stepId==="result" && (
          <div key="result" className="main-card" style={{ background:"rgba(255,253,247,0.96)", borderRadius:"28px", padding:"36px 28px", boxShadow:"0 8px 48px rgba(217,142,160,0.15)" }}>
            <div style={{ textAlign:"center", marginBottom:"28px" }}>
              <span style={{ fontSize:"44px" }}>🌸</span>
              <h2 style={{ fontFamily:"'Nanum Myeongjo',serif", fontSize:"24px", fontWeight:800, color:COLORS.textDark, marginTop:"12px" }}>나의 1분기 소풍 카드</h2>
              <p style={{ fontSize:"13px", color:COLORS.textLight, marginTop:"6px" }}>수고했어요, 정말로 🍃</p>
            </div>
            <ResultSection answers={answers} selectedMenus={selectedMenus} />
            <div style={{ textAlign:"center", marginTop:"24px" }}>
              <button className="btn-prev" onClick={()=>{setCurrentStep(0);setAnswers({});setSelectedMenus({jan:[],feb:[],mar:[]});}}>
                처음부터 다시 🌱
              </button>
            </div>
          </div>
        )}

        {/* 푸터 */}
        <div style={{ textAlign:"center", marginTop:"32px", paddingTop:"20px", borderTop:`1px solid ${COLORS.pink}50` }}>
          <p style={{ fontSize:"13px", color:COLORS.pinkDeep, fontFamily:"'Nanum Myeongjo',serif", marginBottom:"4px" }}> 하이아웃풋클럽 | 🌸피크닉 위크🌸</p>
          <p style={{ fontSize:"11px", color:COLORS.textLight }}>말랑말랑 1분기 회고 · made by 졔</p>
        </div>
      </div>
    </div>
  );
}
