const frame = document.getElementById('application');
const result = document.getElementById('result');

function expect(value, message) {
  if (!value) throw new Error(message);
}

frame.addEventListener('load', () => {
  const app = frame.contentDocument;
  const id = (name) => app.getElementById(name);
  const click = (name) => id(name).click();
  function select(name, value) {
    const field = id(name);
    field.value = value;
    field.dispatchEvent(new frame.contentWindow.Event('change', { bubbles: true }));
  }
  try {
    expect(id('publish').disabled, 'r1 starts unverified');
    click('move-venues--1');
    expect(id('status').textContent.includes('参观导语'), 'prerequisite blocks invalid move');
    click('move-sessions--1');
    expect([...id('reading').querySelectorAll('[data-block]')].map((node) => node.dataset.block).join() ===
      'intro,sessions,venues,support', 'native DOM follows edited sequence');
    select('cell', 'schedule/north-second');
    expect(id('context').textContent === '北厅 › 场次 › 开始', 'inspector follows occupied row span');
    expect(id('reading-north-second').headers === 'reading-north-hall reading-session reading-time',
      'matching native table headers');
    click('next');
    expect(app.activeElement.id === 'reading-jump', 'first simulated focus reaches native link');
    click('next');
    expect(app.activeElement.id === 'reading-access-link', 'next focus follows moved block');
    click('reading-access-link');
    expect(app.activeElement.id === 'reading-access', 'fragment landing is actual focus');
    click('verify');
    expect(!id('publish').disabled, id('status').textContent);
    click('publish');
    const prior = id('receipt').textContent;
    expect(JSON.parse(prior).order[1] === 'sessions', 'edited order captured in evidence');
    id('reading-north-second').headers = 'reading-south-hall';
    click('publish');
    expect(id('publish').disabled && id('status').textContent.includes('预览已变化'), 'DOM change invalidates release');
    select('move-table-schedule', 'support');
    expect(id('reading').querySelector('[data-block="support"]').contains(id('reading-schedule')),
      'new block is the table’s sole home');
    expect(!id('reading').querySelector('[data-block="sessions"] table'),
      'no stand-in remains in the old block');
    expect(id('reading').querySelectorAll('#reading-schedule').length === 1, 'single original table in preview');
    click('reading-hours');
    expect(app.activeElement.id === 'reading-schedule', 'existing reference lands on the original table');
    select('cell', 'schedule/north-second');
    expect(id('context').textContent === '北厅 › 场次 › 开始', 'inspector keeps row-spanning headers after move');
    expect(id('reading-north-access').headers === 'reading-north-hall reading-session reading-door',
      'explicit header relations survive the move');
    click('verify');
    expect(!id('publish').disabled, id('status').textContent);
    click('publish');
    expect(JSON.parse(id('receipt').textContent).tables[0].block === 'support',
      'release records the table’s current block');
    select('move-table-schedule', 'sessions');
    click('verify');
    click('publish');
    expect(JSON.parse(id('receipt').textContent).tables[0].block === 'sessions',
      'moving back keeps identity and records the restored block');
    select('revision', 'r2');
    expect(id('publish').disabled, 'r2 needs explicit re-verification');
    expect(id('reading-quiet-access') && !id('reading-access'), 'r2 uses revised anchor');
    click('verify');
    click('publish');
    expect(JSON.parse(id('receipt').textContent).revision === 'r2', 'r2 has its own release');
    id('history').querySelector('button').click();
    expect(id('receipt').textContent === prior, 'r1 evidence has unchanged content');
    result.dataset.result = 'pass';
    result.textContent = 'PASS · reorder, table rehoming, table context, browser focus, re-verification and historical evidence';
  } catch (error) {
    result.dataset.result = 'fail';
    result.textContent = `FAIL · ${error.message}`;
    console.error(error);
  }
}, { once: true });
frame.src = '/';
