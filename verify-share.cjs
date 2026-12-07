const { chromium } = require('C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  const remote = { checks: [], todos: [] };
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://ip1f-calendar.vdodaco.chatgpt.site/**', async route => {
    const request = route.request();
    const payload = request.postDataJSON();
    if (request.url().endsWith('/api/session')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(remote) });
    if (payload.kind === 'add_todo') remote.todos.push({ id: payload.id, date: payload.date, text: payload.text });
    if (payload.kind === 'delete_todo') remote.todos = remote.todos.filter(item => item.id !== payload.id);
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
  await page.addInitScript(() => localStorage.setItem('ip1f-share:v2:identity', JSON.stringify({ seat: '3', name: '測試同學' })));
  await page.goto('file:///C:/Users/User/Desktop/IP_Calender/IP1F_share/index.html');
  await page.locator('#identity').waitFor({ state: 'hidden' });
  if (await page.title() !== 'IP1F｜薇閣國小一年義班行事曆') throw Error('Incorrect page title');
  if (await page.locator('h1').innerText() !== '薇閣小學一年義班 測試同學行事曆') throw Error('Incorrect heading');
  if (await page.locator('.calendar thead th').count() !== 7) throw Error('Calendar still has a left child/grade column');
  if (await page.locator('select').count() !== 1) throw Error('Unexpected child selector');
  const visible = await page.locator('body').innerText();
  for (const forbidden of ['哥哥', '二年級', '校車', '接送', '學習帳密']) if (visible.includes(forbidden)) throw Error(`Private content visible: ${forbidden}`);
  const schedule = await page.evaluate(() => ({ base: window.IP1F_DATA.base, activities: window.IP1F_DATA.activities, subjects: window.IP1F_DATA.subjects, exams: window.IP1F_DATA.exams }));
  const readings = {
    '2026-09-16': '中文第 1 次｜上台座號：1、2、3、4、42、43、44',
    '2026-09-23': '英文第 1 次｜上台座號：13、14、15、16、32、33、34、35',
    '2026-09-30': '中文第 2 次｜上台座號：21、22、23、24、25、26、27',
    '2026-10-14': '中文第 3 次｜上台座號：9、10、11、12、36、37、38',
    '2026-10-21': '英文第 2 次｜上台座號：17、18、19、20、28、29、30、31',
    '2026-11-18': '英文第 3 次｜上台座號：5、6、7、8、39、40、41'
  };
  for (const [date, text] of Object.entries(readings)) if (!schedule.base[date]?.grade1?.includes(text)) throw Error(`Morning reading seats missing on ${date}`);
  const wbc = schedule.activities.find(item => item.date === '2026-09-15' && item.label === 'WBC');
  for (const detail of ['WBC 大樓', '600cc 水壺', 'wbc-notice-2026-09-15.jpg']) if (!wbc?.text.includes(detail)) throw Error(`WBC notice missing: ${detail}`);
  const coding = schedule.subjects.find(item => item.date === '2026-09-17' && item.subject === '數位與邏輯');
  if (!coding?.tasks.includes('第 3 週：海豚歐文的研究室（一）｜STEAM＋Maker')) throw Error('Coding schedule missing or incorrect');
  if (await page.locator('td[data-date="2026-09-17"] .pill-coding').count() !== 1) throw Error('Coding label style missing');
  const contactBook = schedule.subjects.find(item => item.date === '2026-09-18' && item.subject === '聯絡本');
  for (const detail of ['複習「注音①號本」第四課並訂正', '依班級雲端進度表複習 LA', '線上查看 STEAM 課程相關補充', '檢查鉛筆盒文具並削好鉛筆']) if (!contactBook?.tasks.includes(detail)) throw Error(`9/18 contact book missing: ${detail}`);
  for (const [date, detail] of Object.entries({
    '2026-09-19': '五樓活動中心',
    '2026-09-21': '完成藍思閱讀測驗',
    '2026-09-23': '牙齒塗氟：攜帶牙刷（當日帶回）',
    '2026-09-24': '家庭樹活動：攜帶數張已剪好的家人照片',
    '2026-09-30': '疫苗意願簽署截止'
  })) if (!schedule.activities.some(item => item.date === date && item.text.includes(detail))) throw Error(`Date notice missing on ${date}: ${detail}`);
  if (!schedule.exams.some(([date, text]) => date === '2026-09-23' && text === '國語第四課')) throw Error('9/23 Chinese Lesson 4 exam missing');
  if (!(await page.locator('td[data-date="2026-09-18"]').innerText()).includes('下週三（9/23）考國語第四課')) throw Error('9/18 exam notice missing from calendar');
  const unit3Checks = {
    '2026-11-05': ['Review p.140-141, and preview vocabulary.'],
    '2026-11-13': ['Review the reading and p.164-165.', 'Reading Homework.', 'Scholastic online.'],
    '2026-11-27': ['Review p.200-201 and vocabulary p.173, 175.', 'Reading homework.', 'Scholastic online.'],
    '2026-12-08': ['Preview unit 4 vocabulary.']
  };
  for (const [date, tasks] of Object.entries(unit3Checks)) {
    const item = schedule.subjects.find(entry => entry.date === date && entry.subject === 'Language Arts');
    for (const task of tasks) if (!item?.tasks.includes(task)) throw Error(`Grade 1 Unit 3 missing on ${date}: ${task}`);
  }
  const unit3Source = schedule.activities.find(item => item.date === '2026-11-05' && item.label === 'LA 原始進度表');
  if (!unit3Source?.text.includes('g1-unit3-homework-chart.pdf')) throw Error('Grade 1 Unit 3 source PDF missing');
  for (const [date, text] of [['2026-11-18', 'LA Vocabulary Quiz：P143、P145'], ['2026-12-01', 'LA Vocabulary Quiz'], ['2026-12-08', 'LA Unit 3 Quiz']]) {
    if (!schedule.exams.some(([examDate, examText]) => examDate === date && examText === text)) throw Error(`Grade 1 Unit 3 exam missing on ${date}`);
  }
  for (const [date, subject, task] of [
    ['2026-12-09', 'Language Arts', 'Review p.212-213, talk about how animals change.'],
    ['2026-12-18', 'Language Arts', 'Reading homework 4.1.'],
    ['2027-01-11', 'Language Arts', 'Prepare for final test tomorrow.'],
    ['2026-12-03', 'STEAM', 'HOA：Light Experiment'],
    ['2027-01-14', 'STEAM', 'Plants Give Ideas']
  ]) {
    const item = schedule.subjects.find(entry => entry.date === date && entry.subject === subject);
    if (!item?.tasks.includes(task)) throw Error(`Grade 1 Unit 4 ${subject} missing on ${date}: ${task}`);
  }
  for (const [date, text] of [
    ['2026-12-17', 'LA Vocabulary Quiz 4.1：P215、P217'],
    ['2026-12-30', 'LA Vocabulary Quiz 4.2：P257、P259'],
    ['2027-01-12', 'LA Final Test']
  ]) if (!schedule.exams.some(([examDate, examText]) => examDate === date && examText === text)) throw Error(`Grade 1 Unit 4 exam missing on ${date}`);
  for (const file of ['g1-unit4-homework-chart.pdf', 'g1-steam-homework-w11-20.pdf']) {
    if (!schedule.activities.some(item => item.text.includes(file))) throw Error(`Grade 1 source PDF missing: ${file}`);
  }
  const dec4Contact = schedule.subjects.find(item => item.date === '2026-12-04' && item.subject === '聯絡本');
  for (const task of ['複習「大黃本（四）」生字筆畫，注意筆畫順序','簽「大黃本」P39、P40','簽「國語②號本」第四課','依班級雲端進度表複習 LA']) {
    if (!dec4Contact?.tasks.includes(task)) throw Error(`Grade 1 12/4 contact book missing: ${task}`);
  }
  for (const [date,label,text] of [
    ['2026-12-07','學藝營','不需繳費'],
    ['2026-12-07','英文讀書心得','最後收件'],
    ['2026-12-21','閱讀存摺','中文 40 本、英文 40 本'],
    ['2026-12-22','校內活動','英文拼字'],
    ['2026-12-23','校內活動','聖誕節活動'],
    ['2027-01-20','休業式','10:30 放學']
  ]) if (!schedule.activities.some(item => item.date === date && item.label === label && item.text.includes(text))) throw Error(`Grade 1 term notice missing: ${date} ${text}`);
  await page.evaluate(() => localStorage.setItem('ip-calendar:v2:device-state', 'personal-version-marker'));
  await page.locator('#todo-date').fill('2026-09-18');
  await page.locator('#todo-text').fill('分享版測試待辦');
  const saveResponse = page.waitForResponse(response => response.request().method() === 'POST' && response.url().includes('ip1f-calendar.vdodaco.chatgpt.site'));
  await page.locator('#add').click();
  await saveResponse;
  if (remote.todos.length !== 1 || remote.todos[0].text !== '分享版測試待辦') throw Error('Share todo request was not saved by mock backend');
  await page.reload();
  await page.waitForFunction(() => document.body.innerText.includes('雲端紀錄已同步'));
  if (!(await page.locator('body').innerText()).includes('分享版測試待辦')) throw Error('Share todo did not persist');
  const storage = await page.evaluate(() => ({ personal: localStorage.getItem('ip-calendar:v2:device-state'), identity: localStorage.getItem('ip1f-share:v2:identity') }));
  if (storage.personal !== 'personal-version-marker' || !storage.identity) throw Error('Storage namespaces are not isolated');
  await page.setViewportSize({ width: 390, height: 844 });
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('Unexpected page-level mobile overflow');
  if (errors.length) throw Error(errors.join('\n'));
  console.log('PASS: IP1F-only data, private sections absent, 7-column layout, isolated persistence, mobile layout');
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
