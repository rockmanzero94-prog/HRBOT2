const chatMessages = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatHeaderTitle = document.querySelector('.chat-header h2');
const sendBtn = document.getElementById('send-btn');

const inputName = document.getElementById('input-name');
const inputEmpNo = document.getElementById('input-emp-no');
const inputDept = document.getElementById('input-dept');
const inputCategory = document.getElementById('input-category');

[inputName, inputEmpNo, inputDept].forEach(input => {
    input.addEventListener('focus', () => {
        [inputName, inputEmpNo, inputDept].forEach(i => i.classList.remove('active-input'));
        input.classList.add('active-input');
    });
});

let currentCategoryTab = 'none';
const chatHistories = {
    'none': [],
    '경조금': [],
    '학자금': [],
    '의료비': []
};

// Initial state lock
userInput.disabled = true;
sendBtn.disabled = true;
userInput.placeholder = "좌측에서 문의 유형을 먼저 선택해 주세요";

const noneHtmlMsg = `
    <h3>📌 복리후생 지침 안내 파일</h3>
    <p style="color: var(--text-secondary); margin-bottom: 20px; line-height: 1.5; font-size: 14px;">좌측의 [문의 유형]을 선택하시면 세부 상담이 시작됩니다. 각 담당 지침 파일은 언제든 아래에서 다운로드 및 열람이 가능합니다.</p>
    
    <div class="file-card">
        <div class="file-card-icon">📄</div>
        <div class="file-card-info">
            <h4>[한솔홈데코] 경조사 지원 지침.pdf</h4>
            <p>결혼, 사망, 출산 등 경조금 및 휴가 내역 규정 표</p>
        </div>
        <button type="button" class="file-card-btn">열기</button>
    </div>
    
    <div class="file-card" style="margin-top: 10px;">
        <div class="file-card-icon">📄</div>
        <div class="file-card-info">
            <h4>[한솔홈데코] 학자금 지원 지침.pdf</h4>
            <p>유치원, 전문대, 대학교 등 학자금 지원 기준표</p>
        </div>
        <button type="button" class="file-card-btn">열기</button>
    </div>
    
    <div class="file-card" style="margin-top: 10px;">
        <div class="file-card-icon">📄</div>
        <div class="file-card-info">
            <h4>[한솔홈데코] 의료비 지원 지침.pdf</h4>
            <p>본인 및 가족 진료비, 검사비 지원/제외 상세표</p>
        </div>
        <button type="button" class="file-card-btn">열기</button>
    </div>
`;

const greetings = {
    'none': noneHtmlMsg,
    '경조금': "안녕하세요! 경조금 전용 상담창입니다.\n본인 및 가족의 결혼, 사망, 출산과 관련된 경조금과 휴가 일수를 자유롭게 질문해 주세요.",
    '학자금': "안녕하세요! 학자금 전용 상담창입니다.\n임직원 자녀의 유치원, 전문대, 대학교 학자금 지원 한도 및 기준을 질문해 주세요.",
    '의료비': "안녕하세요! 의료비 전용 상담창입니다.\n본인 및 가족의 병원비, 조제약은 물론 각종 비급여 검사와 치료의 지원 가능 여부를 질문해 주세요."
};

const titles = {
    'none': "복리후생 파일 센터",
    '경조금': "경조금 AI 어시스턴트",
    '학자금': "학자금 AI 어시스턴트",
    '의료비': "의료비 AI 어시스턴트"
};

