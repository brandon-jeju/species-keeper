/**
 * Brandon의 남생이 지킴이 — 제보 수집용 Google Apps Script
 * 붙여 넣는 곳: 구글 시트 → 확장 프로그램 → Apps Script
 * 자세한 방법은 같은 폴더의 「제보함_설정방법.txt」를 보세요.
 */
const SHEET = '제보';
const PHOTO_FOLDER = '남생이지킴이_제보사진';
const HEAD = ['받은시각','종','하천','장소','관찰시각','마릿수','행동','메모','제보자','위도','경도','사진','확인상태'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) { sh = ss.insertSheet(SHEET); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}

function folder_() {
  const it = DriveApp.getFoldersByName(PHOTO_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(PHOTO_FOLDER);
}

const cut_ = (v, n) => String(v == null ? '' : v).slice(0, n);
const num_ = v => (v === null || v === '' || isNaN(+v)) ? '' : +v;

// 앱이 제보를 보내는 곳
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const r = JSON.parse(e.postData.contents);
    let photo = '';
    if (r.photo && r.photo.length < 1500000) {
      const blob = Utilities.newBlob(Utilities.base64Decode(r.photo), 'image/jpeg', 'report_' + Date.now() + '.jpg');
      photo = folder_().createFile(blob).getUrl();
    }
    sheet_().appendRow([new Date(), cut_(r.name,30), cut_(r.stream,30), cut_(r.place,200), cut_(r.when,30),
      Math.max(1, parseInt(r.count) || 1), cut_(r.act,30), cut_(r.memo,800), cut_(r.who,60),
      num_(r.lat), num_(r.lng), photo, '확인 전']);
    return ContentService.createTextOutput('ok');
  } finally { lock.releaseLock(); }
}

// 앱의 「제보 지도」가 읽어 가는 공개 데이터
// · 이름·메모·사진·정확한 장소는 내보내지 않음
// · 좌표는 약 1km 단위로 뭉갬, 남생이는 좌표를 아예 빼고 종 수만 셈
// · 확인상태가 '오인' 인 줄은 제외
function doGet() {
  const v = sheet_().getDataRange().getValues().slice(1);
  const out = v.filter(x => x[12] !== '오인').map(x => {
    const ns = x[1] === '남생이';
    const d = x[0] instanceof Date ? x[0] : new Date(x[0]);
    return {
      name: x[1], stream: x[2],
      month: Utilities.formatDate(d, 'Asia/Seoul', 'yyyy-MM'),
      lat: (ns || x[9] === '') ? null : Math.round(x[9] * 100) / 100,
      lng: (ns || x[10] === '') ? null : Math.round(x[10] * 100) / 100
    };
  });
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
