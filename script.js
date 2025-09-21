const WEB3FORMS_KEY = "5278a82a-5b72-40a7-9cb3-ac1aded0f52c";

const loginScreen = document.getElementById('loginScreen');
const homeScreen = document.getElementById('homeScreen');
const userNameInput = document.getElementById('userName');
const userPhoneInput = document.getElementById('userPhone');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const userInfo = document.getElementById('userInfo');

const modals = document.querySelectorAll('.fullscreen-modal');
const closeBtns = document.querySelectorAll('.closeBtn');
const homeBtns = document.querySelectorAll('.homeBtn');
const confirmBtns = document.querySelectorAll('.confirmBtn');

const audio = document.getElementById('notificationAudio');

// 유저 정보 로컬스토리지 저장/로드
function saveUserInfo(name, phone){
  localStorage.setItem('userName', name);
  localStorage.setItem('userPhone', phone);
}

function loadUserInfo(){
  const name = localStorage.getItem('userName');
  const phone = localStorage.getItem('userPhone');
  if(name && phone){
    userInfo.textContent = `${name} / ${phone}`;
    return true;
  }
  return false;
}

// 초기 화면
window.addEventListener('DOMContentLoaded', () => {
  if(loadUserInfo()){
    loginScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
  } else {
    loginScreen.classList.remove('hidden');
    homeScreen.classList.add('hidden');
  }
});

// 로그인 처리
loginBtn.addEventListener('click', () => {
  const name = userNameInput.value.trim();
  const phone = userPhoneInput.value.trim();
  if(name && phone){
    saveUserInfo(name, phone);
    loginScreen.classList.add('hidden');
    homeScreen.classList.remove('hidden');
    loadUserInfo();
  } else {
    alert("이름과 전화번호를 입력하세요.");
  }
});

// 로그아웃
logoutBtn.addEventListener('click', () => {
  if(confirm("로그아웃 하시겠습니까?")){
    localStorage.removeItem('userName');
    localStorage.removeItem('userPhone');
    homeScreen.classList.add('hidden'); loginScreen.classList.remove('hidden');
  }
});

// 모달 열기
homeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-target');
    document.getElementById(target).classList.remove('hidden');
  });
});

// 모달 닫기
closeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.fullscreen-modal').classList.add('hidden');
  });
});

// 랜덤 티켓 번호
function generateTicket() {
  return Math.floor(1000 + Math.random() * 9000);
}

// 이메일 전송
function sendEmail(subject, message){
  const name = localStorage.getItem('userName') || "알 수 없음";
  const phone = localStorage.getItem('userPhone') || "알 수 없음";

  fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      from_name: name,
      subject: subject,
      message: `사용자: ${name} / ${phone}\n${message}`
    })
  }).then(res => res.json())
    .then(data => console.log("메일 전송 완료:", data))
    .catch(err => console.error(err));
}

// 모달 confirm 버튼 처리
confirmBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const type = btn.getAttribute('data-type');
    let subject = "";
    let msg = "";
    let ticketNumber = "";

    switch(type){
      case "taxi":
        if(!confirm("정말 택시를 호출 하시겠습니까?")) return;
        subject = "택시 호출";
        msg = `출발: ${document.getElementById('taxiFrom').value}\n도착: ${document.getElementById('taxiTo').value}\n요구사항: ${document.getElementById('taxiNote').value || "없음"}`;
        break;
      case "reserve":
        if(!confirm("정말 택시를 예약 하시겠습니까?")) return;
        subject = "택시 예약";
        msg = `시간: ${document.getElementById('reserveTime').value}\n출발: ${document.getElementById('reserveFrom').value}\n도착: ${document.getElementById('reserveTo').value}\n요구사항: ${document.getElementById('reserveNote').value || "없음"}`;
        break;
      case "quick":
        if(!confirm("정말 퀵배송을 하시겠습니까?")) return;        subject = "퀵배송";
        msg = `물품: ${document.getElementById('quickItem').value}\n출발: ${document.getElementById('quickFrom').value}\n도착: ${document.getElementById('quickTo').value}\n요구사항: ${document.getElementById('quickNote').value || "없음"}`;
        break;
      case "onsite":
        if(!confirm("정말 현장 발권을 하시겠습니까?")) return;
        subject = "현장 발권";
        ticketNumber = generateTicket();
        msg = `발권 번호: ${ticketNumber}`;
        alert(`티켓 발권 완료! 번호: ${ticketNumber}`);
        break;
      case "staff":
        subject = "직원 문의";
        msg = `문의 내용: ${document.getElementById('staffNote').value}`;
        break;
      default:
        return;
    }

    sendEmail(subject, msg);
    audio.play();
    btn.closest('.fullscreen-modal').classList.add('hidden');
    alert("완료되었습니다.");
  });
});