const medTreatments = {
    "독감": { status: "O", msg: "지원 가능" },
    "페라미플루": { status: "O", msg: "지원 가능" },
    "코로나": { status: "O", msg: "지원 가능" },
    "도수치료": { status: "X", msg: "지원 제외 (비급여항목 제외)" },
    "체외충격파": { status: "X", msg: "지원 제외 (비급여항목 제외)" },
    "물리치료": { status: "X", msg: "기타 물리치료 지원 제외 (비급여항목 제외)" },
    "통증주사": { status: "X", msg: "지원 제외 (비급여항목 제외)" },
    "보톡스": { status: "X", msg: "근육보톡스 등 지원 제외 (비급여항목 제외)" },
    "디스크": { status: "O", msg: "디스크 수술 지원 가능" },
    "mri": { status: "△", msg: "단순검사 제외, 의사소견(질병코드) 필요 시 지원" },
    "ct": { status: "△", msg: "단순검사 제외, 의사소견(질병코드) 필요 시 지원" },
    "초음파": { status: "O", msg: "내과 초음파 지원 가능 (단, 정형외과는 단순검사 제외, 소견/코드 필수)" },
    "녹내장": { status: "O", msg: "수술 지원 가능" },
    "안구건조증": { status: "X", msg: "시술 지원 제외" },
    "원시": { status: "O", msg: "치료 지원 가능" },
    "근시": { status: "O", msg: "치료 지원 가능" },
    "난시": { status: "O", msg: "치료 지원 가능" },
    "수액": { status: "X", msg: "지원 제외 (비급여항목 제외)" },
    "해열주사": { status: "O", msg: "지원 가능" },
    "비타민d": { status: "O", msg: "고용량 비타민D 지원 가능" },
    "내시경": { status: "O", msg: "지원 가능" },
    "대사성": { status: "O", msg: "대사성 질환 지원 가능" },
    "조직검사": { status: "△", msg: "단순검사 제외. 의사소견(질병코드) 필요 시 지원" },
    "레진": { status: "O", msg: "지원 가능 (치아 1개당 15만원 한도)" },
    "인레이": { status: "O", msg: "지원 가능 (치아 1개당 15만원 한도)" },
    "크라운": { status: "X", msg: "지원 제외" },
    "잇몸치료": { status: "O", msg: "지원 가능" },
    "스케일링": { status: "O", msg: "지원 가능 (단, 예방목적 치석제거는 제외)" },
    "치아교정": { status: "X", msg: "지원 제외" },
    "성조숙증": { status: "O", msg: "진료 지원 가능" },
    "산부인과": { status: "O", msg: "진료 및 검사 지원 가능" },
    "종양": { status: "O", msg: "악성 종양 수술 및 항암치료 지원 가능" },
    "항암": { status: "O", msg: "지원 가능" },
    "심뇌혈관": { status: "O", msg: "지원 가능" },
    "심혈관": { status: "O", msg: "지원 가능" },
    "뇌혈관": { status: "O", msg: "지원 가능" },
    "한방": { status: "△", msg: "급여성 진료비에 한하여 지원" },
    "한의원": { status: "△", msg: "급여성 진료비에 한하여 지원" }
};

const rules = {
    "결혼": {
        "본인": { fund: "대표 150만 / 임원 140만 / 사원 120만", vacation: "7일", extra: "축하화환 지원" },
        "자녀": { fund: "대표 135만 / 임원 125만 / 사원 105만", vacation: "1일", extra: "축하화환 지원" },
        "형제자매": { fund: "대표 25만 / 임원 20만 / 사원 15만", vacation: "1일", extra: "없음" },
        "배우자의형제자매": { fund: "대표 20만 / 임원 15만 / 사원 10만", vacation: "1일", extra: "없음" },
        "기본": { fund: "세부 내용을 입력해주세요 (본인/자녀/형제자매)", vacation: "-", extra: "-" }
    },
    "사망": {
        "본인": { fund: "임원 5,550만 / 사원 5,350만 (유족지원금 등 합산)", vacation: "없음", extra: "조화, 조사용품 지원, 인력지원" },
        "배우자": { fund: "대표 330만 / 임원 320만 / 사원 210만", vacation: "7일", extra: "조화, 조사용품 지원, 인력지원" },
        "부모": { fund: "대표 170만 / 임원 160만 / 사원 130만", vacation: "7일", extra: "조화, 조사용품 지원, 인력지원" },
        "배우자의부모": { fund: "대표 150만 / 임원 140만 / 사원 120만", vacation: "7일", extra: "조화, 조사용품 지원, 인력지원" },
        "자녀": { fund: "대표 110만 / 임원 100만 / 사원 90만", vacation: "7일", extra: "조사용품 지원" },
        "조부모": { fund: "대표 30만 / 임원 25만 / 사원 20만", vacation: "3일", extra: "조사용품 지원" },
        "형제자매": { fund: "대표 60만 / 임원 55만 / 사원 40만", vacation: "3일", extra: "없음" },
        "배우자의형제자매": { fund: "대표 15만 / 임원 10만 / 사원 10만", vacation: "3일", extra: "없음" },
        "기본": { fund: "세부 내용을 입력해주세요 (본인/배우자/부모/자녀 등)", vacation: "-", extra: "-" }
    },
    "출산": {
        "기본": { fund: "대표 100만 / 임원 100만 / 사원 100만", vacation: "10일", extra: "없음" }
    },
    "학자금": {
        "유치원": { fund: "월 10만원 지원", limit: "최대 36개월", target: "5~7세 자녀 (인원 제한 없음)" },
        "전문대": { fund: "입학금+수업료 연 600만원 내 실비", limit: "최대 4학기", target: "임직원 자녀 (인원 제한 없음)" },
        "대학교": { fund: "입학금+수업료 연 600만원 내 실비", limit: "최대 8학기", target: "임직원 자녀 (교육대/사범대/방통대 등 포함)" },
        "기본": { fund: "유치원 월 10만원 / 대학(교) 연 600만원 내 실비", limit: "유치원 36개월 / 전문대 4학기 / 대학 8학기", target: "임직원 자녀 (인원 제한 없음)" }
    },
    "의료비": {
        "본인": { fund: "본인부담금 5만원 공제 후 진료비의 100% 지원", limit: "연간 최고 1,000만원 한도", target: "의보 인정 의료기관 진료 (종합검진 포함)" },
        "가족": { fund: "본인부담금 5만원 공제 후 진료비의 50% 지원", limit: "연간 최고 1,000만원 한도", target: "배우자 및 의보 피부양자 등재 자녀" },
        "기본": { fund: "세부 대상을 입력해주세요 (본인/가족)", limit: "-", target: "-" }
    }
};

