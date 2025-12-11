// ===========================================================
//  CRIMSON LOTUS — SISTEMA COMPLETO (Opção A: reserva só após concluir ficha)
// ===========================================================

// ------------------ Funções utilitárias ------------------

function getSavedCharacters() {
    const raw = localStorage.getItem('cl_personagens');
    if (!raw) return [];
    try { return JSON.parse(raw); }
    catch { return []; }
}

function saveCharacters(list) {
    localStorage.setItem('cl_personagens', JSON.stringify(list));
}

function getDraftCharacter() {
    const raw = localStorage.getItem('cl_draftCharacter');
    if (!raw) return null;
    try { return JSON.parse(raw); }
    catch { return null; }
}

// ------------------ Inicialização por página ------------------

document.addEventListener('DOMContentLoaded', () => {
    const page = window.location.pathname.split('/').pop();

    if (page === 'escolher.html') initEscolher();
    if (page === 'cadastro.html') initCadastro();
    if (page === 'ficha.html') initFicha();
    if (page === 'personagens.html') initPersonagens();
});

// ===========================================================
// 1) ESCOLHER PERSONAGEM (Reserva só depois da ficha!)
// ===========================================================

function initEscolher() {

    // ❌ REMOVIDO — isso quebrava o sistema:
    // localStorage.removeItem('cl_selectedCharacter');
    // localStorage.removeItem('cl_draftCharacter');

    const saved = getSavedCharacters(); 
    const takenNames = new Set(saved.map(c => c.name)); 

    const buttons = document.querySelectorAll('.char-option');

    buttons.forEach(btn => {
        const charName = btn.dataset.name;
        const work = btn.dataset.work;

        if (!charName || !work) return;

        // Personagens finalizados ficam bloqueados
        if (takenNames.has(charName)) {
            btn.classList.add('char-taken');
            btn.disabled = true;
            btn.textContent = `${charName} — reservado`;
            return;
        }

        // Livre → pode escolher
        btn.addEventListener('click', () => {
            localStorage.setItem('cl_selectedCharacter', JSON.stringify({ name: charName, work }));
            window.location.href = 'cadastro.html';
        });
    });
}

// ===========================================================
// 2) CADASTRO DO PERSONAGEM
// ===========================================================

function initCadastro() {
    const display = document.getElementById('selectedCharacterDisplay');
    const hiddenName = document.getElementById('characterName');
    const hiddenWork = document.getElementById('characterWork');
    const nameDisplay = document.getElementById('characterNameDisplay');
    const workDisplay = document.getElementById('characterWorkDisplay');

    const raw = localStorage.getItem('cl_selectedCharacter');
    if (!raw) {
        if (display) display.textContent = 'Nenhum personagem selecionado.';
        return;
    }

    let selected;
    try { selected = JSON.parse(raw); }
    catch { return; }

    display.textContent = `${selected.name} — ${selected.work}`;
    hiddenName.value = selected.name;
    hiddenWork.value = selected.work;
    nameDisplay.value = selected.name;
    workDisplay.value = selected.work;

    const form = document.getElementById('cadastroForm');
    form.addEventListener('submit', e => {
        e.preventDefault();

        const file = document.getElementById('characterImage').files[0];
        if (!file) {
            alert("Envie uma foto do personagem.");
            return;
        }

        const reader = new FileReader();
        reader.onload = ev => {
            const imageData = ev.target.result;

            const draft = {
                name: selected.name,
                work: selected.work,
                playerName: form.playerName.value.trim(),
                playerPronouns: form.playerPronouns.value.trim(),
                playerInfo: form.playerInfo.value.trim(),
                summary: form.characterSummary.value.trim(),
                extra: form.characterExtra.value.trim(),
                imageData
            };

            localStorage.setItem('cl_draftCharacter', JSON.stringify(draft));
            window.location.href = 'ficha.html';
        };

        reader.readAsDataURL(file);
    });
}

// ===========================================================
// 3) FICHA PESSOAL
// ===========================================================

function initFicha() {
    const draft = getDraftCharacter();
    const label = document.getElementById('fichaCharacterLabel');

    if (!draft) {
        if (label) label.textContent = 'Nenhum personagem em cadastro.';
        return;
    }

    label.textContent = `${draft.name} — ${draft.work}`;

    const form = document.getElementById('fichaForm');
    form.addEventListener('submit', e => {
        e.preventDefault();

        const finalEntry = {
            ...draft,
            fichaName: form.fichaName.value.trim(),
            fichaAge: form.fichaAge.value.trim(),
            fichaPronouns: form.fichaPronouns.value.trim(),
            fichaSexuality: form.fichaSexuality.value.trim(),
            fichaCivil: form.fichaCivil.value.trim(),
            fichaExtraAbout: form.fichaExtraAbout.value.trim()
        };

        const list = getSavedCharacters();
        const idx = list.findIndex(c => c.name === draft.name);

        if (idx >= 0) list[idx] = finalEntry;
        else list.push(finalEntry);

        saveCharacters(list);

        localStorage.removeItem('cl_draftCharacter');
        localStorage.removeItem('cl_selectedCharacter');

        window.location.href = 'personagens.html';
    });
}

// ===========================================================
// 4) PERSONAGENS — EXIBIÇÃO FINAL
// ===========================================================

function initPersonagens() {
    const container = document.getElementById('charactersContainer');
    if (!container) return;

    const chars = getSavedCharacters();

    if (!chars.length) {
        container.innerHTML = '<p class="empty-msg">Nenhum personagem cadastrado.</p>';
        return;
    }

    chars.forEach(c => {
        const card = document.createElement('article');
        card.className = 'character-card';

        card.innerHTML = `
            <img class="character-photo" src="${c.imageData}">
            <div class="character-name">${c.name}</div>
            <div class="character-work">${c.work}</div>
            <div class="character-player">Interpretado por ${c.fichaName || c.playerName || 'membro da house'}</div>

            <details class="character-details">
                <summary>Ver detalhes</summary>
                <div class="character-details-content">
                    <p><strong>Resumo:</strong> ${c.summary || '—'}</p>
                    <p><strong>Extras:</strong> ${c.extra || '—'}</p>
                    <p><strong>Pronomes:</strong> ${c.playerPronouns || c.fichaPronouns || '—'}</p>
                    <p><strong>Sobre quem interpreta:</strong> ${c.playerInfo || c.fichaExtraAbout || '—'}</p>
                    <p><strong>Ficha:</strong><br>
                        Nome: ${c.fichaName || '—'}<br>
                        Idade: ${c.fichaAge || '—'}<br>
                        Sexualidade: ${c.fichaSexuality || '—'}<br>
                        Estado civil: ${c.fichaCivil || '—'}
                    </p>
                </div>
            </details>
        `;

        container.appendChild(card);
    });
}
