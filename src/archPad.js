// ArchangelSoft • mesmo mapeamento lógico nos dois jogos. Select abre os ajustes.
export const defaults = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
export function swap(map, action, button) {
  const next = map.slice();
  if (![0,1,2,3,4,5,6,7].includes(button) || action < 0 || action > 7) return next;
  next[map.indexOf(button)] = map[action];
  next[action] = button;
  return next;
}

export function readPad() {
  try { return Array.from(navigator.getGamepads?.() ?? []).find(p => p?.connected); }
  catch { return undefined; }
}

export function rumble(strong = false) {
  try {
    const motor = readPad()?.vibrationActuator;
    motor?.playEffect('dual-rumble', {
      duration:strong ? 240 : 65, startDelay:0, strongMagnitude:strong ? .75 : .08,
      weakMagnitude:strong ? .65 : .32
    })?.catch(() => {});
  } catch { /* Sem motor ou sem permissão. */ }
}

const names = ['A / ×','B / ○','X / □','Y / △','LB / L1','RB / R1','LT / L2','RT / R2'];
export function createPad(key, labels) {
  let map = defaults.slice();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved) && saved.length === 16 &&
        defaults.every(i => i < 8 ? saved.slice(0,8).includes(i) : saved[i] === i)) map = saved;
  } catch { /* Perfil temporário. */ }
  let previous = [], dialog, held, deadline, onAction, capture, waitRelease = false;
  function close() {
    dialog?.close();
    dialog?.remove();
    dialog = onAction = capture = null;
    waitRelease = true;
  }

  function open(title) {
    dialog = document.createElement('dialog');
    dialog.className = 'arch-pad';
    dialog.setAttribute('aria-label',title);
    dialog.addEventListener('cancel',e => { e.preventDefault(); close(); });
    (document.fullscreenElement || document.body).append(dialog);
    const heading = document.createElement('strong');
    heading.textContent = title;
    const output = document.createElement('output');
    const grid = document.createElement('div');
    dialog.append(heading,output,grid);
    return { output, grid };
  }

  function choices(grid, values, cols, handle) {
    grid.style.setProperty('--cols',cols);
    let index = 0;
    const buttons = values.map((value,i) => {
      const button = document.createElement('button');
      button.textContent = value;
      button.onclick = () => { index = i; handle(i); };
      grid.append(button);
      return button;
    });
    onAction = action => {
      if (action === 1 || action === 8) return close();
      if (action === 0) return buttons[index].click();
      const step = ({12:-cols,13:cols,14:-1,15:1})[action];
      if (step) {
        index = (index + step + buttons.length) % buttons.length;
        buttons[index].focus();
      }
    };
    dialog.showModal();
    buttons[0].focus();
    return buttons;
  }

  function settings() {
    const {grid,output} = open('Controle');
    const actions = Object.keys(labels).map(Number);
    const save = () => {
      try { localStorage.setItem(key,JSON.stringify(map)); } catch { output.textContent = 'Só nesta sessão'; }
    };
    const render = () => {
      output.textContent = 'Selecione uma ação para trocar o botão';
      actions.forEach((a,i) => { buttons[i].textContent = labels[a] + '  ·  ' + names[map[a]]; });
    };
    const buttons = choices(grid,[...actions,'Restaurar','Voltar'],1,i => {
      if (i === actions.length + 1) return close();
      if (i === actions.length) { map = defaults.slice(); render(); save(); return; }
      output.textContent = 'Pressione um botão ou Select para cancelar';
      capture = n => {
        if (n !== 8 && n > 7) return;
        if (n !== 8) map = swap(map,actions[i],n);
        capture = null;
        render();
        save();
      };
    });
    render();
  }

  function keyboard(input) {
    const {grid,output} = open(input.getAttribute('aria-label') || input.placeholder || 'Nome');
    let value = input.value;
    output.textContent = value || '…';
    const keys = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789','⇧','␣','⌫','OK'];
    const edit = i => {
      if (i === 39) {
        close();
        Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype,'value').set.call(input,value);
        input.dispatchEvent(new Event('input',{bubbles:true}));
        input.focus();
        return;
      }
      if (i === 38) value = [...value].slice(0,-1).join('');
      else if (i === 36) {
        for (let n=0;n<26;n++) buttons[n].textContent = keys[n] =
          keys[n] === keys[n].toUpperCase() ? keys[n].toLowerCase() : keys[n].toUpperCase();
      } else if (value.length < input.maxLength) value += i === 37 ? ' ' : keys[i];
      output.textContent = value || '…';
    };
    const buttons = choices(grid,keys,10,edit);
    const navigate = onAction;
    onAction = n => n === 9 ? edit(39) : n === 2 ? edit(38) : navigate(n);
  }

  function poll() {
    const device = readPad();
    if (!device) {
      if (dialog) close();
      previous = [];
      held = null;
      return { device:null, buttons:[], blocked:false };
    }
    const raw = defaults.map(i => device.buttons[i]?.pressed || device.buttons[i]?.value > .5);
    const edge = raw.findIndex((v,i) => v && !previous[i]);
    previous = raw;
    const buttons = map.map(i => device.buttons[i]);
    const axes = device.axes;
    const x = axes[0] || 0, y = axes[1] || 0;
    const dir = [12,13,14,15].find(i => raw[i]) ??
      (Math.max(Math.abs(x),Math.abs(y)) < .5 ? null :
        Math.abs(x)>Math.abs(y) ? (x<0?14:15) : (y<0?12:13));
    const now = performance.now();
    const move = dir != null && (dir !== held || now >= deadline);
    if (move) deadline = now + (dir === held ? 145 : 380);
    held = dir;
    const action = edge >= 0 && edge < 12 ? map.indexOf(edge) : move ? dir : null;
    const blocked = !!dialog || waitRelease || action === 8 || document.hidden;
    if (waitRelease) waitRelease = raw.some(Boolean) || dir !== null;
    else if (capture && edge >= 0) capture(edge);
    else if (dialog && action != null) onAction(action);
    else if (action === 8 && !dialog) settings();
    return { device, buttons, action, blocked };
  }
  return { poll, keyboard, close };
}