function addMessageToDOM(text, isUser, isHTML) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', isUser ? 'user' : 'bot');
    
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('message-content');
    
    if (isHTML) {
        contentDiv.innerHTML = text;
        contentDiv.classList.add('formatted-response');
    } else {
        contentDiv.innerText = text;
    }
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function renderChat() {
    chatMessages.innerHTML = '';
    if (chatHistories[currentCategoryTab].length === 0) {
        if (currentCategoryTab === 'none') {
            addMessageToDOM(greetings['none'], false, true);
        } else {
            addMessageToDOM(greetings[currentCategoryTab], false, false);
        }
    } else {
        chatHistories[currentCategoryTab].forEach(msg => {
            addMessageToDOM(msg.text, msg.isUser, msg.isHTML);
        });
    }
}

function addMessage(text, isUser = false, isHTML = false) {
    if (currentCategoryTab !== 'none') {
        chatHistories[currentCategoryTab].push({ text, isUser, isHTML });
    }
    addMessageToDOM(text, isUser, isHTML);
}

// Set up UI events
inputCategory.addEventListener('change', (e) => {
    currentCategoryTab = e.target.value;
    
    if (currentCategoryTab === 'none') {
        chatHeaderTitle.innerText = "복리후생 파일 센터";
        userInput.disabled = true;
        sendBtn.disabled = true;
        userInput.placeholder = "좌측에서 문의 유형을 먼저 선택해 주세요";
    } else {
        chatHeaderTitle.innerText = titles[currentCategoryTab];
        userInput.disabled = false;
        sendBtn.disabled = false;
        userInput.placeholder = "메시지를 입력하세요";
    }
    
    renderChat();
});

