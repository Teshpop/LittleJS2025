const menuScene = () => {
    // cont prin
    const ui = document.createElement('div');
    ui.className = 'ui';
    document.body.appendChild(ui);

    // Title
    const title = document.createElement('h1');
    title.className = 'title';
    title.textContent = 'fracta';
    ui.appendChild(title);

    // cont buttons
    const contButtons = document.createElement('div');
    contButtons.className = 'contButtons';
    ui.appendChild(contButtons);

    // Start Button
    const buttonStart = document.createElement('button');
    buttonStart.className = 'btn';
    buttonStart.innerHTML = 'Start';
    contButtons.appendChild(buttonStart);

    // Credits Button
    const buttonCredits = document.createElement('button');
    buttonCredits.className = 'btn';
    buttonCredits.innerHTML = 'Credits';
    contButtons.appendChild(buttonCredits);

    buttonStart.addEventListener('click', () => {
        LoadScene("level_1")

        backgroundMusic.play(null, 1, 1, 1, true);

        ui.remove()
        title.remove();
        contButtons.remove();
        buttonStart.remove();
        buttonCredits.remove();
    })

    buttonCredits.addEventListener('click', () => {
        LoadScene("credits")

        ui.remove()
        title.remove();
        contButtons.remove();
        buttonStart.remove();
        buttonCredits.remove();
    })
}