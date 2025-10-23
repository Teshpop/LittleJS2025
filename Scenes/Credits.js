const creditsScene = () => {
    const ui = document.createElement('div');
    ui.className = 'ui';
    document.body.appendChild(ui);

    // Title
    const title = document.createElement('h1');
    title.className = 'title';
    title.textContent = 'credits';
    ui.appendChild(title);

    const contTexts = document.createElement('div');
    contTexts.className = 'contTexts';
    ui.appendChild(contTexts);

    // Texts
    const text1 = document.createElement('h2');
    text1.className = 'text';
    text1.textContent = 'Teshpop - developer';
    contTexts.appendChild(text1);

    const text2 = document.createElement('h2');
    text2.className = 'text';
    text2.textContent = 'fulanito - titulo de la musica';
    contTexts.appendChild(text2);

    const text3 = document.createElement('h2');
    text3.className = 'text';
    text3.textContent = 'fulanito - titulo de los sfx';
    contTexts.appendChild(text3);

    // Menu Button
    const buttonMenu = document.createElement('button');
    buttonMenu.className = 'btn';
    buttonMenu.innerHTML = 'Menu';
    ui.appendChild(buttonMenu);

    buttonMenu.addEventListener('click', () => {
        LoadScene("menu")

        ui.remove();
        title.remove();
        contTexts.remove();
        buttonMenu.remove();
    })
}