function getCategory(text) {
    let detected = '기타';
    const deathKeywords = ['사망', '조부상', '장례', '부친상', '모친상', '빙부상', '빙모상', '장인상', '장모상', '시부상', '시모상', '돌아가셨', '상당했', '별세', '오빠상', '언니상', '누나상', '동생상', '형상'];
    if (deathKeywords.some(k => text.includes(k))) detected = '사망';
    else if (text.includes('결혼') || text.includes('웨딩') || text.includes('시집') || text.includes('장가')) detected = '결혼';
    else if (text.includes('출산') || text.includes('득남') || text.includes('득녀') || text.includes('애기 낳')) detected = '출산';
    else if (text.includes('학자금') || text.includes('유치원') || text.includes('대학교') || text.includes('대학') || text.includes('전문대') || text.includes('등록금') || text.includes('입학금') || text.includes('수업료') || text.includes('어린이집')) detected = '학자금';
    else {
        let isMedTreatment = false;
        for (const key of Object.keys(medTreatments)) {
            if (text.toLowerCase().includes(key)) {
                isMedTreatment = true;
                break;
            }
        }
        if (isMedTreatment || text.includes('의료비') || text.includes('병원비') || text.includes('진료비') || text.includes('수술비') || text.includes('약제비')) detected = '의료비';
    }
    
    if (detected !== '기타') return detected;
    
    if (currentCategoryTab === '학자금') return '학자금';
    if (currentCategoryTab === '의료비') return '의료비';
    if (currentCategoryTab === '경조금') {
        if (detected === '사망' || detected === '결혼' || detected === '출산') return detected;
        return '기타';
    }
    
    return '기타';
}

function processQuery(text) {
    const name = inputName.value || "미기재";
    const dept = inputDept.value || "미기재";
    
    const category = getCategory(text);
    
    const isSelf = text.includes('본인') || text.includes('내가') || text.includes('내 ') || text.includes('제가') || text.includes('제 ') || text.includes('나의');
    const siblingKw = ['형제', '자매', '오빠', '언니', '누나', '동생', '친형', '우리형', '큰형', '작은형', '형이', '형은', '형도', '형상'];
    const isSibling = siblingKw.some(k => text.includes(k));
    const spouseKw = ['배우자', '남편', '아내', '와이프', '부인', '신랑', '집사람', '마누라', '처'];
    const isSpouse = spouseKw.some(k => text.includes(k));
    const parentsKw = ['부모', '아버지', '어머니', '아빠', '엄마', '부친', '모친'];
    const isParents = parentsKw.some(k => text.includes(k));
    const spouseParentsKw = ['장인', '장모', '시아버지', '시어머니', '시부모', '빙부', '빙모', '시댁', '처가'];
    const isSpouseParents = spouseParentsKw.some(k => text.includes(k));
    const grandKw = ['조부', '할아버지', '할머니', '외할아버지', '외할머니'];
    const isGrand = grandKw.some(k => text.includes(k));
    const childKw = ['자녀', '아들', '딸', '자식', '첫째', '둘째', '막내'];
    const isChild = childKw.some(k => text.includes(k));
    const spouseSiblingKw = ['처남', '처제', '처형', '시동생', '시누이', '형부', '제부', '올케', '매부', '도련님', '아가씨'];
    const isSpouseSibling = spouseSiblingKw.some(k => text.includes(k));
    
    let sub = "기본";
    if (category === '사망') {
        if (isGrand) sub = '조부모';
        else if (isSpouseParents || (isSpouse && isParents)) sub = '배우자의부모';
        else if (isSpouseSibling || (isSpouse && isSibling)) sub = '배우자의형제자매';
        else if (isParents) sub = '부모';
        else if (isSpouse) sub = '배우자';
        else if (isChild) sub = '자녀';
        else if (isSibling) sub = '형제자매';
        else if (isSelf) sub = '본인';
    } else if (category === '결혼') {
        if (isChild) sub = '자녀';
        else if (isSpouseSibling || (isSpouse && isSibling)) sub = '배우자의형제자매';
        else if (isSibling) sub = '형제자매';
        else if (isSelf) sub = '본인';
    } else if (category === '학자금') {
        if (text.includes('유치원') || text.includes('어린이집')) sub = '유치원';
        else if (text.includes('전문대')) sub = '전문대';
        else if (text.includes('대학교') || text.includes('대학')) sub = '대학교';
    } else if (category === '의료비') {
        if (isSpouse || isChild || text.includes('가족')) sub = '가족';
        else if (isSelf) sub = '본인';
    }
    
    let fund = "HR팀 확인 필요", vac = "HR팀 확인 필요", extra = "HR팀 확인 필요";
    let docs = "HR팀 확인 필요";
    let notes = [];
    let processText = "HR팀 확인 필요";
    
    if (category === '사망' || category === '결혼' || category === '출산') {
        processText = "다빈치 접속 → '복리' 탭 → '경조금신청'";
    } else if (category === '학자금') {
        processText = "다빈치 접속 → '복리' 탭 → '학자금신청'";
    } else if (category === '의료비') {
        processText = "다빈치 접속 → '복리' 탭 → '의료비신청'";
    }
    
    if (category !== '기타') {
        fund = rules[category][sub]?.fund || rules[category]['기본'].fund;
        vac = rules[category][sub]?.vacation || rules[category][sub]?.limit || rules[category]['기본'].vacation || rules[category]['기본'].limit;
        extra = rules[category][sub]?.extra || rules[category][sub]?.target || rules[category]['기본'].extra || rules[category]['기본'].target;
        
        if (category === '학자금') {
            notes.push("사유 발생일 현재 재직중인 임원 및 정규직 사원에 한합니다.");
            notes.push("전문대를 졸업한 후 대학에 입학할 경우, 전문대 지원 학기를 제외한 나머지 학기만 지원합니다.");
            docs = "영수증 또는 납부고지서, 수혜대상 기관임을 증명하는 인가서";
        } else if (category === '의료비') {
            let matchedTreatments = [];
            for (const [key, info] of Object.entries(medTreatments)) {
                if (text.toLowerCase().includes(key)) {
                    matchedTreatments.push(`[${key}] ${info.msg}`);
                    if (info.status === 'X') {
                        fund = "해당 질환/치료 지원 불가";
                        extra = "비급여 항목 여부 또는 제외 대상 등 규정 확인요망";
                    }
                }
            }
            if (matchedTreatments.length > 0) {
                notes.unshift(...matchedTreatments);
            }
            
            notes.push("지원금액 산출 시 천원 미만 금액은 절상하여 지급합니다 (타 보험 중복보상 시 회수).");
            notes.push("기본적으로 비급여 항목은 진료코드 유무와 상관없이 지원 제외됩니다 (단, 판단하에 진단을 위한 일부 검사료 예외 지원).");
            notes.push("자동차·산재사고, 미용/성형, 단순 피로, 병실료 1일 5만 / 치아 1개 15만 초과분 등은 제외됩니다.");
            docs = "의료비지원 신청서, 진료비 영수증(질병분류기호 필수 기재), 처방전/약제비 영수증, 의료보험카드 사본";
        } else {
            notes.push("경조휴가에 포함된 휴일 및 공휴일은 휴가 일수에 산입됩니다.");
            if (category === '사망') {
                docs = "가족관계증명서 또는 부고장";
                if (sub === '조부모' || text.includes('조부상')) {
                    notes.unshift("조부모상 등 승중손일 경우 부모상 보상 경조금 기준과 동일하게 적용됩니다.");
                }
            } else if (category === '결혼') {
                docs = "혼인신고서 또는 청첩장";
                if (sub === '본인') {
                    notes.unshift("본인 결혼 축의금은 법률혼에 한하여 지급됩니다.");
                }
            } else if (category === '출산') {
                docs = "출산증명서";
            }
        }
    } else {
        notes.push("규정에 없는 내용은 HR팀 확인 필요");
    }
    
    let answerContent = `${fund} / ${vac}`;
    if (extra && extra !== "없음" && extra !== "-") {
        answerContent += ` / ${extra}`;
    }
    
    return `
        <h3>① 문의자 정보</h3>
        <div class="content-block">${name} / ${dept}</div>
        
        <h3>② 문의 내용</h3>
        <div class="content-block">${category === '기타' ? '일반 문의' : category}</div>
        
        <h3>③ 안내 내용</h3>
        <div class="content-block">${answerContent}</div>
        
        <h3>④ 증빙 서류</h3>
        <div class="content-block">${docs}</div>
        
        <h3>⑤ 유의사항</h3>
        <div class="content-block">
            <ul class="content-list" style="padding-left: 0;">
                ${notes.map(n => `<li>- ${n}</li>`).join('')}
            </ul>
        </div>
        
        <h3>⑥ 신청 프로세스</h3>
        <div class="content-block">${processText}</div>
    `;
}

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = userInput.value.trim();
    if (!text) return;
    
    addMessage(text, true);
    userInput.value = '';
    
    setTimeout(() => {
        const responseHTML = processQuery(text);
        addMessage(responseHTML, false, true);
    }, 600);
});

// Initial boot
renderChat();
